from functools import lru_cache
import os
from typing import Optional
from fastapi import Header, HTTPException, status
import jwt
from jwt import PyJWKClient

from app.core.config import get_settings

CLERK_SECRET_KEY = os.getenv("CLERK_SECRET_KEY", "")
CLERK_JWKS_URL = os.getenv("CLERK_JWKS_URL", "")
CLERK_ISSUER = os.getenv("CLERK_ISSUER", "")
CLERK_JWT_KEY = os.getenv("CLERK_JWT_KEY", "")


@lru_cache(maxsize=4)
def _get_jwk_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_keys=True)


def _resolve_jwks_url() -> str:
    if CLERK_JWKS_URL:
        return CLERK_JWKS_URL.strip()
    if CLERK_ISSUER:
        return f"{CLERK_ISSUER.rstrip('/')}/.well-known/jwks.json"
    return ""


async def get_current_user_id(
    authorization: Optional[str] = Header(default=None),
) -> str:
    """Extract and verify the authenticated user ID from a Clerk Bearer token.

    - When CLERK_JWT_KEY or CLERK_JWKS_URL/CLERK_ISSUER is configured, strictly
      verifies the JWT signature and claims, raising HTTP 401 on invalid tokens.
    - In production without a verification key configured, rejects Bearer tokens
      instead of trusting unverified payloads.
    - Unauthenticated requests (no Authorization header) fall back to 'local-user'
      for guest mode and local test suites.
    """
    if not authorization or not authorization.startswith("Bearer "):
        return "local-user"

    token = authorization.split("Bearer ", 1)[1].strip()
    if not token:
        return "local-user"

    jwks_url = _resolve_jwks_url()
    pem_key = CLERK_JWT_KEY.replace("\\n", "\n").strip() if CLERK_JWT_KEY else ""

    if pem_key:
        try:
            payload = jwt.decode(
                token,
                pem_key,
                algorithms=["RS256"],
                options={"require": ["sub", "exp"]},
            )
            user_id = payload.get("sub")
            if not user_id:
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject")
            return str(user_id)
        except jwt.PyJWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired authentication token",
            ) from exc

    if jwks_url:
        try:
            jwk_client = _get_jwk_client(jwks_url)
            signing_key = jwk_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256"],
                options={"require": ["sub", "exp"]},
            )
            user_id = payload.get("sub")
            if not user_id:
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject")
            return str(user_id)
        except jwt.PyJWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired authentication token",
            ) from exc

    settings = get_settings()
    if settings.environment.lower() == "production":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication verification key is not configured",
        )

    # Local development / automated test fallback when Clerk JWKS is not configured
    try:
        payload = jwt.decode(token, options={"verify_signature": False})
        user_id = payload.get("sub")
        if user_id:
            return str(user_id)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Malformed authentication token",
        ) from exc

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication token",
    )
