import type { Figures } from "./figures";
import type { LocaleContent } from "../i18n";

export const ru = (f: Figures): LocaleContent => ({
  meta: {
    title: "Теңге – Калькулятор зарплаты в Казахстане",
    description: `Быстрый расчет зарплаты на руки и оклада (в месяц и за год), налогов (ОПВ, ИПН, ВОСМС) и эквивалентов в USD / EUR по правилам ${f.rules.taxYear} года.`,
  },
  header: {
    title: "Теңге.work",
    subtitle: "Калькулятор зарплаты в Казахстане",
    themeToggle: "Сменить тему",
    langSelect: "Выбор языка",
  },
  calculator: {
    directionLabel: "Направление расчета:",
    netMode: "На руки (Net)",
    grossMode: "Оклад (Gross)",
    netInputHelp: "Введите сумму зарплаты на руки в месяц:",
    grossInputHelp: "Введите сумму оклада до вычета налогов:",
    mzpPresetLabel: `МЗП (${f.rules.mzp / 1000} тыс.)`,
    minSalaryWarning: "Не менее минимальной зарплаты ({min})",
    minNetSalaryWarning: "Не менее минимальной зарплаты на руки ({min})",

    deductionLabel: `Базовый налоговый вычет ${f.deductionMrp} МРП`,
    deductionHint: `Уменьшает налог на ${f.deductionSaving} в месяц (база вычета ${f.deductionAmount})`,
    opvrLabel: "Сотрудник родился в 1975 году или позже",
    opvrHint: `Работодатель платит ОПВР (${f.rate.opvr}), на сумму на руки не влияет`,

    monthlyNet: "Зарплата на руки (в месяц)",
    yearlyNet: "Зарплата на руки (за год)",
    monthlyGross: "Оклад до вычетов (в месяц)",
    yearlyGross: "Оклад до вычетов (за год)",
    distributionTitle: "Распределение оклада (100%):",

    colItem: "Наименование",
    colMonth: "В месяц (₸)",
    colYear: "В год (₸)",
    colFx: "USD / EUR",

    employerSectionTitle: "Налоги и отчисления работодателя",
    employeeSectionTitle: "Удерживается из зарплаты",
    flowTitle: "Куда уходят деньги",
    flowThesis: "Из каждых 100 ₸, которые работодатель тратит на вас, {net} ₸ доходит до вашей карты, а {pension} ₸ уходит на ваш пенсионный счёт.",
    legendYours: "На вашу карту",
    legendPension: "На ваш пенсионный счёт",
    legendState: "Государству и в фонды",
    formulaLabel: "Формула расчета:",

    netSalary: "На руки (Net)",
    grossSalary: "Оклад (Gross)",
    opv: `ОПВ (${f.rate.opv})`,
    opvDesc: `${f.rate.opv} от оклада (максимум ${f.opvCap})`,
    vosms: `ВОСМС (${f.rate.vosms})`,
    vosmsDesc: `${f.rate.vosms} от оклада (максимум ${f.vosmsCap})`,
    ipn: `ИПН (${f.rate.ipn})`,
    ipnDesc: `${f.rate.ipn} от облагаемой базы (${f.rate.ipnHigh} свыше ${f.ipnHighMrp} МРП/год)`,
    totalEmployeeTaxes: "Всего удержаний",

    so: `СО (${f.rate.so})`,
    oosms: `ООСМС (${f.rate.oosms})`,
    opvr: `ОПВР (${f.rate.opvr})`,
    sn: `СН (${f.rate.sn})`,
    totalEmployerCost: "Полные расходы компании",

    tooltips: {
      net: {
        title: "Зарплата на руки (Net)",
        desc: "Сумма, которую сотрудник фактически получает на банковскую карту после вычета всех обязательных налогов и взносов.",
        formula: "Оклад − (ОПВ + ВОСМС + ИПН)",
      },
      gross: {
        title: "Оклад по договору (Gross)",
        desc: "Сумма заработной платы, зафиксированная в трудовом договоре до удержания обязательных налогов и взносов.",
        formula: "На руки + все удержания",
      },
      opv: {
        title: "Обязательные пенсионные взносы (ОПВ)",
        desc: `${f.rate.opv} от оклада, направляемые на индивидуальный пенсионный счет в ЕНПФ. Максимальный предел — ${f.rules.opvMaxMzp} МЗП (${f.opvCap}).`,
        formula: `Оклад × ${f.rate.opv} (макс ${f.opvCap})`,
      },
      vosms: {
        title: "Взносы на медстрахование (ВОСМС)",
        desc: `${f.rate.vosms} от оклада в Фонд обязательного медстрахования (ФСМС), удерживаемые из дохода работника. Максимальный предел — ${f.rules.vosmsMaxMzp} МЗП (${f.vosmsCap}).`,
        formula: `Оклад × ${f.rate.vosms} (макс ${f.vosmsCap})`,
      },
      ipn: {
        title: "Индивидуальный подоходный налог (ИПН)",
        desc: `${f.rate.ipn} налог на доходы физлиц в бюджет. Рассчитывается от базы после вычета ОПВ, ВОСМС и базового вычета ${f.deductionMrp} МРП (${f.deductionAmount}). С части годового дохода свыше ${f.ipnHighMrp} МРП (≈ ${f.ipnThreshold} в месяц) взимается ${f.rate.ipnHigh}.`,
        formula: `(Оклад − ОПВ − ВОСМС − ${f.deductionMrp} МРП) × ${f.rate.ipn}`,
      },
      totalEmployee: {
        title: "Все удержания с работника",
        desc: "Общая сумма, удерживаемая из оклада сотрудника (ОПВ + ВОСМС + ИПН).",
        formula: "ОПВ + ВОСМС + ИПН",
      },
      so: {
        title: "Социальные отчисления (СО)",
        desc: `${f.rate.so} выплачивается работодателем за свой счет в Государственный фонд соцстрахования (ГФСС). База: от ${f.rules.soMinMzp} до ${f.rules.soMaxMzp} МЗП.`,
        formula: `(Оклад − ОПВ) × ${f.rate.so}`,
      },
      oosms: {
        title: "Отчисления на медстрахование (ООСМС)",
        desc: `${f.rate.oosms} от оклада за счет средств работодателя в Фонд медстрахования. Не удерживается из зарплаты сотрудника. Максимальная база — ${f.rules.oosmsMaxMzp} МЗП.`,
        formula: `Оклад × ${f.rate.oosms} (макс ${f.oosmsCap})`,
      },
      opvr: {
        title: "ОПВ работодателя (ОПВР)",
        desc: `${f.rate.opvr} от оклада за счет работодателя для сотрудников, рожденных с 1975 года и позже. Максимальная база — ${f.rules.opvrMaxMzp} МЗП.`,
        formula: `Оклад × ${f.rate.opvr} (макс ${f.opvrCap})`,
      },
      sn: {
        title: "Социальный налог (СН)",
        desc: `${f.rate.sn} налог работодателя (ОУР). С 2026 года не уменьшается на сумму социальных отчислений (СО).`,
        formula: `(Оклад − ОПВ − ВОСМС) × ${f.rate.sn}`,
      },
      totalEmployer: {
        title: "Полные расходы компании",
        desc: "Сумма оклада сотрудника и всех налогов/отчислений, которые работодатель платит сверх оклада.",
        formula: "Оклад + СО + ООСМС + ОПВР + СН",
      },
    },

    actions: {
      copySummary: "Скопировать расчет",
      copied: "Скопировано!",
      shareLink: "Поделиться ссылкой",
      linkCopied: "Ссылка скопирована!",
      copyFailed: "Не удалось скопировать",
    },

    liveTag: "Актуальный курс",
    perMonthShort: "/ мес",
    perYearShort: "/ год",
  },
  og: {
    perMonth: "/ месяц",
    perYear: "/ год",
    yearlyNetDesc: "Сумма чистого дохода за 12 месяцев",
    yearlyGrossDesc: "Годовой оклад по трудовому договору",
    deductionBadge: `Вычет ${f.deductionMrp} МРП`,
    noDeductionBadge: "Без вычета",
  },
  footer: {
    madeBy: "Создатель проекта",
    disclaimer: "Калькулятор выполняет предварительный расчет. Для точных данных консультируйтесь с бухгалтером.",
    sourceCode: "GitHub",
  },
});
