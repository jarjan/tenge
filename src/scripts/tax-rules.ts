/*
 * Payroll rules by tax year. To add a year, copy the latest one with its changes
 * and append it to ALL_RULES; the site switches on 1 January by itself.
 */

export interface TaxRules {
  taxYear: number;
  mrp: number; // АЕК / МРП (Месячный расчетный показатель)
  mzp: number; // ЕТЖ / МЗП (Минимальная заработная плата)
  standardDeductionMrpCount: number; // Базовый вычет, МРП в месяц

  // Employee
  opvRate: number;
  opvMaxMzp: number;
  vosmsRate: number;
  vosmsMaxMzp: number;
  ipnRate: number;
  ipnHighRate: number; // Прогрессивная ставка ИПН
  ipnHighThresholdMrpYear: number; // Порог прогрессивной ставки, МРП в год

  // Employer
  soRate: number;
  soMinMzp: number;
  soMaxMzp: number;
  oosmsRate: number;
  oosmsMaxMzp: number;
  opvrRate: number;
  opvrMaxMzp: number;
  snRate: number;
  snMinBaseMrp: number;
}

/**
 * Payroll rules under the Tax Code of the RK effective 1 January 2026.
 */
export const TAX_RULES_2026: TaxRules = {
  taxYear: 2026,
  mrp: 4325,
  mzp: 85000,
  standardDeductionMrpCount: 30,

  opvRate: 0.1,
  opvMaxMzp: 50,
  vosmsRate: 0.02,
  vosmsMaxMzp: 20,
  ipnRate: 0.1,
  ipnHighRate: 0.15,
  ipnHighThresholdMrpYear: 8500,

  soRate: 0.05,
  soMinMzp: 1,
  soMaxMzp: 7,
  oosmsRate: 0.03,
  oosmsMaxMzp: 40,
  opvrRate: 0.035,
  opvrMaxMzp: 50,
  snRate: 0.06,
  snMinBaseMrp: 14,
};

/**
 * 2027: new МЗП and МРП (budget law No. 14-I of 30 November 2026), ОПВР rises to 4.5%.
 */
export const TAX_RULES_2027: TaxRules = {
  ...TAX_RULES_2026,
  taxYear: 2027,
  mrp: 4693,
  mzp: 110000,
  opvrRate: 0.045,
};

/** Known rules, oldest first */
const ALL_RULES: readonly TaxRules[] = [TAX_RULES_2026, TAX_RULES_2027];

/** Rules for a tax year; years outside the known range use the nearest known one */
export function rulesForYear(year: number): TaxRules {
  return ALL_RULES.findLast((r) => r.taxYear <= year) ?? ALL_RULES[0];
}

/** Rules in force at the given moment, by the calendar in Kazakhstan */
export function currentRules(now: Date = new Date()): TaxRules {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Almaty", year: "numeric" }).format(now);
  return rulesForYear(Number(year));
}

/**
 * Monthly taxable income above which the progressive ИПН rate applies.
 * The Tax Code sets the threshold per year; a flat monthly salary crosses it
 * at 1/12 of the annual amount.
 */
export function ipnMonthlyThreshold(rules: TaxRules): number {
  return (rules.ipnHighThresholdMrpYear * rules.mrp) / 12;
}
