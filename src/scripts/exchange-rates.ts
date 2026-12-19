export interface ExchangeRates {
  usd: number; // KZT per 1 USD
  eur: number; // KZT per 1 EUR
  isLive: boolean;
}

// Offline fallback, approximate market rates as of December 2026
export const DEFAULT_RATES: ExchangeRates = {
  usd: 463,
  eur: 496,
  isLive: false,
};

const STORAGE_KEY = "tenge_rates";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

/**
 * Requests current KZT rates. Returns null when the service is slow or unavailable.
 */
async function requestRates(timeoutMs: number): Promise<ExchangeRates | null> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;

    const rates = (await res.json())?.rates;
    if (!rates?.KZT) return null;

    const round = (n: number) => Math.round(n * 100) / 100;
    return {
      usd: round(rates.KZT),
      eur: rates.EUR ? round(rates.KZT / rates.EUR) : DEFAULT_RATES.eur,
      isLive: true,
    };
  } catch {
    return null;
  }
}

interface CachedRates {
  rates: ExchangeRates;
  timestamp: number;
}

const isFresh = (cached: CachedRates): boolean => Date.now() - cached.timestamp < CACHE_TTL_MS;

let serverCache: CachedRates | null = null;

/** Current rates for server-rendered output, kept in memory between requests */
export async function fetchServerRates(): Promise<ExchangeRates> {
  if (serverCache && isFresh(serverCache)) return serverCache.rates;

  const rates = await requestRates(2000);
  if (rates) serverCache = { rates, timestamp: Date.now() };
  return serverCache?.rates ?? DEFAULT_RATES;
}

function readBrowserCache(): CachedRates | null {
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return cached?.rates?.usd && cached.rates.eur ? cached : null;
  } catch {
    return null; // Storage unavailable or corrupt
  }
}

function writeBrowserCache(cached: CachedRates): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cached));
  } catch {
    // Storage unavailable
  }
}

/** Current rates in the browser, cached in localStorage */
export async function fetchBrowserRates(): Promise<ExchangeRates> {
  const cached = readBrowserCache();
  if (cached && isFresh(cached)) return cached.rates;

  const rates = await requestRates(4000);
  if (rates) {
    writeBrowserCache({ rates, timestamp: Date.now() });
    return rates;
  }

  // An expired cache is still closer than the built-in defaults
  return cached ? { ...cached.rates, isLive: false } : DEFAULT_RATES;
}
