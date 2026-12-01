export type RelevanceCategory = "environmental" | "public-health" | "security";

export interface RelevanceItem {
  category: RelevanceCategory;
  title: string;
  summary: string;
}

export interface Analyte {
  id: string;
  name: string;
  description: string;
  relevance: RelevanceItem[];
}

export interface Anomaly {
  analyteId: string;
  measuredValue: number;
  unit: string;
  baseline: number;
  deviationPercent: number;
  thresholdPercent: number;
  location: string;
  historicalFlags: number;
  explanation: string;
  caveat: string;
}

export type GuidelineRegion = "UAE" | "International";

export interface GuidelineReference {
  region: GuidelineRegion;
  title: string;
  summary: string;
  note: string;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export interface ChatRequest {
  analyteId: string;
  message: string;
}

export interface ChatResponse {
  reply: string;
  suggestedQuestions?: string[];
}
