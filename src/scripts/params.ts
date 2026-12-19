import {
  calculateFromGross,
  calculateFromNet,
  clampAmount,
  minAmount,
  type CalcMode,
  type CalculationOptions,
  type SalaryBreakdown,
} from "./calculator";
import { DEFAULT_LOCALE, getTranslations, isLocale, type Locale, type LocaleContent } from "./i18n";
import { currentRules, rulesForYear } from "./tax-rules";

export const DEFAULT_AMOUNT = 350000;

/** Everything that determines what the calculator shows */
export interface CalcParams {
  mode: CalcMode;
  amount: number;
  locale: Locale;
  useDeduction: boolean;
  /** Whether the employer pays ОПВР (employee born in 1975 or later) */
  useOpvr: boolean;
  taxYear: number;
}

type OptionParams = Pick<CalcParams, "useDeduction" | "useOpvr" | "taxYear">;

const calculationOptions = (p: OptionParams): CalculationOptions => ({
  useStandardDeduction: p.useDeduction,
  includeOpvr: p.useOpvr,
  rules: rulesForYear(p.taxYear),
});

export function calculate(p: CalcParams): SalaryBreakdown {
  const calculateFrom = p.mode === "net" ? calculateFromNet : calculateFromGross;
  return calculateFrom(p.amount, calculationOptions(p));
}

/** Lowest amount the user may enter with these settings */
export function lowestAmount(p: OptionParams & Pick<CalcParams, "mode">): number {
  return minAmount(p.mode, calculationOptions(p));
}

export function copyFor(p: CalcParams): LocaleContent {
  return getTranslations(p.locale, rulesForYear(p.taxYear));
}

/**
 * Parses calculator state from URL search params. Shared by the client app,
 * the server-rendered page and the share image so they always agree.
 */
export function parseCalcParams(
  search: URLSearchParams,
  taxYear: number = currentRules().taxYear,
): CalcParams {
  const isEnabled = (name: string) => !["false", "0"].includes(search.get(name) ?? "");

  const lang = search.get("lang");
  const params: CalcParams = {
    mode: search.get("mode") === "gross" ? "gross" : "net",
    amount: DEFAULT_AMOUNT,
    locale: isLocale(lang) ? lang : DEFAULT_LOCALE,
    useDeduction: isEnabled("deduction"),
    useOpvr: isEnabled("opvr"),
    taxYear,
  };

  const amount = Number(search.get("amount") ?? search.get("salary"));
  if (Number.isFinite(amount) && amount > 0) {
    params.amount = clampAmount(amount, lowestAmount(params));
  }
  return params;
}

/** Canonical page URL for a language; the default one has no query string */
export function localeUrl(site: string | URL, locale: Locale): string {
  const url = new URL("/", site);
  if (locale !== DEFAULT_LOCALE) url.searchParams.set("lang", locale);
  return url.toString();
}

/**
 * Share image URL for the given state. The tax year is included so CDN-cached
 * images are invalidated when the rules change.
 */
export function ogImageUrl(site: string | URL, p: CalcParams): string {
  const url = new URL("/api/og.png", site);
  url.searchParams.set("amount", String(p.amount));
  url.searchParams.set("mode", p.mode);
  url.searchParams.set("lang", p.locale);
  if (!p.useDeduction) url.searchParams.set("deduction", "false");
  url.searchParams.set("v", String(p.taxYear));
  return url.toString();
}
