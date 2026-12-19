import type { ExchangeRates } from "./exchange-rates";
import type { Locale } from "./i18n";

/** Kazakh uses the same number format as Russian, and browsers support the latter better */
const numberLocale = (locale: Locale): string => (locale === "en" ? "en-US" : "ru-RU");

/** 350000 → "350 000" */
export function formatNumber(value: number, locale: Locale): string {
  return Math.round(value).toLocaleString(numberLocale(locale));
}

/** 350000 → "350 000 ₸" */
export function formatTenge(value: number, locale: Locale): string {
  return `${formatNumber(value, locale)} ₸`;
}

/** 70.7 → "70,7" */
export function formatShare(value: number, locale: Locale): string {
  return value.toLocaleString(numberLocale(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

/** 0.035 → "3.5%" */
export function formatRate(rate: number): string {
  return `${Math.round(rate * 1000) / 10}%`;
}

/** Tenge amount as dollars and euros: "$755 · €706" */
export function formatUsdEur(tenge: number, rates: ExchangeRates, separator = " · "): string {
  return `$${formatNumber(tenge / rates.usd, "en")}${separator}€${formatNumber(tenge / rates.eur, "en")}`;
}
