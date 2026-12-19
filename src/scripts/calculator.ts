import { currentRules, ipnMonthlyThreshold, type TaxRules } from "./tax-rules";

/** What the entered amount is: take-home pay or the contract salary */
export type CalcMode = "net" | "gross";

export interface CalculationOptions {
  useStandardDeduction?: boolean; // Базовый вычет 30 МРП
  includeOpvr?: boolean; // ОПВР платится только за родившихся с 1975 года
  rules?: TaxRules;
}

export interface SalaryBreakdown {
  grossSalary: number; // Оклад / Лауазымдық жалақы
  netSalary: number; // На руки / Қолға алатын жалақы

  // Employee deductions (Жұмыскердің ұсталымдары)
  opv: number; // ОПВ / МЗЖ
  vosms: number; // ВОСМС / МӘМСЖ
  ipn: number; // ИПН / ЖКН
  totalEmployeeDeductions: number; // Барлық ұсталымдар

  // Income tax basis
  taxBase: number;
  standardDeduction: number;
  ipnHighRateApplied: boolean; // Прогрессивная ставка ИПН применена

  // Employer contributions (Жұмыс берушінің шығындары)
  so: number; // СО / ӘА
  oosms: number; // ООСМС / МӘМСА
  opvr: number; // ОПВР / ЖМЗВ
  sn: number; // СН / ӘС
  totalEmployerTaxes: number; // Барлық салықтар мен аударымдар
  totalEmployerCost: number; // Барлық шығын (Gross + Employer Taxes)
}

/** Upper bound for salary input, keeps math and layout sane */
export const MAX_AMOUNT = 1_000_000_000;

const round2 = (n: number): number => Math.round(n * 100) / 100;
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/**
 * Full breakdown for a GROSS salary (Оклад / До вычетов)
 */
export function calculateFromGross(
  grossAmount: number,
  options: CalculationOptions = {},
): SalaryBreakdown {
  const { useStandardDeduction = true, includeOpvr = true, rules = currentRules() } = options;
  const { mzp, mrp } = rules;

  const gross = Math.max(0, grossAmount || 0);
  const hasIncome = gross > 0;

  // Employee: ОПВ (МЗЖ) and ВОСМС (МӘМСЖ) are capped
  const opv = Math.min(gross, rules.opvMaxMzp * mzp) * rules.opvRate;
  const vosms = Math.min(gross, rules.vosmsMaxMzp * mzp) * rules.vosmsRate;

  // ИПН (ЖКН): the base rate up to the threshold, the high rate on the rest
  const standardDeduction = useStandardDeduction ? rules.standardDeductionMrpCount * mrp : 0;
  const taxBase = Math.max(0, gross - opv - vosms - standardDeduction);
  const threshold = ipnMonthlyThreshold(rules);
  const ipn =
    Math.min(taxBase, threshold) * rules.ipnRate +
    Math.max(0, taxBase - threshold) * rules.ipnHighRate;

  const totalEmployeeDeductions = opv + vosms + ipn;

  // Employer: СО (ӘА) and СН (ӘС) have a minimum base, so they need an actual salary
  const soBase = clamp(gross - opv, rules.soMinMzp * mzp, rules.soMaxMzp * mzp);
  const so = hasIncome ? soBase * rules.soRate : 0;
  const snBase = Math.max(gross - opv - vosms, rules.snMinBaseMrp * mrp);
  const sn = hasIncome ? snBase * rules.snRate : 0;

  // ООСМС (МӘМСА) and ОПВР (ЖМЗВ) are capped
  const oosms = Math.min(gross, rules.oosmsMaxMzp * mzp) * rules.oosmsRate;
  const opvr = includeOpvr ? Math.min(gross, rules.opvrMaxMzp * mzp) * rules.opvrRate : 0;

  const totalEmployerTaxes = so + oosms + opvr + sn;

  return {
    grossSalary: round2(gross),
    netSalary: round2(gross - totalEmployeeDeductions),
    opv: round2(opv),
    vosms: round2(vosms),
    ipn: round2(ipn),
    totalEmployeeDeductions: round2(totalEmployeeDeductions),
    taxBase: round2(taxBase),
    standardDeduction: round2(standardDeduction),
    ipnHighRateApplied: taxBase > threshold,
    so: round2(so),
    oosms: round2(oosms),
    opvr: round2(opvr),
    sn: round2(sn),
    totalEmployerTaxes: round2(totalEmployerTaxes),
    totalEmployerCost: round2(gross + totalEmployerTaxes),
  };
}

/**
 * Full breakdown for a NET salary (На руки / Қолға алатын). Caps and tax
 * brackets make the formula hard to invert, so the gross is found by bisection.
 */
export function calculateFromNet(
  netAmount: number,
  options: CalculationOptions = {},
): SalaryBreakdown {
  if (!Number.isFinite(netAmount) || netAmount <= 0) return calculateFromGross(0, options);

  const netOf = (gross: number) => calculateFromGross(gross, options).netSalary;

  let low = netAmount;
  let high = netAmount * 2;
  while (netOf(high) < netAmount) high *= 2;

  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (netOf(middle) < netAmount) low = middle;
    else high = middle;
  }

  return calculateFromGross(high, options);
}

/**
 * Lowest accepted salary input: 1 МЗП as a gross salary, or what is left of it
 * after deductions when the user enters take-home pay.
 */
export function minAmount(mode: CalcMode, options: CalculationOptions = {}): number {
  const { mzp } = options.rules ?? currentRules();
  return mode === "gross" ? mzp : Math.round(calculateFromGross(mzp, options).netSalary);
}

/** Clamps a raw salary amount into the supported [min, MAX_AMOUNT] range */
export function clampAmount(value: number, min: number): number {
  return Number.isFinite(value) ? clamp(Math.round(value), min, MAX_AMOUNT) : min;
}
