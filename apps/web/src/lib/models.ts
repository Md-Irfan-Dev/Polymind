import type { Citation, Message, ModelInfo, Turn } from "./types";

export interface ShowcaseModelConfig {
  id: string;
  name: string;
  shortName: string;
  provider: string;
  badge: string;
  metricLabel: string;
  metricType: "benchmark";
  featureNote: string;
  color: "indigo" | "emerald" | "cyan";
  description: string;
}

export const SHOWCASE_MODELS: ShowcaseModelConfig[] = [
  {
    id: "gemini/gemini-flash-lite-latest",
    name: "Gemini Flash-Lite",
    shortName: "Gemini Flash-Lite",
    provider: "Google",
    badge: "Google",
    metricLabel: "2.4s TTFT",
    metricType: "benchmark",
    featureNote: "75% faster connection",
    color: "indigo",
    description: "Google lowest-latency model with instant response time and free quota",
  },
  {
    id: "groq/qwen/qwen3.8-27b",
    name: "Qwen 3.8 27B",
    shortName: "Qwen 3.8 (Groq)",
    provider: "Groq",
    badge: "Groq",
    metricLabel: "480 tps",
    metricType: "benchmark",
    featureNote: "Groq LPU Acceleration",
    color: "emerald",
    description: "Ultra-fast reasoning model on Groq free LPU hardware",
  },
  {
    id: "openrouter/nvidia/nemotron-3.5-lightning:free",
    name: "Nemotron 3.5",
    shortName: "Nemotron 3.5",
    provider: "OpenRouter",
    badge: "OpenRouter",
    metricLabel: "Reasoning",
    metricType: "benchmark",
    featureNote: "Consensus Analysis",
    color: "cyan",
    description: "NVIDIA high-speed reasoning model on OpenRouter free tier",
  },
];

export const FALLBACK_MODELS = SHOWCASE_MODELS.map((m) => m.id);

export function getModelDisplayName(modelId: string, dynamicModels?: ModelInfo[]): string {
  const dynamic = dynamicModels?.find((m) => m.id === modelId);
  if (dynamic) return dynamic.name;
  const showcase = SHOWCASE_MODELS.find((m) => m.id === modelId);
  if (showcase) return showcase.name;
  return modelId.split("/").pop() ?? modelId;
}

export interface GuestDemoPrompt {
  id: string;
  title: string;
  badge: string;
  prompt: string;
  turn: Turn;
}

export const GUEST_DEMO_PROMPTS: GuestDemoPrompt[] = [
  {
    id: "quantum-computing",
    title: "Quantum Computing",
    badge: "Science & Tech",
    prompt: "Explain quantum computing in simple terms with real-world analogies.",
    turn: {
      id: "demo-turn-1",
      turn_index: 0,
      selected_response_id: "demo-msg-gemini-1",
      created_at: new Date().toISOString(),
      messages: [
        {
          id: "demo-user-1",
          turn_id: "demo-turn-1",
          role: "user",
          model_id: null,
          content: "Explain quantum computing in simple terms with real-world analogies.",
          status: "completed",
          error_message: null,
          citations: [
            {
              citation_id: 1,
              chunk_id: "chunk-qc-1",
              document_id: "doc-quantum-foundations",
              filename: "Quantum_Foundations_Guide.pdf",
              snippet:
                "Unlike classical bits that exist strictly as 0 or 1, quantum bits (qubits) leverage superposition to represent probabilistic linear combinations of states, exponentially expanding state space.",
              score: 0.94,
            },
          ],
          input_tokens: 14,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-gemini-1",
          turn_id: "demo-turn-1",
          role: "assistant",
          model_id: "gemini/gemini-flash-lite-latest",
          content: `### 🌌 Quantum Computing in Plain English

Imagine a regular computer is like a light switch: it can be either **OFF (0)** or **ON (1)**. Every calculation is done by flipping millions of these switches.

Now imagine a **quantum computer**:
1. **Superposition (The Spinning Coin):** A classical bit is a coin sitting flat—either heads or tails. A qubit is a coin **spinning on a table**. While spinning, it's a blur of *both* states at once until you slap your hand down on it.
2. **Entanglement (Telepathic Pairs):** Two qubits can become linked so that what happens to one instantly determines the state of the other, no matter the distance.
3. **Massive Parallel Exploration:** Finding a path through a maze:
   - A classical computer tests one hallway at a time, backtracking if it hits a dead end.
   - A quantum computer sends water flowing through every hallway **simultaneously**, finding the solution instantly.

> **Key Takeaway:** Quantum computers won't replace phones or laptops; they excel at hyper-complex math like molecular simulations, cryptography, and route optimization.`,
          status: "completed",
          error_message: null,
          citations: [
            {
              citation_id: 1,
              chunk_id: "chunk-qc-1",
              document_id: "doc-quantum-foundations",
              filename: "Quantum_Foundations_Guide.pdf",
              snippet:
                "Unlike classical bits that exist strictly as 0 or 1, quantum bits (qubits) leverage superposition to represent probabilistic linear combinations of states, exponentially expanding state space.",
              score: 0.94,
            },
          ],
          input_tokens: 14,
          output_tokens: 228,
          cost_usd: 0,
          ttft_ms: 195,
          total_ms: 1240,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-groq-1",
          turn_id: "demo-turn-1",
          role: "assistant",
          model_id: "groq/qwen/qwen3.8-27b",
          content: `### ⚡ Quantum Computing Breakdown

Traditional computers process data sequentially through binary logic gates ($0$ or $1$). Quantum computing unlocks three core physical phenomena:

* **Qubits & Superposition:** Instead of discrete bits, qubits exist in vectors: $|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle$. This lets an $n$-qubit register hold $2^n$ values simultaneously.
* **Quantum Interference:** Quantum algorithms amplify correct computational paths and cancel out wrong ones, similar to noise-canceling headphones.
* **Entanglement:** Shared quantum states allow coordinated operations across non-local processors.

#### Practical Applications:
| Industry | Classical Approach | Quantum Advantage |
| :--- | :--- | :--- |
| **Drug Discovery** | Decades of trial-and-error | Exact molecular interaction modeling |
| **Logistics** | Approximate heuristic search | True global combinatorial optimization |
| **Security** | RSA factorization resistance | Post-quantum lattice encryption |`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 14,
          output_tokens: 194,
          cost_usd: 0,
          ttft_ms: 92,
          total_ms: 780,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-openrouter-1",
          turn_id: "demo-turn-1",
          role: "assistant",
          model_id: "openrouter/nvidia/nemotron-3.5-lightning:free",
          content: `### 🔍 Analytical Overview: Quantum Mechanics to Compute

To understand quantum computation, contrast the underlying physical foundations:

1. **State Space Scaling:**
   - **Classical:** $N$ bits can store exactly one $N$-bit sequence at any given millisecond.
   - **Quantum:** $N$ entangled qubits require $2^N$ complex amplitudes to describe, achieving an exponential computational manifold.
2. **The Decoherence Hurdle:**
   - Qubits are fragile. Environmental thermal noise collapses superposition into classical states. This is why current systems require cryogenic cooling near absolute zero ($-273^\\circ\\text{C}$) and quantum error correction (QEC).
3. **Targeted Supremacy:**
   - Shor's algorithm for prime factorization and Grover's search algorithm prove asymptotic speedups for specific mathematical domains, rather than general everyday computation.`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 14,
          output_tokens: 182,
          cost_usd: 0,
          ttft_ms: 310,
          total_ms: 1850,
          created_at: new Date().toISOString(),
        },
      ],
    },
  },
  {
    id: "python-scraper",
    title: "Python Scraper & JSON",
    badge: "Code & Automation",
    prompt: "Write a production-ready Python script to fetch an API, parse JSON, and handle errors.",
    turn: {
      id: "demo-turn-2",
      turn_index: 0,
      selected_response_id: "demo-msg-groq-2",
      created_at: new Date().toISOString(),
      messages: [
        {
          id: "demo-user-2",
          turn_id: "demo-turn-2",
          role: "user",
          model_id: null,
          content: "Write a production-ready Python script to fetch an API, parse JSON, and handle errors.",
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 18,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-gemini-2",
          turn_id: "demo-turn-2",
          role: "assistant",
          model_id: "gemini/gemini-flash-lite-latest",
          content: `Here is a robust, production-ready script using modern \`httpx\` with automatic retries and typing:

\`\`\`python
import logging
from typing import Any
import httpx

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("api_fetcher")

def fetch_json(url: str, timeout: float = 10.0) -> dict[str, Any] | None:
    transport = httpx.HTTPTransport(retries=3)
    with httpx.Client(transport=transport, timeout=timeout) as client:
        try:
            response = client.get(url, headers={"User-Agent": "PolyMindClient/1.0"})
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as exc:
            logger.error(f"HTTP {exc.response.status_code} error while querying {url}")
        except httpx.RequestError as exc:
            logger.error(f"Network transport error: {exc}")
        except ValueError as exc:
            logger.error(f"Failed to parse response as JSON: {exc}")
    return None
\`\`\`

**Features:**
- Exponential backoff with 3 retries
- Granular separation of HTTP vs network vs parsing errors
- Type annotations for reliable IDE integration`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 18,
          output_tokens: 245,
          cost_usd: 0,
          ttft_ms: 180,
          total_ms: 1310,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-groq-2",
          turn_id: "demo-turn-2",
          role: "assistant",
          model_id: "groq/qwen/qwen3.8-27b",
          content: `### 🚀 Production Python Async API Client

For high-throughput applications, asynchronous I/O is standard:

\`\`\`python
import asyncio
import httpx
from pydantic import BaseModel, ValidationError

class PostSchema(BaseModel):
    userId: int
    id: int
    title: str

async def fetch_validated_data(url: str) -> list[PostSchema]:
    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.get(url)
        res.raise_for_status()
        raw_items = res.json()
        return [PostSchema.model_validate(item) for item in raw_items]

# Execution entrypoint
if __name__ == "__main__":
    url = "https://jsonplaceholder.typicode.com/posts"
    results = asyncio.run(fetch_validated_data(url))
    print(f"Validated {len(results)} items successfully.")
\`\`\`

- **Pydantic V2:** Strict runtime schema enforcement
- **Async I/O:** Concurrently queries dozens of endpoints without thread blocking`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 18,
          output_tokens: 212,
          cost_usd: 0,
          ttft_ms: 88,
          total_ms: 720,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-openrouter-2",
          turn_id: "demo-turn-2",
          role: "assistant",
          model_id: "openrouter/nvidia/nemotron-3.5-lightning:free",
          content: `### Resilient Fetcher Pattern with Exponential Jitter

\`\`\`python
import time
import random
import requests
from requests.exceptions import RequestException

def fetch_with_backoff(endpoint: str, max_retries: int = 4):
    for attempt in range(max_retries):
        try:
            resp = requests.get(endpoint, timeout=8)
            if resp.status_code == 429:
                sleep_time = (2 ** attempt) + random.uniform(0.1, 0.5)
                time.sleep(sleep_time)
                continue
            resp.raise_for_status()
            return resp.json()
        except RequestException as err:
            if attempt == max_retries - 1:
                raise RuntimeError(f"Exhausted retries: {err}") from err
            time.sleep(2 ** attempt)
\`\`\`

**Key architectural guard:** Full jitter randomized sleep prevents the *thundering herd problem* against rate-limited backends.`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 18,
          output_tokens: 198,
          cost_usd: 0,
          ttft_ms: 290,
          total_ms: 1720,
          created_at: new Date().toISOString(),
        },
      ],
    },
  },
  {
    id: "db-comparison",
    title: "Postgres vs MongoDB",
    badge: "Architecture",
    prompt: "Compare PostgreSQL vs MongoDB for high-scale multi-tenant SaaS architectures.",
    turn: {
      id: "demo-turn-3",
      turn_index: 0,
      selected_response_id: "demo-msg-gemini-3",
      created_at: new Date().toISOString(),
      messages: [
        {
          id: "demo-user-3",
          turn_id: "demo-turn-3",
          role: "user",
          model_id: null,
          content: "Compare PostgreSQL vs MongoDB for high-scale multi-tenant SaaS architectures.",
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 17,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-gemini-3",
          turn_id: "demo-turn-3",
          role: "assistant",
          model_id: "gemini/gemini-flash-lite-latest",
          content: `### ⚖️ Architectural Decision Matrix: Postgres vs MongoDB

For multi-tenant SaaS architectures, here is how both options compare:

| Dimension | **PostgreSQL (Lakebase / Cloud)** | **MongoDB (Atlas)** |
| :--- | :--- | :--- |
| **Multi-Tenancy Model** | Row-Level Security (\`RLS\`) or Schema-per-tenant | Database-per-tenant or \`tenant_id\` filter |
| **Data Integrity** | Strict ACID, relational constraints, foreign keys | Document-level ACID, multi-doc transactions |
| **Hybrid Document Data** | First-class \`JSONB\` with GIN indexing | Native BSON document store |
| **Scale Mechanism** | Connection pooling (PgBouncer), read replicas, branching | Native horizontal sharding clusters |

**Verdict for 2026 SaaS:**
- Choose **PostgreSQL** if financial audits, complex joins, or strict tenant boundaries are vital. With \`JSONB\`, Postgres eliminates 90% of reasons to run a separate document store.
- Choose **MongoDB** if schemas fluctuate wildly per customer or write rates require immediate horizontal auto-sharding out-of-the-box.`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 17,
          output_tokens: 236,
          cost_usd: 0,
          ttft_ms: 190,
          total_ms: 1280,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-groq-3",
          turn_id: "demo-turn-3",
          role: "assistant",
          model_id: "groq/qwen/qwen3.8-27b",
          content: `### Multi-Tenant SaaS: PostgreSQL vs MongoDB

#### 1. Isolation & Security
- **Postgres RLS (Row-Level Security):** Injecting \`tenant_id\` at the connection session ensures developers can never accidentally query across tenant boundaries.
- **Mongo:** Requires application-level query decoration or multi-tenant database routing.

#### 2. Cost & Maintenance Efficiency
- Postgres allows storing unstructured attributes inside indexed \`jsonb_path_ops\` without sacrificing foreign key integrity for billing and subscriptions.
- MongoDB document embedding simplifies polymorphic entity models (e.g., dynamic custom form builders).`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 17,
          output_tokens: 178,
          cost_usd: 0,
          ttft_ms: 95,
          total_ms: 750,
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-msg-openrouter-3",
          turn_id: "demo-turn-3",
          role: "assistant",
          model_id: "openrouter/nvidia/nemotron-3.5-lightning:free",
          content: `### Comparative Consensus Analysis

When evaluating scalability limits:
1. **Write Intensive Telemetry:** If tenants push millions of sensor or log events per second, MongoDB's clustered shard keys offer less operational friction than distributed Postgres extensions.
2. **Relational Cohesion:** B2B SaaS inherently revolves around Accounts, Organizations, Members, Roles, and Invoices. Relational modeling prevents data drift that document duplication often produces over time.`,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 17,
          output_tokens: 162,
          cost_usd: 0,
          ttft_ms: 305,
          total_ms: 1790,
          created_at: new Date().toISOString(),
        },
      ],
    },
  },
];
