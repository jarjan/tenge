import { describe, expect, it } from "vitest";
import { currentRules, rulesForYear } from "./tax-rules";

describe("currentRules", () => {
  it("switches at midnight on 1 January in Kazakhstan (UTC+5)", () => {
    expect(currentRules(new Date("2026-12-31T18:59:59Z")).taxYear).toBe(2026);
    expect(currentRules(new Date("2026-12-31T19:00:00Z")).taxYear).toBe(2027);
  });
});

describe("rulesForYear", () => {
  it("uses the nearest known rules for other years", () => {
    expect(rulesForYear(2020).taxYear).toBe(2026);
    expect(rulesForYear(2035).taxYear).toBe(2027);
  });
});
