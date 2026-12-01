
"""
Agents Screen - Standalone FastAPI Backend
Python 3.12+

Business endpoints:
    GET  /api/analytes/{analyte_id}
    GET  /api/anomalies/{analyte_id}
    POST /api/chat

Infrastructure endpoint:
    GET  /health
"""

import os
import logging
from typing import List

from fastapi import FastAPI, HTTPException, Path, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, ConfigDict


# ============================================================
# 1. CONFIGURATION
# ============================================================

APP_NAME = "Anomaly Investigation Agent"
APP_VERSION = "1.0.0"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure comma-separated origins through the CORS_ORIGINS
# environment variable.
DEFAULT_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        ",".join(DEFAULT_CORS_ORIGINS)
    ).split(",")
    if origin.strip()
]


# ============================================================
# 2. ILLUSTRATIVE JSON DUMMY DATA
# ============================================================

ANALYTE_DATA = {
    "MDMA": {
        "id": "MDMA",
        "name": "3,4-Methylenedioxymethamphetamine",
        "description": (
            "MDMA is a synthetic psychoactive substance. "
            "This record represents illustrative analyte "
            "monitoring information for the Agents Screen."
        ),
        "environmental_relevance": (
            "MDMA may be detected in wastewater and environmental "
            "samples. Its presence can be used as an indicator "
            "for environmental monitoring and research."
        ),
        "public_health_relevance": (
            "Monitoring may help public health authorities "
            "understand potential exposure patterns and identify "
            "areas requiring further investigation."
        ),
        "security_relevance": (
            "Anomalous measurements may warrant additional "
            "verification and investigation by authorized "
            "monitoring authorities."
        ),
        "uae_guidelines": (
            "Illustrative placeholder. Verify applicable UAE "
            "regulatory requirements and official laboratory "
            "standards before operational use."
        ),
        "international_guidelines": (
            "Illustrative reference to international environmental "
            "monitoring and analytical quality assurance practices. "
            "No specific regulatory threshold is asserted."
        ),
    }
}


ANOMALY_DATA = {
    "MDMA": {
        "analyte_id": "MDMA",
        "status": "FLAGGED",
        "location": "Monitoring Station A - Dubai, UAE",
        "measured_value": 125.0,
        "unit": "ng/L",
        "baseline": 75.0,
        "deviation_percentage": 66.67,
        "threshold_percentage": 50.0,
        "reason": (
            "The measured concentration is approximately 66.67% "
            "above the illustrative baseline deviation threshold. "
            "The observation has therefore been flagged for review."
        ),
        "historical_flags": [
            {
                "date": "2026-11-10",
                "status": "NORMAL",
                "measured_value": 72.0,
                "unit": "ng/L"
            },
            {
                "date": "2026-11-15",
                "status": "WARNING",
                "measured_value": 108.0,
                "unit": "ng/L"
            },
            {
                "date": "2026-11-20",
                "status": "NORMAL",
                "measured_value": 78.0,
                "unit": "ng/L"
            }
        ],
        "caveat": (
            "All measurements and thresholds are illustrative "
            "dummy data. A flag does not establish the presence "
            "of a confirmed threat, illegal activity, or a public "
            "health incident. Laboratory confirmation and expert "
            "review are required."
        ),
    }
}


# ============================================================
# 3. PYDANTIC RESPONSE AND REQUEST SCHEMAS
# ============================================================

class AnalyteResponse(BaseModel):
    id: str
    name: str
    description: str
    environmental_relevance: str
    public_health_relevance: str
    security_relevance: str
    uae_guidelines: str
    international_guidelines: str


class HistoricalFlag(BaseModel):
    date: str
    status: str
    measured_value: float
    unit: str


class AnomalyResponse(BaseModel):
    analyte_id: str
    status: str
    location: str
    measured_value: float
    unit: str
    baseline: float
    deviation_percentage: float
    threshold_percentage: float
    reason: str
    historical_flags: List[HistoricalFlag]
    caveat: str


class ChatRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    analyte_id: str = Field(
        min_length=2,
        max_length=30,
        pattern=r"^[A-Za-z0-9_-]+$",
        description="Analyte identifier, for example MDMA."
    )

    question: str = Field(
        min_length=3,
        max_length=1000,
        description="Question about the selected analyte or anomaly."
    )


class ChatResponse(BaseModel):
    analyte_id: str
    question: str
    answer: str
    suggested_questions: List[str]


# ============================================================
# 4. BUSINESS LOGIC
# ============================================================

def get_analyte_data(analyte_id: str) -> dict:
    """Retrieve analyte information from local JSON data."""

    analyte = ANALYTE_DATA.get(analyte_id.upper())

    if analyte is None:
        raise HTTPException(
            status_code=404,
            detail=f"Analyte '{analyte_id}' was not found."
        )

    return analyte


def get_anomaly_data(analyte_id: str) -> dict:
    """Retrieve anomaly information from local JSON data."""

    anomaly = ANOMALY_DATA.get(analyte_id.upper())

    if anomaly is None:
        raise HTTPException(
            status_code=404,
            detail=f"No anomaly record found for '{analyte_id}'."
        )

    return anomaly


def generate_chat_response(
    analyte_id: str,
    question: str
) -> dict:
    """
    Generate a deterministic response using local business rules.

    No AI model, external API, or paid service is used.
    """

    analyte = get_analyte_data(analyte_id)
    anomaly = get_anomaly_data(analyte_id)

    normalized_question = question.lower()

    if any(
        word in normalized_question
        for word in ["why", "flag", "anomaly", "detected"]
    ):
        answer = (
            f"{analyte['name']} was flagged because the measured "
            f"value was {anomaly['measured_value']} "
            f"{anomaly['unit']}, compared with a baseline of "
            f"{anomaly['baseline']} {anomaly['unit']}. "
            f"This represents a deviation of "
            f"{anomaly['deviation_percentage']:.2f}%, "
            f"which exceeds the illustrative threshold of "
            f"{anomaly['threshold_percentage']}%. "
            "The result requires further investigation and "
            "laboratory verification."
        )

    elif any(
        word in normalized_question
        for word in ["baseline", "threshold", "deviation", "value"]
    ):
        answer = (
            f"The illustrative baseline is "
            f"{anomaly['baseline']} {anomaly['unit']}. "
            f"The measured value is "
            f"{anomaly['measured_value']} {anomaly['unit']}. "
            f"The deviation is "
            f"{anomaly['deviation_percentage']:.2f}%, "
            f"against a configured threshold of "
            f"{anomaly['threshold_percentage']}%."
        )

    elif any(
        word in normalized_question
        for word in ["environment", "environmental", "wastewater"]
    ):
        answer = analyte["environmental_relevance"]

    elif any(
        word in normalized_question
        for word in ["health", "public health", "population"]
    ):
        answer = analyte["public_health_relevance"]

    elif any(
        word in normalized_question
        for word in ["security", "threat", "risk"]
    ):
        answer = analyte["security_relevance"]

    elif any(
        word in normalized_question
        for word in ["guideline", "uae", "regulation", "international"]
    ):
        answer = (
            f"UAE reference: {analyte['uae_guidelines']} "
            f"International reference: "
            f"{analyte['international_guidelines']}"
        )

    elif any(
        word in normalized_question
        for word in ["history", "historical", "previous", "trend"]
    ):
        history = anomaly["historical_flags"]

        history_text = "; ".join(
            f"{item['date']}: {item['measured_value']} "
            f"{item['unit']} ({item['status']})"
            for item in history
        )

        answer = (
            f"The available illustrative historical records are: "
            f"{history_text}."
        )

    else:
        answer = (
            f"You are viewing the {analyte['name']} monitoring "
            f"record. Its current anomaly status is "
            f"{anomaly['status']}. The measured value is "
            f"{anomaly['measured_value']} {anomaly['unit']}, "
            f"with a deviation of "
            f"{anomaly['deviation_percentage']:.2f}% "
            "from its illustrative baseline. "
            "Please ask about the anomaly, baseline, historical "
            "measurements, environmental relevance, public health, "
            "or security implications."
        )

    suggested_questions = [
        "Why was this flagged?",
        "What is the baseline and threshold?",
        "What are the historical measurements?",
        "What are the environmental implications?",
        "What are the public health implications?",
    ]

    return {
        "analyte_id": analyte_id.upper(),
        "question": question,
        "answer": answer,
        "suggested_questions": suggested_questions,
    }


# ============================================================
# 5. FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title=APP_NAME,
    description="Anomaly Investigation Agent API",
    version=APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


# ============================================================
# 6. CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


# ============================================================
# 7. GLOBAL ERROR HANDLING
# ============================================================

@app.exception_handler(HTTPException)
async def http_exception_handler(
    request: Request,
    exc: HTTPException
):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )


@app.exception_handler(Exception)
async def general_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception("Unexpected server error")

    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected internal server error occurred."
        }
    )


# ============================================================
# 8. INFRASTRUCTURE HEALTH ENDPOINT
# ============================================================

@app.get("/health", tags=["Infrastructure"])
async def health_check():
    return {
        "status": "healthy",
        "service": APP_NAME,
        "version": APP_VERSION
    }


# ============================================================
# 9. BUSINESS ENDPOINT 1 - ANALYTE DETAILS
# ============================================================

@app.get(
    "/api/analytes/{analyte_id}",
    response_model=AnalyteResponse,
    tags=["Analytes"]
)
async def read_analyte(
    analyte_id: str = Path(
        min_length=2,
        max_length=30,
        pattern=r"^[A-Za-z0-9_-]+$"
    )
):
    return get_analyte_data(analyte_id)


# ============================================================
# 10. BUSINESS ENDPOINT 2 - ANOMALY DETAILS
# ============================================================

@app.get(
    "/api/anomalies/{analyte_id}",
    response_model=AnomalyResponse,
    tags=["Anomalies"]
)
async def read_anomaly(
    analyte_id: str = Path(
        min_length=2,
        max_length=30,
        pattern=r"^[A-Za-z0-9_-]+$"
    )
):
    return get_anomaly_data(analyte_id)


# ============================================================
# 11. BUSINESS ENDPOINT 3 - CHAT
# ============================================================

@app.post(
    "/api/chat",
    response_model=ChatResponse,
    tags=["Chat"]
)
async def chat(request: ChatRequest):
    # Validate that the analyte exists before generating an answer.
    return generate_chat_response(
        analyte_id=request.analyte_id,
        question=request.question
    )


# ============================================================
# 12. APPLICATION ENTRY POINT
# ============================================================

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
