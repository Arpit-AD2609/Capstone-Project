from google import genai
from google.genai import types
from pydantic import ValidationError

from app.core.config import settings
from app.providers.base import LLMProvider, ProviderError, SchemaT


class GeminiProvider(LLMProvider):
    """Google Gemini, called through the google-genai SDK — the ONLY file
    that imports a Gemini SDK, per ARCHITECTURE.md §12.1. Structured output
    is enforced via response_schema, Gemini's native equivalent of the other
    providers' forced tool-use."""

    def __init__(self) -> None:
        if not settings.gemini_api_key:
            raise ProviderError("GEMINI_API_KEY is not configured — set it in apps/ai/.env to enable AI extraction.")
        self._client = genai.Client(api_key=settings.gemini_api_key)

    def generate_structured(self, *, system: str, prompt: str, schema: type[SchemaT]) -> SchemaT:
        try:
            response = self._client.models.generate_content(
                model=settings.gemini_model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system,
                    response_mime_type="application/json",
                    response_schema=schema,
                ),
            )
        except Exception as exc:  # noqa: BLE001 — google-genai's error hierarchy isn't public API
            raise ProviderError(f"Gemini API call failed: {exc}") from exc

        if not response.text:
            raise ProviderError("Model response contained no content")

        try:
            return schema.model_validate_json(response.text)
        except ValidationError as exc:
            raise ProviderError(f"Model output failed schema validation: {exc}") from exc
