import { createFileRoute } from "@tanstack/react-router";

import { AgentScreen } from "@/components/agent-screen";
import { getAnalyte, getAnomaly } from "@/services/agent-api";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [analyte, anomaly] = await Promise.all([getAnalyte("mdma"), getAnomaly("mdma")]);
    return { analyte, anomaly };
  },
  head: () => ({
    meta: [
      { title: "Agents Screen – Vision for Platform | MDMA Review" },
      {
        name: "description",
        content:
          "Review an illustrative MDMA environmental anomaly, simulated guideline references, and aggregated-data caveats.",
      },
      { property: "og:title", content: "Agents Screen – Vision for Platform | MDMA Review" },
      {
        property: "og:description",
        content:
          "A simulated MDMA anomaly review with local context, threshold explanation, and illustrative guideline references.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { analyte, anomaly } = Route.useLoaderData();
  return <AgentScreen analyte={analyte} anomaly={anomaly} />;
}
