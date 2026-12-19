import { describe, expect, it } from "vitest";
import { MAX_AMOUNT } from "./calculator";
import { DEFAULT_AMOUNT, ogImageUrl, parseCalcParams } from "./params";

describe("parseCalcParams", () => {
  const parse = (query: string) => parseCalcParams(new URLSearchParams(query), 2026);

  it("falls back to defaults", () => {
    expect(parse("")).toEqual({
      mode: "net",
      amount: DEFAULT_AMOUNT,
      locale: "kk",
      useDeduction: true,
      useOpvr: true,
      taxYear: 2026,
    });
  });

  it("parses and clamps values", () => {
    const p = parse("mode=gross&amount=10&lang=ru&deduction=false");
    expect(p).toMatchObject({ mode: "gross", amount: 85000, locale: "ru", useDeduction: false });
    expect(parse("salary=500000").amount).toBe(500000);
    expect(parse("amount=1e400").amount).toBe(DEFAULT_AMOUNT);
    expect(parse("amount=99999999999999").amount).toBe(MAX_AMOUNT);
    expect(parse("lang=de").locale).toBe("kk");
    expect(parse("deduction=0").useDeduction).toBe(false);
    expect(parse("opvr=false").useOpvr).toBe(false);
    expect(parse("mode=net&amount=74800").amount).toBe(74800);
  });
});

describe("ogImageUrl", () => {
  it("carries every parameter that affects the numbers", () => {
    const url = new URL(
      ogImageUrl("https://tenge.work", parseCalcParams(new URLSearchParams("amount=500000&deduction=false&lang=en"), 2026)),
    );
    expect(url.pathname).toBe("/api/og.png");
    expect(url.searchParams.get("amount")).toBe("500000");
    expect(url.searchParams.get("deduction")).toBe("false");
    expect(url.searchParams.get("lang")).toBe("en");
    expect(url.searchParams.get("v")).toBe("2026");
  });
});
