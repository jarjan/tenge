import { describe, expect, it } from "vitest";
import { calculateFromGross } from "./calculator";
import { barSegments, flowBars } from "./flow";
import { TAX_RULES_2026 } from "./tax-rules";

describe("barSegments", () => {
  it.each([
    [[81.3, 10, 2, 6.7]],
    [[88, 10, 2, 0]],
    [[85, 0.04, 0.003, 14.9]],
  ])("fills the width exactly for %j", (values) => {
    const visible = barSegments(values, 950).filter((s) => s.width > 0);
    expect(visible).toHaveLength(values.filter((v) => v > 0).length);
    expect(visible[0].x).toBe(0);
    const last = visible[visible.length - 1];
    expect(last.x + last.width).toBeCloseTo(950, 6);
    for (const { width } of visible) expect(width).toBeGreaterThanOrEqual(6);
  });
});

describe("flowBars", () => {
  it("steps down from employer cost to take-home pay", () => {
    const b = calculateFromGross(300000, { rules: TAX_RULES_2026 });
    const bars = Object.fromEntries(flowBars(b).map((bar) => [bar.key, bar]));
    expect(bars.totalEmployerCost.width).toBe(100);
    expect(bars.opvr.left).toBeCloseTo(bars.grossSalary.width, 6);
    expect(bars.ipn.left).toBeCloseTo(bars.netSalary.width, 6);
  });
});
