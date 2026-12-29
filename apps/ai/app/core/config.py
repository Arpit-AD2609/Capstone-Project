from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """apps/ai config — mirrors apps/api/src/shared/config's fail-fast pattern
    (FOUND-005), via pydantic-settings instead of hand-rolled env reads."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    port: int = 8000
    # Shared secret checked against apps/api's ai-client calls (§12.2:
    # "internal-only HTTP client authenticated with a service token, not
    # exposed publicly"). Real service-to-service auth is a later hardening
    # pass — this is the minimal version of that boundary today.
    ai_service_token: str = "dev-local-token"

    # provider_registry.py picks the concrete provider from this one setting —
    # switching providers never touches services/.
    ai_provider: Literal["anthropic", "grok", "gemini"] = "grok"

    anthropic_api_key: str | None = None
    anthropic_model: str = "claude-sonnet-5"

    # Grok (xAI) — OpenAI-SDK-compatible endpoint, per xAI's own docs.
    xai_api_key: str | None = None
    xai_model: str = "grok-4-fast"

    gemini_api_key: str | None = None
    gemini_model: str = "gemini-3.6-flash"


settings = Settings()
