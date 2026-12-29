import io

from docx import Document
from pypdf import PdfReader

from app.prompts.resume_extraction import v1 as prompt_v1
from app.providers.provider_registry import get_provider
from app.schemas.extraction import ResumeExtractionResult

MAX_CHARS = 15_000  # keeps the prompt within a sane token budget


class UnreadableDocumentError(Exception):
    """The file couldn't be turned into text at all — distinct from a
    ProviderError, so callers can tell a bad upload apart from an AI failure,
    per spec §13's "resume parsing failure" edge case."""


def _extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def _extract_text_from_docx(file_bytes: bytes) -> str:
    document = Document(io.BytesIO(file_bytes))
    return "\n".join(paragraph.text for paragraph in document.paragraphs)


def extract_text(file_bytes: bytes, mime_type: str) -> str:
    try:
        if mime_type == "application/pdf":
            text = _extract_text_from_pdf(file_bytes)
        elif mime_type in (
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ):
            text = _extract_text_from_docx(file_bytes)
        else:
            raise UnreadableDocumentError(f"Unsupported resume file type for extraction: {mime_type}")
    except UnreadableDocumentError:
        raise
    except Exception as exc:  # noqa: BLE001 — any parser failure is a clear, explicit failure
        raise UnreadableDocumentError(f"Could not read document content: {exc}") from exc

    text = text.strip()
    if not text:
        raise UnreadableDocumentError("Document contained no extractable text")
    return text[:MAX_CHARS]


def extract_resume(file_bytes: bytes, mime_type: str) -> ResumeExtractionResult:
    """Orchestrates RESUME-003: text extraction + LLM structuring. Raises
    UnreadableDocumentError or ProviderError on failure — never returns a
    guessed/partial result silently, per ARCHITECTURE.md §12.1."""
    resume_text = extract_text(file_bytes, mime_type)
    provider = get_provider()
    return provider.generate_structured(
        system=prompt_v1.SYSTEM_PROMPT,
        prompt=prompt_v1.build_user_prompt(resume_text),
        schema=ResumeExtractionResult,
    )
