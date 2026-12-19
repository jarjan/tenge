import { describe, expect, it } from "vitest";
import { formatRate, formatShare, formatTenge, formatUsdEur } from "./format";

describe("formatting", () => {
  it("follows the language", () => {
    expect(formatTenge(350000, "en")).toBe("350,000 ₸");
    expect(formatTenge(350000, "ru")).toMatch(/^350\s000 ₸$/);
    expect(formatShare(70.7, "kk")).toBe("70,7");
    expect(formatShare(70.7, "en")).toBe("70.7");
  });

  it("shows rates as percentages", () => {
    expect(formatRate(0.05)).toBe("5%");
    expect(formatRate(0.035)).toBe("3.5%");
  });

  it("converts tenge to dollars and euros", () => {
    expect(formatUsdEur(500000, { usd: 500, eur: 400, isLive: true })).toBe("$1,000 · €1,250");
  });
});
