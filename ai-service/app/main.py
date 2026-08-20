from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from app.summarizer import generate_plain_language_summary, MANDATORY_DISCLAIMER

app = FastAPI(
    title="Healthcare Portal AI Microservice",
    description="Assistive microservice for plain-language document summarization",
    version="1.0.0",
)

# CORS Middleware (Restricted to server-to-server internal network)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SummarizeRequest(BaseModel):
    document_id: str
    file_name: str
    mime_type: str
    text_content: Optional[str] = None

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ai-service",
        "disclaimer": MANDATORY_DISCLAIMER
    }

@app.post("/summarize")
def summarize_document(req: SummarizeRequest):
    try:
        summary = generate_plain_language_summary(
            document_id=req.document_id,
            file_name=req.file_name,
            mime_type=req.mime_type,
            text_content=req.text_content,
        )
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Summarization processing failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
