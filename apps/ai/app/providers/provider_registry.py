from functools import lru_cache

from app.core.config import settings
from app.providers.anthropic_provider import AnthropicProvider
from app.providers.base import LLMProvider
from app.providers.gemini_provider import GeminiProvider
from app.providers.grok_provider import GrokProvider


@lru_cache(maxsize=1)
def get_provider() -> LLMProvider:
    """Config-driven provider selection (ARCHITECTURE.md §12) — switching
    AI_PROVIDER in apps/ai/.env is the only change needed; no services/ or
    schemas/ code cares which provider is behind this."""
    if settings.ai_provider == "grok":
        return GrokProvider()
    if settings.ai_provider == "gemini":
        return GeminiProvider()
    return AnthropicProvider()
