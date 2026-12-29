from abc import ABC, abstractmethod
from typing import TypeVar

from pydantic import BaseModel

SchemaT = TypeVar("SchemaT", bound=BaseModel)


class ProviderError(Exception):
    """Raised when the underlying LLM call or structured-output parse fails.
    Callers (services/) turn this into a logged failure state, per
    ARCHITECTURE.md §12.1 — never a silently-accepted malformed result."""


class LLMProvider(ABC):
    """The ONLY interface services/ may call — no LLM SDK import outside
    providers/, per ARCHITECTURE.md §12.1. Swapping providers (or adding a
    fallback) is a providers/ change only."""

    @abstractmethod
    def generate_structured(self, *, system: str, prompt: str, schema: type[SchemaT]) -> SchemaT:
        """Call the model and parse+validate its response against `schema`.
        Raises ProviderError on any failure (network, malformed JSON, or
        schema validation) rather than returning a partial/guessed result."""
        raise NotImplementedError
