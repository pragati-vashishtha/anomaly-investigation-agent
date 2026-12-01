
# Anomaly Investigation Agent – Frontend

React and TypeScript frontend for the Anomaly Investigation Agent application.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- TanStack Router
- FastAPI backend integration

## Project Structure

```text
frontend/
├── public/
├── src/
├── package.json
├── package-lock.json
├── vite.config.ts
└── tsconfig.json
```

## Prerequisites

- Node.js
- npm

## Configuration

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Installation

```bash
npm install
```

## Run Development Server

```bash
npm run dev
```

## Backend Integration

The frontend communicates with the Python FastAPI backend through these endpoints:

- `GET /api/analytes/{analyte_id}`
- `GET /api/anomalies/{analyte_id}`
- `POST /api/chat`

Configure the backend URL through `VITE_API_URL`.

## Notes

This application currently uses illustrative demonstration data and rule-based chat responses. It does not provide live monitoring or production AI analysis.
