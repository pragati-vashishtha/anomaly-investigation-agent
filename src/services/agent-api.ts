import { demoAnalyte, demoAnomaly } from "@/data/agent-screen";
import type { Analyte, Anomaly, ChatRequest, ChatResponse } from "@/types/agent-screen";

function apiBaseUrl(): string {
  return import.meta.env["VITE_API_URL"]?.replace(/\/$/, "") ?? "";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl()}${path}`, init);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

export function getAnalyte(analyteId: string): Promise<Analyte> {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) return Promise.resolve(demoAnalyte);
  return request<Analyte>(`/api/analytes/${encodeURIComponent(analyteId)}`);
}

export function getAnomaly(analyteId: string): Promise<Anomaly> {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) return Promise.resolve(demoAnomaly);
  return request<Anomaly>(`/api/anomalies/${encodeURIComponent(analyteId)}`);
}

export function exceedsReviewThreshold(anomaly: Anomaly): boolean {
  return anomaly.deviationPercent > anomaly.thresholdPercent;
}

export function getRuleBasedChatReply(message: string): ChatResponse {
  const normalized = message.toLowerCase();

  if (normalized.includes("health") || normalized.includes("risk")) {
    return {
      reply:
        "This aggregated demo reading cannot determine an individual health risk. It is simulated, not clinical evidence; consult qualified local public-health guidance for real assessments.",
    };
  }

  if (normalized.includes("month") || normalized.includes("compare")) {
    return {
      reply:
        "A month-by-month series is not included in this demo. The current simulated record shows 14.2 µg/L against a 4.5 µg/L baseline, with 3 historical flags.",
    };
  }

  if (normalized.includes("why") || normalized.includes("flag")) {
    return {
      reply:
        "The simulated reading is 14.2 µg/L versus a 4.5 µg/L baseline: a +215.6% deviation, above the +100% review threshold. It is an aggregated signal for human review, not a conclusion.",
    };
  }

  return {
    reply:
      "I can explain the simulated flag, summarize the health-context caveat, or clarify what data is available for comparison.",
  };
}

export function postChat(chatRequest: ChatRequest): Promise<ChatResponse> {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) return Promise.resolve(getRuleBasedChatReply(chatRequest.message));
  return request<ChatResponse>("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(chatRequest),
  });
}