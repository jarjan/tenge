import { formatNumber, formatRate, formatTenge } from "../format";
import type { Locale } from "../i18n";
import { ipnMonthlyThreshold, type TaxRules } from "../tax-rules";

/** Formatted tax figures for use in copy, so the text never drifts from the rules */
export function taxFigures(rules: TaxRules, locale: Locale) {
  const tenge = (value: number) => formatTenge(value, locale);
  const contributionCap = (maxMzp: number, rate: number) => tenge(maxMzp * rules.mzp * rate);
  const deductionAmount = rules.standardDeductionMrpCount * rules.mrp;

  return {
    rules,
    deductionMrp: rules.standardDeductionMrpCount,
    deductionAmount: tenge(deductionAmount),
    deductionSaving: tenge(deductionAmount * rules.ipnRate),
    opvCap: contributionCap(rules.opvMaxMzp, rules.opvRate),
    vosmsCap: contributionCap(rules.vosmsMaxMzp, rules.vosmsRate),
    oosmsCap: contributionCap(rules.oosmsMaxMzp, rules.oosmsRate),
    opvrCap: contributionCap(rules.opvrMaxMzp, rules.opvrRate),
    ipnThreshold: tenge(ipnMonthlyThreshold(rules)),
    ipnHighMrp: formatNumber(rules.ipnHighThresholdMrpYear, locale),
    rate: {
      opv: formatRate(rules.opvRate),
      vosms: formatRate(rules.vosmsRate),
      ipn: formatRate(rules.ipnRate),
      ipnHigh: formatRate(rules.ipnHighRate),
      so: formatRate(rules.soRate),
      oosms: formatRate(rules.oosmsRate),
      opvr: formatRate(rules.opvrRate),
      sn: formatRate(rules.snRate),
    },
  };
}

export type Figures = ReturnType<typeof taxFigures>;
