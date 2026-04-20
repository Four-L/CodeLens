"""
CodeLens Backend — FastAPI
Chạy: uvicorn main:app --reload --port 8000
"""

from dotenv import load_dotenv
load_dotenv()  # Load GEMINI_API_KEY từ .env

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

from api.analyze import router as analyze_router
from api.git import router as git_router

app = FastAPI(
    title="CodeLens API",
    description="AI-based Code Quality Measurement Dashboard",
    version="1.0.0",
)

# CORS — cho phép React dev server gọi API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze_router, prefix="/api/analyze", tags=["Analysis"])
app.include_router(git_router, prefix="/api/git", tags=["Git"])


@app.get("/")
def root():
    return {"status": "ok", "service": "CodeLens API v1.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
