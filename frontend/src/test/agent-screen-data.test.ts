import { describe, expect, it } from "vitest";

import { demoAnomaly } from "@/data/agent-screen";
import { exceedsReviewThreshold } from "@/services/agent-api";

describe("simulated MDMA anomaly record", () => {
  it("uses the requested measured value of 14.2 µg/L", () => {
    expect(demoAnomaly.measuredValue).toBe(14.2);
  });

  it("uses the requested 4.5 µg/L baseline", () => {
    expect(demoAnomaly.baseline).toBe(4.5);
  });

  it("shows the requested +215.6% deviation", () => {
    expect(demoAnomaly.deviationPercent).toBe(215.6);
  });

  it("uses the requested 100% review threshold", () => {
    expect(demoAnomaly.thresholdPercent).toBe(100);
  });

  it("flags the deviation because it exceeds the threshold", () => {
    expect(exceedsReviewThreshold(demoAnomaly)).toBe(true);
  });

  it("identifies the requested Al Ain treatment plant location", () => {
    expect(demoAnomaly.location).toBe("Al Ain Wastewater Treatment Plant – Zone 4");
  });

  it("shows the requested three historical flags", () => {
    expect(demoAnomaly.historicalFlags).toBe(3);
  });

  it("calculates the stated deviation from the measured value and baseline", () => {
    const calculated =
      Math.round(
        ((demoAnomaly.measuredValue - demoAnomaly.baseline) / demoAnomaly.baseline) * 1000,
      ) / 10;
    expect(calculated).toBe(215.6);
  });
});
