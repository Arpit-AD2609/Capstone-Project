import json

import openai
from pydantic import ValidationError

from app.core.config import settings
from app.providers.base import LLMProvider, ProviderError, SchemaT

_TOOL_NAME = "emit_structured_output"


class GrokProvider(LLMProvider):
    """xAI's Grok, called through the OpenAI SDK against xAI's
    OpenAI-compatible endpoint (https://docs.x.ai) — this is the ONLY file
    that imports an LLM SDK for Grok, per ARCHITECTURE.md §12.1. Structured
    output is enforced via forced function-calling, the OpenAI-API
    equivalent of AnthropicProvider's forced tool-use."""

    def __init__(self) -> None:
        if not settings.xai_api_key:
            raise ProviderError("XAI_API_KEY is not configured — set it in apps/ai/.env to enable AI extraction.")
        self._client = openai.OpenAI(api_key=settings.xai_api_key, base_url="https://api.x.ai/v1")

    def generate_structured(self, *, system: str, prompt: str, schema: type[SchemaT]) -> SchemaT:
        tool = {
            "type": "function",
            "function": {
                "name": _TOOL_NAME,
                "description": "Emit the extracted data matching the required schema.",
                "parameters": schema.model_json_schema(),
            },
        }

        try:
            response = self._client.chat.completions.create(
                model=settings.xai_model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": prompt},
                ],
                tools=[tool],
                tool_choice={"type": "function", "function": {"name": _TOOL_NAME}},
            )
        except openai.APIError as exc:
            raise ProviderError(f"Grok API call failed: {exc}") from exc

        tool_calls = response.choices[0].message.tool_calls
        if not tool_calls:
            raise ProviderError("Model response contained no tool call")

        try:
            arguments = json.loads(tool_calls[0].function.arguments)
        except json.JSONDecodeError as exc:
            raise ProviderError(f"Model returned non-JSON tool arguments: {exc}") from exc

        try:
            return schema.model_validate(arguments)
        except ValidationError as exc:
            raise ProviderError(f"Model output failed schema validation: {exc}") from exc
