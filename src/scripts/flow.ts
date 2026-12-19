import type { SalaryBreakdown } from "./calculator";

/** Who ends up with a slice of the employer's spend */
export type FlowKind = "total" | "yours" | "pension" | "state";

/** Breakdown fields that hold a tenge amount */
export type AmountKey = Exclude<keyof SalaryBreakdown, "ipnHighRateApplied">;

export interface FlowBar {
  key: AmountKey;
  kind: FlowKind;
  /** Bar start and length, as % of the full employer cost */
  left: number;
  width: number;
}

/**
 * Waterfall from what the employer spends down to take-home pay. Each
 * deduction is drawn where it is cut from the running total.
 */
export function flowBars(b: SalaryBreakdown): FlowBar[] {
  const percent = (value: number) =>
    b.totalEmployerCost > 0 ? Math.max(0, (value / b.totalEmployerCost) * 100) : 0;

  let remaining = 0;
  const total = (key: AmountKey, kind: FlowKind): FlowBar => {
    remaining = b[key];
    return { key, kind, left: 0, width: percent(b[key]) };
  };
  const deduction = (key: AmountKey, kind: FlowKind): FlowBar => {
    remaining -= b[key];
    return { key, kind, left: percent(remaining), width: percent(b[key]) };
  };

  return [
    total("totalEmployerCost", "total"),
    deduction("sn", "state"),
    deduction("so", "state"),
    deduction("oosms", "state"),
    deduction("opvr", "pension"),
    total("grossSalary", "total"),
    deduction("opv", "pension"),
    deduction("vosms", "state"),
    deduction("ipn", "state"),
    total("netSalary", "yours"),
  ];
}

/** Take-home and pension share of every 100 ₸ the employer spends */
export function flowShares(b: SalaryBreakdown): { net: number; pension: number } {
  if (b.totalEmployerCost <= 0) return { net: 0, pension: 0 };
  return {
    net: (b.netSalary / b.totalEmployerCost) * 100,
    pension: ((b.opv + b.opvr) / b.totalEmployerCost) * 100,
  };
}

/**
 * Splits a fixed-width bar between values. Zero values take no space, tiny ones
 * stay visible, and the segments with their gaps always fill the width exactly.
 */
export function barSegments(
  values: number[],
  totalWidth: number,
  gap = 4,
  minWidth = 6,
): { x: number; width: number }[] {
  const visible = values.filter((v) => v > 0);
  const total = visible.reduce((sum, v) => sum + v, 0);
  const space = totalWidth - gap * (visible.length - 1) - minWidth * visible.length;

  let x = 0;
  return values.map((value) => {
    if (value <= 0) return { x, width: 0 };
    const segment = { x, width: minWidth + (value / total) * space };
    x += segment.width + gap;
    return segment;
  });
}
