import { en } from "./locales/en";
import { taxFigures } from "./locales/figures";
import { kk } from "./locales/kk";
import { ru } from "./locales/ru";
import { currentRules, type TaxRules } from "./tax-rules";

const COPY = { kk, ru, en };

export type Locale = "kk" | "ru" | "en";
export type LocaleContent = ReturnType<typeof kk>;

export const LOCALES: readonly Locale[] = ["kk", "ru", "en"];
export const DEFAULT_LOCALE: Locale = "kk";

const STORAGE_KEY = "tenge_locale";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** All copy in one language, with figures from the given tax rules */
export function getTranslations(locale: Locale, rules: TaxRules = currentRules()): LocaleContent {
  return COPY[locale](taxFigures(rules, locale));
}

export function getSavedLocale(): Locale | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    return null; // Storage unavailable (private mode, blocked cookies)
  }
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Storage unavailable
  }
}
