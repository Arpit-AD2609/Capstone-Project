from unittest.mock import patch

from app.schemas.resume_generation import GeneratedResume, ResumeHeader
from app.services import resume_generation_service


class FakeProvider:
    def generate_structured(self, *, system, prompt, schema):
        # The prompt must carry the profile JSON so the model can only use
        # facts that are actually in it.
        assert "PROFILE JSON START" in prompt
        return GeneratedResume(
            header=ResumeHeader(full_name="Roshan Shaikh", email="roshan@example.com"),
            summary="Final-year CS student focused on full-stack and AI.",
        )


def test_generate_resume_returns_schema_valid_result():
    profile = {"header": {"full_name": "Roshan Shaikh"}, "skills": ["Python"]}
    with patch.object(resume_generation_service, "get_provider", return_value=FakeProvider()):
        result = resume_generation_service.generate_resume(profile)

    assert isinstance(result, GeneratedResume)
    assert result.header.full_name == "Roshan Shaikh"
    assert result.projects == []
