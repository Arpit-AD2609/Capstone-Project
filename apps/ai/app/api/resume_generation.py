from typing import Any

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from app.core.config import settings
from app.providers.base import ProviderError
from app.services.resume_generation_service import generate_resume

# Thin router — no prompt construction here, per ARCHITECTURE.md §12.1.
router = APIRouter(prefix="/generation", tags=["generation"])


class GenerateResumeRequest(BaseModel):
    profile: dict[str, Any]


def _require_service_token(x_service_token: str | None) -> None:
    if x_service_token != settings.ai_service_token:
        raise HTTPException(status_code=401, detail="Invalid or missing service token")


@router.post("/resume")
def generate_resume_endpoint(
    body: GenerateResumeRequest, x_service_token: str | None = Header(default=None)
):
    _require_service_token(x_service_token)

    if not body.profile:
        raise HTTPException(status_code=400, detail="Empty profile payload")

    try:
        result = generate_resume(body.profile)
    except ProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"model": settings.anthropic_model, "result": result.model_dump(by_alias=False)}
