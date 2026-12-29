from fastapi import FastAPI

from app.api import extraction, resume_generation

app = FastAPI(title="PLACIVO AI Service", version="0.1.0")

app.include_router(extraction.router)
app.include_router(resume_generation.router)


@app.get("/health")
def health():
    return {"status": "ok"}
