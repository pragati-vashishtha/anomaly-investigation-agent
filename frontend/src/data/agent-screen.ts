import type { Analyte, Anomaly, GuidelineReference } from "@/types/agent-screen";

export const demoAnalyte: Analyte = {
  id: "mdma",
  name: "MDMA",
  description: "Synthetic psychoactive substance (illustrative description).",
  relevance: [
    {
      category: "environmental",
      title: "Environmental relevance",
      summary:
        "Illustrative wastewater signals can help teams study community-level trends alongside sampling and flow context.",
    },
    {
      category: "public-health",
      title: "Public health relevance",
      summary:
        "An aggregated trend may complement broader public-health monitoring; it cannot identify individuals or diagnose risk.",
    },
    {
      category: "security",
      title: "Security relevance",
      summary:
        "A notable change can prompt a routine review of collection timing, laboratory records, and related monitoring points.",
    },
  ],
};

export const demoAnomaly: Anomaly = {
  analyteId: "mdma",
  measuredValue: 14.2,
  baseline: 4.5,
  deviationPercent: 215.6,
  thresholdPercent: 100,
  location: "Al Ain Wastewater Treatment Plant – Zone 4",
  historicalFlags: 3,
  explanation:
    "The illustrative reading is more than three times the baseline. Its +215.6% deviation exceeds the configured +100% review threshold, so the record is flagged for human review.",
  caveat:
    "This is simulated, aggregated demonstration data. It is not a live measurement, cannot identify individuals, and should not be used for clinical, enforcement, or regulatory decisions.",
};

export const demoGuidelines: GuidelineReference[] = [
  {
    region: "UAE",
    title: "Illustrative UAE review reference",
    summary:
      "Use this placeholder to compare an observation with locally approved monitoring procedures and validated laboratory methods.",
    note: "Demonstration text only · no official source or limit is represented",
  },
  {
    region: "International",
    title: "Illustrative international review reference",
    summary:
      "Compare methods, sampling windows, and interpretation notes before drawing conclusions across monitoring programs.",
    note: "Demonstration text only · no official source or limit is represented",
  },
];

export const suggestedQuestions = [
  "Why was this flagged?",
  "What's the health risk?",
  "Compare to last month.",
] as const;
