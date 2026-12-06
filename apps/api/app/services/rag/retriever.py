from collections import Counter, OrderedDict
from dataclasses import dataclass
import math
import re
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rag import Document, DocumentChunk
from app.services.rag.embeddings import cosine_similarity, generate_embeddings

_TOKEN_PATTERN = re.compile(r"\w+")
_CHUNK_TOKEN_CACHE: OrderedDict[str, tuple[int, Counter[str]]] = OrderedDict()
_MAX_CHUNK_TOKEN_CACHE = 5000


def _tokenize_cached(chunk_id: str, text: str) -> tuple[int, Counter[str]]:
    """Return (token_count, term_frequencies) for a chunk, using an LRU cache."""
    cached = _CHUNK_TOKEN_CACHE.get(chunk_id)
    if cached is not None:
        _CHUNK_TOKEN_CACHE.move_to_end(chunk_id)
        return cached

    tokens = _TOKEN_PATTERN.findall(text.lower())
    entry = (len(tokens), Counter(tokens))
    _CHUNK_TOKEN_CACHE[chunk_id] = entry
    if len(_CHUNK_TOKEN_CACHE) > _MAX_CHUNK_TOKEN_CACHE:
        _CHUNK_TOKEN_CACHE.popitem(last=False)
    return entry


@dataclass
class RetrievedChunk:
    chunk_id: str
    document_id: str
    filename: str
    chunk_index: int
    content: str
    meta_info: dict[str, Any]
    score: float


async def hybrid_retrieve(
    db: AsyncSession,
    query: str,
    credentials: dict[str, tuple[str, str | None]],
    knowledge_base_ids: list[str] | None = None,
    document_ids: list[str] | None = None,
    conversation_id: str | None = None,
    top_k: int = 4,
) -> list[RetrievedChunk]:
    """Retrieve top-K chunks using hybrid dense vector search + keyword matching via RRF."""
    # Build document query filter
    doc_filter = []
    if knowledge_base_ids:
        doc_filter.append(Document.knowledge_base_id.in_(knowledge_base_ids))
    if document_ids:
        doc_filter.append(Document.id.in_(document_ids))
    if conversation_id:
        doc_filter.append(Document.conversation_id == conversation_id)

    from sqlalchemy import or_

    stmt = select(DocumentChunk, Document.filename).join(Document, DocumentChunk.document_id == Document.id)
    if doc_filter:
        stmt = stmt.where(or_(*doc_filter))

    rows = (await db.execute(stmt)).all()
    if not rows:
        return []

    # Generate query embedding
    query_vectors = await generate_embeddings([query], credentials)
    query_vector = query_vectors[0] if query_vectors else []
    query_tokens = _TOKEN_PATTERN.findall(query.lower())
    unique_query_tokens = set(query_tokens)

    # Precompute tokenized chunks and corpus statistics for BM25
    tokenized_chunks: list[tuple[DocumentChunk, str, int, Counter[str]]] = []
    doc_freq: Counter[str] = Counter()
    total_tokens = 0

    for chunk, filename in rows:
        doc_len, tf = _tokenize_cached(chunk.id, chunk.content)
        total_tokens += doc_len
        for qt in unique_query_tokens:
            if qt in tf:
                doc_freq[qt] += 1
        tokenized_chunks.append((chunk, filename, doc_len, tf))

    num_docs = len(tokenized_chunks)
    avg_dl = (total_tokens / num_docs) if num_docs > 0 else 1.0
    k1 = 1.5
    b = 0.75

    # Score chunks with dense vector similarity and BM25
    scored_items: list[tuple[DocumentChunk, str, float, float]] = []
    for chunk, filename, doc_len, tf in tokenized_chunks:
        # 1. Dense vector score
        dense_score = cosine_similarity(query_vector, chunk.embedding) if query_vector else 0.0

        # 2. BM25 sparse score
        bm25_score = 0.0
        for qt in unique_query_tokens:
            freq = tf.get(qt, 0)
            if freq == 0:
                continue
            df = doc_freq[qt]
            idf = math.log(1.0 + (num_docs - df + 0.5) / (df + 0.5))
            denom = freq + k1 * (1.0 - b + b * (doc_len / max(1.0, avg_dl)))
            bm25_score += idf * ((freq * (k1 + 1.0)) / max(1e-9, denom))

        # Skip chunks that have zero keyword match and non-positive dense similarity
        if bm25_score <= 0.0 and dense_score <= 0.05:
            continue

        scored_items.append((chunk, filename, dense_score, bm25_score))

    if not scored_items:
        return []

    # Reciprocal Rank Fusion (RRF with k=60)
    dense_ranked = sorted(scored_items, key=lambda x: x[2], reverse=True)
    sparse_ranked = sorted(scored_items, key=lambda x: x[3], reverse=True)

    dense_ranks = {item[0].id: rank for rank, item in enumerate(dense_ranked, start=1)}
    sparse_ranks = {item[0].id: rank for rank, item in enumerate(sparse_ranked, start=1)}

    rrf_k = 60
    fused: list[RetrievedChunk] = []
    for chunk, filename, d_score, s_score in scored_items:
        r_dense = dense_ranks[chunk.id]
        r_sparse = sparse_ranks[chunk.id]
        rrf_score = (1.0 / (rrf_k + r_dense)) + (1.0 / (rrf_k + r_sparse))
        fused.append(
            RetrievedChunk(
                chunk_id=chunk.id,
                document_id=chunk.document_id,
                filename=filename,
                chunk_index=chunk.chunk_index,
                content=chunk.content,
                meta_info=chunk.meta_info or {},
                score=round(rrf_score, 6),
            )
        )

    fused.sort(key=lambda x: x.score, reverse=True)
    return fused[:top_k]


def build_grounded_rag_prompt(
    base_prompt: str,
    chunks: list[RetrievedChunk],
) -> tuple[str, list[dict[str, Any]]]:
    """Format numbered sources and inject grounding instructions into user prompt."""
    if not chunks:
        return base_prompt, []

    sources_block_lines = ["[SOURCES]"]
    citations_data: list[dict[str, Any]] = []

    for idx, c in enumerate(chunks, start=1):
        sources_block_lines.append(f"[{idx}] (Source: {c.filename})\n{c.content}\n")
        citations_data.append(
            {
                "citation_id": idx,
                "chunk_id": c.chunk_id,
                "document_id": c.document_id,
                "filename": c.filename,
                "snippet": c.content[:240] + ("..." if len(c.content) > 240 else ""),
                "score": c.score,
            }
        )

    sources_block_lines.append("[/SOURCES]")
    sources_text = "\n".join(sources_block_lines)

    augmented_prompt = (
        f"{sources_text}\n\n"
        f"Instructions: Answer the user's question accurately using ONLY the sources provided above whenever relevant. "
        f"When making claims based on the sources, add citation brackets like [1] or [2] referring to the source number. "
        f"If the information is not contained in the sources, state that clearly.\n\n"
        f"User Question: {base_prompt}"
    )

    return augmented_prompt, citations_data
