import { MAX_AMOUNT, clampAmount, type SalaryBreakdown } from "./calculator";
import { writeClipboard } from "./clipboard";
import { DEFAULT_RATES, fetchBrowserRates } from "./exchange-rates";
import { flowBars, flowShares, type AmountKey } from "./flow";
import { formatNumber, formatShare, formatTenge, formatUsdEur } from "./format";
import { getSavedLocale, isLocale, saveLocale } from "./i18n";
import { calculate, copyFor, lowestAmount, parseCalcParams, type CalcParams } from "./params";
import { showToast } from "./toast";
import { initTooltips } from "./tooltip";

let state: CalcParams;
let rates = DEFAULT_RATES;

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelectorAll<T>(selector);

const salaryInput = () => byId<HTMLInputElement>("salary-input");
const copy = () => copyFor(state);
const money = (value: number) => formatTenge(value, state.locale);

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

/** Updates everything that depends on the state, except the text being typed */
function render(): void {
  const breakdown = calculate(state);
  renderControls();
  renderFigures(breakdown);
  renderFlow(breakdown);
  updateUrl();
}

function renderControls(): void {
  const { calculator } = copy();
  const min = lowestAmount(state);
  const isNet = state.mode === "net";

  byId("input-help-text").textContent = isNet ? calculator.netInputHelp : calculator.grossInputHelp;

  const warning = byId("min-salary-warning");
  const warningText = isNet ? calculator.minNetSalaryWarning : calculator.minSalaryWarning;
  warning.textContent = warningText.replace("{min}", money(min));
  warning.hidden = state.amount === 0 || state.amount >= min;

  for (const mode of ["net", "gross"] as const) {
    const button = byId(`mode-btn-${mode}`);
    button.classList.toggle("active", state.mode === mode);
    button.setAttribute("aria-checked", String(state.mode === mode));
  }

  byId("preset-min").dataset.value = String(min);
  all<HTMLButtonElement>(".preset-chip").forEach((chip) => {
    const value = Number(chip.dataset.value);
    chip.classList.toggle("active", value === state.amount);
    if (chip.id !== "preset-min") chip.textContent = formatNumber(value, state.locale);
  });

  byId<HTMLInputElement>("deduction-toggle").checked = state.useDeduction;
  byId<HTMLInputElement>("opvr-toggle").checked = state.useOpvr;

  all<HTMLButtonElement>(".lang-btn").forEach((button) => {
    const isActive = button.dataset.lang === state.locale;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

/** Fills every element marked with data-amount, see Calculator.astro */
function renderFigures(b: SalaryBreakdown): void {
  const formats: Record<string, (value: number) => string> = {
    month: money,
    year: (value) => money(value * 12),
    fx: (value) => `≈ ${formatUsdEur(value, rates)}`,
    fxYear: (value) => `≈ ${formatUsdEur(value * 12, rates)}`,
  };
  all("[data-amount]").forEach((el) => {
    el.textContent = formats[el.dataset.format!](b[el.dataset.amount as AmountKey]);
  });

  const liveTag = rates.isLive ? ` • ${copy().calculator.liveTag}` : "";
  byId("rates-disclaimer-text").textContent =
    `1$ ≈ ${money(rates.usd)} · 1€ ≈ ${money(rates.eur)}${liveTag}`;
}

function renderFlow(b: SalaryBreakdown): void {
  for (const bar of flowBars(b)) {
    const { style } = byId(`bar-${bar.key}`);
    style.left = `${bar.left}%`;
    style.width = `${bar.width}%`;
  }

  const shares = flowShares(b);
  byId("thesis-net").textContent = formatShare(shares.net, state.locale);
  byId("thesis-pension").textContent = formatShare(shares.pension, state.locale);
}

function renderSalaryInput(): void {
  salaryInput().value = state.amount > 0 ? formatNumber(state.amount, state.locale) : "";
}

function updateUrl(): void {
  const url = new URL(window.location.href);
  url.searchParams.set("mode", state.mode);
  url.searchParams.set("amount", String(state.amount));
  url.searchParams.set("lang", state.locale);

  const setFlag = (name: string, enabled: boolean) =>
    enabled ? url.searchParams.delete(name) : url.searchParams.set(name, "false");
  setFlag("deduction", state.useDeduction);
  setFlag("opvr", state.useOpvr);

  window.history.replaceState({}, "", url);
}

/** Replaces all static copy on the page, then everything derived from the state */
function applyTranslations(): void {
  const content = copy();
  const { meta, calculator } = content;
  // "calculator.netMode" → content.calculator.netMode
  const translate = (path: string): string =>
    path.split(".").reduce((node: any, key) => node[key], content);

  document.documentElement.lang = state.locale;
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);

  all("[data-i18n]").forEach((el) => {
    el.textContent = translate(el.dataset.i18n!);
  });
  all("[data-i18n-label]").forEach((el) => {
    const label = translate(el.dataset.i18nLabel!);
    el.setAttribute("aria-label", label);
    if (el.title) el.title = label;
  });

  // The sentence is split around its two figures, see Calculator.astro
  const [beforeNet, between, afterPension] = calculator.flowThesis.split(/\{net\}|\{pension\}/);
  byId("flow-thesis").replaceChildren(
    beforeNet,
    byId("thesis-net"),
    between,
    byId("thesis-pension"),
    afterPension,
  );

  renderSalaryInput();
  render();
}

// ---------------------------------------------------------------------------
// User actions
// ---------------------------------------------------------------------------

/** Applies a choice made outside the salary input, keeping the amount valid */
function changeState(changes: Partial<CalcParams>): void {
  const wasLowest = state.amount === lowestAmount(state);
  Object.assign(state, changes);

  const min = lowestAmount(state);
  const keepLowest = wasLowest && changes.amount === undefined;
  state.amount = keepLowest ? min : clampAmount(state.amount, min);

  renderSalaryInput();
  render();
}

function changeLocale(locale: string | undefined): void {
  if (!isLocale(locale)) return;
  state.locale = locale;
  saveLocale(locale);
  applyTranslations();
}

function toggleTheme(): void {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("tenge_theme", theme);
  } catch {
    // Storage unavailable
  }
}

/**
 * Formats the typed amount with thousands separators while keeping the caret
 * after the same digit the user was editing.
 */
function formatWhileTyping(input: HTMLInputElement): void {
  const caret = input.selectionStart ?? input.value.length;
  const digitsBeforeCaret = input.value.slice(0, caret).replace(/\D/g, "").length;
  renderSalaryInput();

  let position = 0;
  for (let digits = 0; digits < digitsBeforeCaret && position < input.value.length; position++) {
    if (/\d/.test(input.value[position])) digits++;
  }
  input.setSelectionRange(position, position);
}

/** Lets Backspace/Delete skip over thousands separators instead of being undone by reformatting */
function skipSeparator(e: KeyboardEvent): void {
  const { selectionStart: start, selectionEnd: end, value } = salaryInput();
  if (start === null || start !== end) return;
  if (e.key === "Backspace" && start > 0 && /\D/.test(value[start - 1])) {
    salaryInput().setSelectionRange(start - 1, start - 1);
  } else if (e.key === "Delete" && start < value.length && /\D/.test(value[start])) {
    salaryInput().setSelectionRange(start + 1, start + 1);
  }
}

async function copyWithToast(text: string, successMessage: string): Promise<void> {
  try {
    await writeClipboard(text);
    showToast(successMessage);
  } catch {
    showToast(copy().calculator.actions.copyFailed, "error");
  }
}

function summaryText(): string {
  const b = calculate(state);
  const c = copy().calculator;
  const withFx = (value: number) =>
    `${money(value)} (${formatUsdEur(value, rates, " / ")})`;

  return `tenge.work

${c.monthlyNet}: ${withFx(b.netSalary)}
${c.yearlyNet}: ${withFx(b.netSalary * 12)}
${c.monthlyGross}: ${money(b.grossSalary)}
${c.yearlyGross}: ${money(b.grossSalary * 12)}

${c.opv}: ${money(b.opv)} ${c.perMonthShort}
${c.vosms}: ${money(b.vosms)} ${c.perMonthShort}
${c.ipn}: ${money(b.ipn)} ${c.perMonthShort}
${c.totalEmployeeTaxes}: ${money(b.totalEmployeeDeductions)} ${c.perMonthShort} (${money(b.totalEmployeeDeductions * 12)} ${c.perYearShort})

${window.location.href}`;
}

// ---------------------------------------------------------------------------
// Start-up
// ---------------------------------------------------------------------------

function initSalaryInput(): void {
  const input = salaryInput();
  input.addEventListener("keydown", skipSeparator);
  input.addEventListener("input", () => {
    const typed = Number(input.value.replace(/\D/g, ""));
    state.amount = Math.min(MAX_AMOUNT, typed);
    formatWhileTyping(input);
    render();
  });
  input.addEventListener("blur", () => changeState({ amount: state.amount }));
}

export function initApp(): void {
  // Use the year the server rendered, not the visitor's clock
  const taxYear = Number(document.documentElement.dataset.taxYear);
  const search = new URLSearchParams(window.location.search);
  state = parseCalcParams(search, taxYear);
  if (!isLocale(search.get("lang"))) state.locale = getSavedLocale() ?? state.locale;
  applyTranslations();

  initSalaryInput();
  initTooltips(() => copy().calculator.tooltips);

  byId("mode-btn-net").addEventListener("click", () => changeState({ mode: "net" }));
  byId("mode-btn-gross").addEventListener("click", () => changeState({ mode: "gross" }));
  all<HTMLButtonElement>(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => changeState({ amount: Number(chip.dataset.value) }));
  });
  byId("deduction-toggle").addEventListener("change", (e) => {
    changeState({ useDeduction: (e.target as HTMLInputElement).checked });
  });
  byId("opvr-toggle").addEventListener("change", (e) => {
    changeState({ useOpvr: (e.target as HTMLInputElement).checked });
  });

  all<HTMLButtonElement>(".lang-btn").forEach((button) => {
    button.addEventListener("click", () => changeLocale(button.dataset.lang));
  });
  byId("theme-toggle-btn").addEventListener("click", toggleTheme);

  byId("btn-copy-summary").addEventListener("click", () => {
    copyWithToast(summaryText(), copy().calculator.actions.copied);
  });
  byId("btn-share-link").addEventListener("click", () => {
    copyWithToast(window.location.href, copy().calculator.actions.linkCopied);
  });

  fetchBrowserRates().then((liveRates) => {
    rates = liveRates;
    render();
  });
}
