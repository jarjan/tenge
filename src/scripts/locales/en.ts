import type { Figures } from "./figures";
import type { LocaleContent } from "../i18n";

export const en = (f: Figures): LocaleContent => ({
  meta: {
    title: "Tenge – Kazakhstan Salary & Tax Calculator",
    description: `Quick & simple ${f.rules.taxYear} salary calculator for Kazakhstan: monthly and yearly take-home pay, gross salary, taxes (OPV, IPN, VOSMS), and USD/EUR conversions.`,
  },
  header: {
    title: "Tenge.work",
    subtitle: "Kazakhstan Salary Calculator",
    themeToggle: "Toggle Theme",
    langSelect: "Select Language",
  },
  calculator: {
    directionLabel: "Calculation Mode:",
    netMode: "Take-Home (Net)",
    grossMode: "Gross Salary",
    netInputHelp: "Enter monthly take-home salary:",
    grossInputHelp: "Enter monthly gross contract salary:",
    mzpPresetLabel: `Min Wage (${f.rules.mzp / 1000}k)`,
    minSalaryWarning: "Minimum salary in Kazakhstan is {min}",
    minNetSalaryWarning: "Minimum take-home salary in Kazakhstan is {min}",

    deductionLabel: `${f.deductionMrp} MRP basic tax deduction`,
    deductionHint: `Reduces income tax by ${f.deductionSaving}/mo (${f.deductionAmount} deduction base)`,
    opvrLabel: "Employee born in 1975 or later",
    opvrHint: `Employer pays OPVR (${f.rate.opvr}); take-home pay is not affected`,

    monthlyNet: "Take-Home Pay (Monthly)",
    yearlyNet: "Take-Home Pay (Yearly)",
    monthlyGross: "Gross Salary (Monthly)",
    yearlyGross: "Gross Salary (Yearly)",
    distributionTitle: "Gross Salary Breakdown (100%):",

    colItem: "Item",
    colMonth: "Monthly (₸)",
    colYear: "Yearly (₸)",
    colFx: "USD / EUR",

    employerSectionTitle: "Employer Contributions & Taxes",
    employeeSectionTitle: "Withheld from your salary",
    flowTitle: "Where the money goes",
    flowThesis: "Of every 100 ₸ your employer spends on you, {net} ₸ reaches your card and {pension} ₸ goes to your pension account.",
    legendYours: "To your card",
    legendPension: "To your pension account",
    legendState: "To the state and social funds",
    formulaLabel: "Calculation formula:",

    netSalary: "Take-Home (Net)",
    grossSalary: "Gross Salary",
    opv: "OPV (Pension)",
    opvDesc: `${f.rate.opv} of gross (capped at ${f.opvCap})`,
    vosms: "VOSMS (Health)",
    vosmsDesc: `${f.rate.vosms} of gross (capped at ${f.vosmsCap})`,
    ipn: "IPN (Income Tax)",
    ipnDesc: `${f.rate.ipn} of taxable base (${f.rate.ipnHigh} above ${f.ipnHighMrp} MRP/yr)`,
    totalEmployeeTaxes: "Total Deductions",

    so: `SO (${f.rate.so})`,
    oosms: `OOSMS (${f.rate.oosms})`,
    opvr: `OPVR (${f.rate.opvr})`,
    sn: `Social Tax (SN ${f.rate.sn})`,
    totalEmployerCost: "Total Employer Expense",

    tooltips: {
      net: {
        title: "Take-Home Pay (Net)",
        desc: "The net amount deposited into the employee's bank account after all mandatory employee taxes and contributions.",
        formula: "Gross − (OPV + VOSMS + IPN)",
      },
      gross: {
        title: "Contract Gross Salary",
        desc: "The stated base monthly salary specified in the employment agreement before any deductions.",
        formula: "Net + all employee deductions",
      },
      opv: {
        title: "Mandatory Pension Contribution (OPV)",
        desc: `${f.rate.opv} pension contribution deposited to the employee's personal UAPF retirement account. Capped at ${f.rules.opvMaxMzp} minimum wages (${f.opvCap}).`,
        formula: `Gross × ${f.rate.opv} (cap ${f.opvCap})`,
      },
      vosms: {
        title: "Employee Health Insurance (VOSMS)",
        desc: `${f.rate.vosms} mandatory health insurance contribution paid by the employee to FSMS. Capped at ${f.rules.vosmsMaxMzp} minimum wages (${f.vosmsCap}).`,
        formula: `Gross × ${f.rate.vosms} (cap ${f.vosmsCap})`,
      },
      ipn: {
        title: "Personal Income Tax (IPN)",
        desc: `${f.rate.ipn} state personal income tax, calculated on the taxable base after subtracting OPV, VOSMS, and the ${f.deductionMrp} MRP basic deduction (${f.deductionAmount}). Annual income above ${f.ipnHighMrp} MRP (≈ ${f.ipnThreshold}/mo) is taxed at ${f.rate.ipnHigh}.`,
        formula: `(Gross − OPV − VOSMS − ${f.deductionMrp} MRP) × ${f.rate.ipn}`,
      },
      totalEmployee: {
        title: "Total Employee Deductions",
        desc: "Combined sum deducted from gross salary (OPV + VOSMS + IPN).",
        formula: "OPV + VOSMS + IPN",
      },
      so: {
        title: "Social Contributions (SO)",
        desc: `${f.rate.so} social contribution paid directly by the employer to GFSS. Base: min ${f.rules.soMinMzp} MZP, max ${f.rules.soMaxMzp} MZP.`,
        formula: `(Gross − OPV) × ${f.rate.so}`,
      },
      oosms: {
        title: "Employer Health Contribution (OOSMS)",
        desc: `${f.rate.oosms} healthcare contribution paid directly by the employer. Not deducted from employee salary. Base capped at ${f.rules.oosmsMaxMzp} MZP.`,
        formula: `Gross × ${f.rate.oosms} (cap ${f.oosmsCap})`,
      },
      opvr: {
        title: "Employer Pension Contribution (OPVR)",
        desc: `${f.rate.opvr} supplementary pension contribution paid by the employer for employees born in 1975 or later. Base capped at ${f.rules.opvrMaxMzp} MZP.`,
        formula: `Gross × ${f.rate.opvr} (cap ${f.opvrCap})`,
      },
      sn: {
        title: "Social Tax (SN)",
        desc: `${f.rate.sn} employer state tax (general regime). Since 2026 it is no longer reduced by the Social Contribution (SO) amount.`,
        formula: `(Gross − OPV − VOSMS) × ${f.rate.sn}`,
      },
      totalEmployer: {
        title: "Total Company Payroll Cost",
        desc: "The complete cost to the employer: Gross salary + all employer-paid payroll taxes.",
        formula: "Gross + SO + OOSMS + OPVR + SN",
      },
    },

    actions: {
      copySummary: "Copy Summary",
      copied: "Copied!",
      shareLink: "Share Link",
      linkCopied: "Link Copied!",
      copyFailed: "Couldn't copy to clipboard",
    },

    liveTag: "Live rate",
    perMonthShort: "/ mo",
    perYearShort: "/ yr",
  },
  og: {
    perMonth: "/ mo",
    perYear: "/ yr",
    yearlyNetDesc: "12-month total take-home pay",
    yearlyGrossDesc: "Total annual contract gross salary",
    deductionBadge: `${f.deductionMrp} MRP Deduction`,
    noDeductionBadge: "No Deduction",
  },
  footer: {
    madeBy: "Created by",
    disclaimer: "This calculator provides estimates. Please consult an accountant for official payroll.",
    sourceCode: "GitHub",
  },
});
