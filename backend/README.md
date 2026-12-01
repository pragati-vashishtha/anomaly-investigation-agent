# Agents Screen Backend

Standalone Python FastAPI backend for the Agents Screen React application.

## Technology

- Python 3.12
- FastAPI
- Pydantic v2
- Uvicorn
- Local JSON dummy data
- Docker

No database, external AI models, paid APIs, or API keys required.

## Project Structure

backend/
├── main.py
├── requirements.txt
├── Dockerfile
└── README.md

## 1. Requirements

Install Python 3.12 or later within the Python 3.12 series.

Verify:

```bash
python --version
```

## 2. Create Virtual Environment

Windows:

```bash
python -m venv venv
venv\Scripts\activate
```

Linux / macOS:

```bash
python3.12 -m venv venv
source venv/bin/activate
```

## 3. Install Dependencies

```bash
pip install -r requirements.txt
```

## 4. Configure CORS

Default allowed React development origins:

- http://localhost:3000
- http://localhost:5173

To configure custom origins:

Windows CMD:

```cmd
set CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

PowerShell:

```powershell
$env:CORS_ORIGINS="http://localhost:5173,http://localhost:3000"
```

Linux / macOS:

```bash
export CORS_ORIGINS="http://localhost:5173,http://localhost:3000"
```

## 5. Start Backend

From inside the backend directory:

```bash
uvicorn main:app --reload --port 8000
```

Backend URL:

http://localhost:8000

Health check:

http://localhost:8000/health

## 6. API Endpoints

### GET /api/analytes/{analyte_id}

Example:

```http
GET http://localhost:8000/api/analytes/MDMA
```

Returns analyte information, environmental relevance,
public health relevance, security relevance, and guidelines.

### GET /api/anomalies/{analyte_id}

Example:

```http
GET http://localhost:8000/api/anomalies/MDMA
```

Returns anomaly status, measured value, baseline,
deviation, threshold, historical flags, and caveat.

### POST /api/chat

Example:

```http
POST http://localhost:8000/api/chat
Content-Type: application/json
```

Request:

```json
{
  "analyte_id": "MDMA",
  "question": "Why was this flagged?"
}
```

Returns:

- analyte_id
- question
- answer
- suggested_questions

### GET /health

Example:

```http
GET http://localhost:8000/health
```

Returns infrastructure health information.

## 7. Docker Execution

Build image:

```bash
docker build -t agents-screen-backend .
```

Run container:

```bash
docker run -d -p 8000:8000 \
  --name agents-screen-api \
  agents-screen-backend
```

For Windows CMD, use a single line:

```cmd
docker run -d -p 8000:8000 --name agents-screen-api agents-screen-backend
```

Custom CORS configuration:

```bash
docker run -d -p 8000:8000 \
  -e CORS_ORIGINS=http://localhost:5173 \
  --name agents-screen-api \
  agents-screen-backend
```

## 8. Error Handling

| HTTP Status | Meaning                          |
| ----------- | -------------------------------- |
| 200         | Successful request               |
| 404         | Analyte or anomaly not found     |
| 422         | Request validation failed        |
| 500         | Unexpected internal server error |

## 9. Important Notes

- All MDMA readings and thresholds are illustrative.
- No real laboratory or surveillance data is included.
- Chat responses are deterministic and rule-based.
- No external AI service is called.
- No persistent database is required.
- The backend is intended for development and demonstration,
  not operational public-health or security decisions.

## 10. React Integration

Configure the React application to use:

```javascript
const API_BASE_URL = "http://localhost:8000";
```

Example requests:

```javascript
// Fetch analyte details
const analyte = await fetch(`${API_BASE_URL}/api/analytes/MDMA`);

// Fetch anomaly details
const anomaly = await fetch(`${API_BASE_URL}/api/anomalies/MDMA`);

// Send chat question
const chat = await fetch(`${API_BASE_URL}/api/chat`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    analyte_id: "MDMA",
    question: "Why was this flagged?",
  }),
});
```
## FastAPI Backend

**Start the backend:**

```powershell
cd F:\anomaly-investigation-agent\backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --port 8000
```

**Swagger:** http://127.0.0.1:8000/docs

## Postman API Testing

[Open Postman Request](https://maintenance-cosmonaut-53819477-s-team.postman.co/workspace/f062d470-edc4-4718-82e1-51ff48d8e84f/http-request/30149272-c2004f03-4c41-4f48-8909-dbf8453f6081)

**POST – Chat API**

`http://127.0.0.1:8000/api/chat`

Body → raw → JSON:

```json
{
  "analyte_id": "mdma",
  "question": "Why was this anomaly flagged?"
}
```

**GET – APIs**

- Health: `http://localhost:8000/health`
- Analyte: `http://localhost:8000/api/analytes/MDMA`
- Anomalies: `http://localhost:8000/api/anomalies/MDMA`