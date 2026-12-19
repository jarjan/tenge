import { describe, expect, it } from "vitest";
import { calculateFromGross } from "./calculator";
import { flowBars } from "./flow";
import { TAX_RULES_2026 } from "./tax-rules";

describe("flowBars", () => {
  it("steps down from employer cost to take-home pay", () => {
    const b = calculateFromGross(300000, { rules: TAX_RULES_2026 });
    const bars = Object.fromEntries(flowBars(b).map((bar) => [bar.key, bar]));
    expect(bars.totalEmployerCost.width).toBe(100);
    expect(bars.opvr.left).toBeCloseTo(bars.grossSalary.width, 6);
    expect(bars.ipn.left).toBeCloseTo(bars.netSalary.width, 6);
  });
});
