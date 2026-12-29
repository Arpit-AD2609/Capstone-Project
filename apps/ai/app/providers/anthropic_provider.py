import anthropic
from pydantic import ValidationError

from app.core.config import settings
from app.providers.base import LLMProvider, ProviderError, SchemaT

_TOOL_NAME = "emit_structured_output"


class AnthropicProvider(LLMProvider):
    """The only file in this codebase that imports the anthropic SDK, per
    ARCHITECTURE.md §12.1. Structured output is enforced via forced tool-use
    (the tool's input_schema is the Pydantic model's JSON schema) rather than
    asking the model to "please reply with JSON" and hoping."""

    def __init__(self) -> None:
        if not settings.anthropic_api_key:
            raise ProviderError(
                "ANTHROPIC_API_KEY is not configured — set it in apps/ai/.env to enable AI extraction."
            )
        self._client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    def generate_structured(self, *, system: str, prompt: str, schema: type[SchemaT]) -> SchemaT:
        tool = {
            "name": _TOOL_NAME,
            "description": "Emit the extracted data matching the required schema.",
            "input_schema": schema.model_json_schema(),
        }

        try:
            response = self._client.messages.create(
                model=settings.anthropic_model,
                max_tokens=4096,
                system=system,
                tools=[tool],
                tool_choice={"type": "tool", "name": _TOOL_NAME},
                messages=[{"role": "user", "content": prompt}],
            )
        except anthropic.APIError as exc:
            raise ProviderError(f"Anthropic API call failed: {exc}") from exc

        tool_use = next((block for block in response.content if block.type == "tool_use"), None)
        if tool_use is None:
            raise ProviderError("Model response contained no tool_use block")

        try:
            return schema.model_validate(tool_use.input)
        except ValidationError as exc:
            raise ProviderError(f"Model output failed schema validation: {exc}") from exc
