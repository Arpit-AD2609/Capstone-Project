import base64

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from app.core.config import settings
from app.providers.base import ProviderError
from app.services.extraction_service import UnreadableDocumentError, extract_resume

# Thin router — no prompt construction here, per ARCHITECTURE.md §12.1.
router = APIRouter(prefix="/extraction", tags=["extraction"])


class ExtractResumeRequest(BaseModel):
    file_base64: str
    mime_type: str


def _require_service_token(x_service_token: str | None) -> None:
    if x_service_token != settings.ai_service_token:
        raise HTTPException(status_code=401, detail="Invalid or missing service token")


@router.post("/resume")
def extract_resume_endpoint(
    body: ExtractResumeRequest, x_service_token: str | None = Header(default=None)
):
    _require_service_token(x_service_token)

    try:
        file_bytes = base64.b64decode(body.file_base64)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=f"Invalid base64 payload: {exc}") from exc

    try:
        result = extract_resume(file_bytes, body.mime_type)
    except UnreadableDocumentError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"model": settings.anthropic_model, "result": result.model_dump(by_alias=False)}
