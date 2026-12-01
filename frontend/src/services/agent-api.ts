import type {
  Analyte,
  Anomaly,
  ChatRequest,
  ChatResponse,
  RelevanceItem,
} from "@/types/agent-screen";

// ======================================================
// 1. API CONFIGURATION
// ======================================================

const API_BASE_URL = (import.meta.env["VITE_API_URL"] || "http://127.0.0.1:8000").replace(
  /\/$/,
  "",
);

// ======================================================
// 2. BACKEND RESPONSE TYPES
// ======================================================

interface BackendAnalyte {
  id: string;
  name: string;
  description: string;
  environmental_relevance: string;
  public_health_relevance: string;
  security_relevance: string;
  uae_guidelines: string;
  international_guidelines: string;
}

interface BackendAnomaly {
  analyte_id: string;
  status: string;
  location: string;
  measured_value: number;
  unit: string;
  baseline: number;
  deviation_percentage: number;
  threshold_percentage: number;
  reason: string;
  historical_flags: {
    date: string;
    status: string;
    measured_value: number;
    unit: string;
  }[];
  caveat: string;
}

interface BackendChatResponse {
  analyte_id: string;
  question: string;
  answer: string;
  suggested_questions: string[];
}

// ======================================================
// 3. COMMON API REQUEST HANDLER
// ======================================================

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(
      `Cannot connect to FastAPI backend at ${API_BASE_URL}. ` +
        "Check whether the backend is running.",
    );
  }

  if (!response.ok) {
    let errorMessage = `API request failed (${response.status})`;

    try {
      const error = await response.json();
      errorMessage = error.detail || errorMessage;
    } catch {
      // Keep the default error message.
    }

    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

// ======================================================
// 4. ANALYTE API
// ======================================================

export async function getAnalyte(analyteId: string): Promise<Analyte> {
  const data = await request<BackendAnalyte>(`/api/analytes/${encodeURIComponent(analyteId)}`);

  // Convert backend relevance fields into the existing
  // React relevance array structure.

  const relevance: RelevanceItem[] = [
    {
      category: "environmental",
      title: "Environmental Relevance",
      summary: data.environmental_relevance,
    },
    {
      category: "public-health",
      title: "Public Health Relevance",
      summary: data.public_health_relevance,
    },
    {
      category: "security",
      title: "Security Relevance",
      summary: data.security_relevance,
    },
  ];

  return {
    id: data.id,
    name: data.name,
    description: data.description,
    relevance,
  };
}

// ======================================================
// 5. ANOMALY API
// ======================================================

export async function getAnomaly(analyteId: string): Promise<Anomaly> {
  const data = await request<BackendAnomaly>(`/api/anomalies/${encodeURIComponent(analyteId)}`);

  // Convert snake_case backend properties into the
  // camelCase properties expected by React.

  return {
    analyteId: data.analyte_id,
    measuredValue: data.measured_value,
    unit: data.unit,
    baseline: data.baseline,
    deviationPercent: data.deviation_percentage,
    thresholdPercent: data.threshold_percentage,
    location: data.location,
    historicalFlags: data.historical_flags.length,
    explanation: data.reason,
    caveat: data.caveat,
  };
}

// ======================================================
// 6. ANOMALY THRESHOLD BUSINESS RULE
// ======================================================

export function exceedsReviewThreshold(anomaly: Anomaly): boolean {
  return anomaly.deviationPercent > anomaly.thresholdPercent;
}

// ======================================================
// 7. CHAT API
// ======================================================

export async function postChat(chatRequest: ChatRequest): Promise<ChatResponse> {
  // Convert existing React request format:
  // { analyteId, message }
  //
  // Into FastAPI request format:
  // { analyte_id, question }

  const backendRequest = {
    analyte_id: chatRequest.analyteId,
    question: chatRequest.message,
  };

  const response = await request<BackendChatResponse>("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(backendRequest),
  });

  // Convert FastAPI response:
  // { answer, suggested_questions }
  //
  // Into the existing React response format:
  // { reply }

  return {
    reply: response.answer,
    suggestedQuestions: response.suggested_questions,
  };
}
