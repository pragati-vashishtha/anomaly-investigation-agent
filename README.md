# Anomaly Investigation Agent

A demonstration platform for reviewing analyte information, investigating illustrative anomaly records, and exploring contextual explanations through a web-based interface.

The application combines a React and TypeScript frontend with a Python FastAPI backend to demonstrate structured anomaly review workflows and API integration.

## Features

- **Analyte Information:** View analyte descriptions and environmental, public-health, and security context.
- **Anomaly Monitoring:** Review flagged measurements, baseline values, deviation percentages, and illustrative thresholds.
- **Historical Review:** Explore historical readings and anomaly status.
- **Investigation Assistance:** Submit questions through a structured chat interface and receive deterministic, rule-based responses.
- **API Integration:** Connect the frontend to backend endpoints for analyte, anomaly, and chat information.
- **Structured Interface:** Present findings, contextual information, and investigation details in an organised workflow.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- TanStack Router
- TanStack Query

**Backend**
- Python 3.12+
- FastAPI
- Pydantic
- Uvicorn

## Architecture

```text
React + TypeScript Frontend
          |
          | HTTP / REST APIs
          |
     FastAPI Backend
          |
   Illustrative JSON Data
          |
 Analyte / Anomaly / Chat
```

## Project Structure

```text
anomaly-investigation-agent/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── README.md
│
└── README.md
```

## Getting Started

### 1. Start the Backend

```bash
cd backend
python -m venv venv
```

Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies and run:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend documentation:

- API health: http://127.0.0.1:8000/health
- Swagger documentation: http://127.0.0.1:8000/docs

### 2. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the application:

```bash
npm run dev
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health |
| GET | `/api/analytes/{analyte_id}` | Analyte information |
| GET | `/api/anomalies/{analyte_id}` | Anomaly information |
| POST | `/api/chat` | Investigation questions |

## Important Limitations

- The current measurements and thresholds are illustrative dummy data.
- Chat responses are deterministic and rule-based.
- No external AI model or LLM is currently called.
- No persistent database is required.
- An anomaly flag does not establish a confirmed threat, incident, or public-health finding.

This project is intended for technical demonstration and development, not operational public-health or security decisions.

## Project Focus

Demonstrates frontend engineering, API integration, structured data presentation, anomaly-review workflows, and full-stack application architecture.
