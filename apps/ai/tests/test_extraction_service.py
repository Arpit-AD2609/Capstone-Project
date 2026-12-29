from unittest.mock import patch

import pytest

from app.schemas.extraction import ExtractedBasicInfo, ExtractedSkill, ResumeExtractionResult
from app.services import extraction_service


class FakeProvider:
    def generate_structured(self, *, system, prompt, schema):
        return ResumeExtractionResult(
            basic_info=ExtractedBasicInfo(full_name="Test Student"),
            skills=[ExtractedSkill(name="Python", category="LANGUAGE")],
        )


def test_extract_resume_returns_schema_valid_result():
    docx_bytes = _build_minimal_docx("Test Student\nPython, React\n")
    with patch.object(extraction_service, "get_provider", return_value=FakeProvider()):
        result = extraction_service.extract_resume(
            docx_bytes,
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )

    assert result.basic_info.full_name == "Test Student"
    assert result.skills[0].name == "Python"


def test_extract_text_rejects_unsupported_type():
    with pytest.raises(extraction_service.UnreadableDocumentError):
        extraction_service.extract_text(b"not a real file", "image/png")


def test_extract_text_rejects_empty_pdf():
    empty_pdf = (
        b"%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
        b"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
        b"3 0 obj<</Type/Page/Parent 2 0 R/Resources<<>>/MediaBox[0 0 200 200]>>endobj\n"
        b"trailer<</Root 1 0 R>>"
    )
    with pytest.raises(extraction_service.UnreadableDocumentError):
        extraction_service.extract_text(empty_pdf, "application/pdf")


def _build_minimal_docx(text: str) -> bytes:
    import io

    from docx import Document

    document = Document()
    for line in text.splitlines():
        document.add_paragraph(line)
    buffer = io.BytesIO()
    document.save(buffer)
    return buffer.getvalue()
