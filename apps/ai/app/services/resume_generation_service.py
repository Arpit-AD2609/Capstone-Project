from app.prompts.resume_generation import v1 as prompt_v1
from app.providers.provider_registry import get_provider
from app.schemas.resume_generation import GeneratedResume


def generate_resume(profile: dict) -> GeneratedResume:
    """Orchestrates the profile-driven ATS Resume Builder: take the student's
    structured Talent Profile and rewrite it into ATS-friendly resume content.

    Raises ProviderError on any LLM/parse/validation failure — never returns a
    guessed or partial result silently, per ARCHITECTURE.md §12.1. The caller
    (apps/api via ai-client) turns that into a logged failure state.
    """
    provider = get_provider()
    return provider.generate_structured(
        system=prompt_v1.SYSTEM_PROMPT,
        prompt=prompt_v1.build_user_prompt(profile),
        schema=GeneratedResume,
    )
