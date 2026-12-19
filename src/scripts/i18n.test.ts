import { describe, expect, it } from "vitest";
import { LOCALES, getTranslations } from "./i18n";
import { TAX_RULES_2026, TAX_RULES_2027 } from "./tax-rules";

function flatten(obj: object, prefix = ""): Record<string, unknown> {
  return Object.entries(obj).reduce<Record<string, unknown>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") Object.assign(acc, flatten(value, path));
    else acc[path] = value;
    return acc;
  }, {});
}

describe("translations", () => {
  const flat = Object.fromEntries(LOCALES.map((l) => [l, flatten(getTranslations(l, TAX_RULES_2026))]));

  it("define the same keys in every locale", () => {
    const keys = Object.keys(flat.kk).sort();
    for (const locale of LOCALES) {
      expect(Object.keys(flat[locale]).sort()).toEqual(keys);
    }
  });

  it("contain no empty or broken interpolations", () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(flat[locale])) {
        expect(typeof value, `${locale}.${key}`).toBe("string");
        expect(value, `${locale}.${key}`).not.toMatch(/undefined|NaN|\[object/);
        expect((value as string).trim(), `${locale}.${key}`).not.toBe("");
      }
    }
  });

  it("reflect the rules of the given year", () => {
    const ru2026 = getTranslations("ru", TAX_RULES_2026).calculator;
    expect(ru2026.deductionLabel).toContain("30 МРП");
    expect(ru2026.deductionHint).toMatch(/129\s750/);
    expect(getTranslations("en", TAX_RULES_2026).calculator.so).toBe("SO (5%)");
    expect(getTranslations("kk", TAX_RULES_2026).calculator.opvr).toContain("3.5%");

    const ru2027 = getTranslations("ru", TAX_RULES_2027);
    expect(ru2027.meta.description).toContain("2027");
    expect(ru2027.calculator.mzpPresetLabel).toContain("110");
    expect(ru2027.calculator.opvr).toContain("4.5%");
  });
});
