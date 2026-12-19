import type { Figures } from "./figures";

/** Kazakh copy; its shape is the one every other language must follow */
export const kk = (f: Figures) => ({
  meta: {
    title: "Теңге – Қазақстандағы жалақы калькуляторы",
    description: `Қазақстандағы жалақыңызды (айлық және жылдық), салықтарды (МЗЖ, ЖКН, МӘМС) және USD / EUR бағамын ${f.rules.taxYear} жылғы ережелер бойынша жылдам есептеңіз.`,
  },
  header: {
    title: "Теңге.work",
    subtitle: "Қазақстандағы жалақы калькуляторы",
    themeToggle: "Тақырыпты ауыстыру",
    langSelect: "Тілді таңдау",
  },
  calculator: {
    directionLabel: "Есептеу түрі:",
    netMode: "Қолға алатын (Net)",
    grossMode: "Оклад (Gross)",
    netInputHelp: "Қолға алатын айлық жалақыңызды енгізіңіз:",
    grossInputHelp: "Окладыңызды (салыққа дейінгі) енгізіңіз:",
    mzpPresetLabel: `ЕТЖ (${f.rules.mzp / 1000} мың)`,
    // Both warnings use a {min} placeholder
    minSalaryWarning: "Ең төменгі жалақыдан ({min}) кем емес",
    minNetSalaryWarning: "Қолға алатын ең төменгі жалақыдан ({min}) кем емес",

    deductionLabel: `${f.deductionMrp} АЕК базалық шегерім`,
    deductionHint: `Салықты ${f.deductionSaving}-ге азайтады (${f.deductionAmount} шегерім базасы)`,
    opvrLabel: "Қызметкер 1975 жылы немесе кейін туған",
    opvrHint: `Жұмыс беруші ЖМЗВ (ОПВР ${f.rate.opvr}) төлейді, қолға алатын сомаға әсер етпейді`,

    monthlyNet: "Айлық таза табыс (Net)",
    yearlyNet: "Жылдық таза табыс",
    monthlyGross: "Айлық оклад (Gross)",
    yearlyGross: "Жылдық оклад",
    distributionTitle: "Окладтың бөлінуі (100%):",

    colItem: "Төлем түрі",
    colMonth: "Айына (₸)",
    colYear: "Жылына (₸)",
    colFx: "USD / EUR",

    employerSectionTitle: "Жұмыс берушінің қосымша салықтары",
    employeeSectionTitle: "Жалақыдан ұсталады",
    flowTitle: "Ақша қайда кетеді",
    // {net} and {pension} are filled in per 100 ₸ of employer cost
    flowThesis: "Жұмыс беруші сізге жұмсайтын әр 100 теңгеден {net} ₸ картаңызға түседі, {pension} ₸ зейнетақы шотыңызға аударылады.",
    legendYours: "Картаңызға",
    legendPension: "Зейнетақы шотыңызға",
    legendState: "Мемлекет пен қорларға",
    formulaLabel: "Есептеу формуласы:",

    netSalary: "Қолға (Net)",
    grossSalary: "Оклад (Gross)",
    opv: `МЗЖ (ОПВ ${f.rate.opv})`,
    opvDesc: `Окладтың ${f.rate.opv}-ы (макс ${f.opvCap})`,
    vosms: `МӘМСЖ (ВОСМС ${f.rate.vosms})`,
    vosmsDesc: `Окладтың ${f.rate.vosms}-ы (макс ${f.vosmsCap})`,
    ipn: `ЖКН (ИПН ${f.rate.ipn})`,
    ipnDesc: `Салық салынатын базаның ${f.rate.ipn}-ы (${f.ipnHighMrp} АЕК/жыл асса — ${f.rate.ipnHigh})`,
    totalEmployeeTaxes: "Барлық ұсталымдар",

    so: `ӘА (СО ${f.rate.so})`,
    oosms: `МӘМСА (ООСМС ${f.rate.oosms})`,
    opvr: `ЖМЗВ (ОПВР ${f.rate.opvr})`,
    sn: `ӘС (СН ${f.rate.sn})`,
    totalEmployerCost: "Компанияның барлық шығыны",

    tooltips: {
      net: {
        title: "Қолға алатын жалақы (Net)",
        desc: "Барлық салықтар мен міндетті жарналар ұсталғаннан кейін қызметкердің банк шотына түсетін таза табыс.",
        formula: "Оклад − (МЗЖ + МӘМСЖ + ЖКН)",
      },
      gross: {
        title: "Еңбек шартындағы оклад (Gross)",
        desc: "Салықтар мен зейнетақы аударымдарына дейінгі келісімшартта бекітілген жалақы сомасы.",
        formula: "Қолға ақша + барлық ұсталымдар",
      },
      opv: {
        title: "Міндетті зейнетақы жарнасы (МЗЖ / ОПВ)",
        desc: `БЖЗҚ-ға (ЕНПФ) қызметкердің жеке зейнетақы шотына аударылатын ${f.rate.opv} жарна. Ең жоғарғы шегі — ${f.rules.opvMaxMzp} ЕТЖ (${f.opvCap}).`,
        formula: `Оклад × ${f.rate.opv} (макс ${f.opvCap})`,
      },
      vosms: {
        title: "МӘМС жарнасы (МӘМСЖ / ВОСМС)",
        desc: `Міндетті әлеуметтік медициналық сақтандыру қорына (ӘМСҚ) қызметкер жалақысынан ұсталатын ${f.rate.vosms} жарна. Ең жоғарғы шегі — ${f.rules.vosmsMaxMzp} ЕТЖ (${f.vosmsCap}).`,
        formula: `Оклад × ${f.rate.vosms} (макс ${f.vosmsCap})`,
      },
      ipn: {
        title: "Жеке табыс салығы (ЖКН / ИПН)",
        desc: `Мемлекеттік бюджетке төленетін ${f.rate.ipn} табыс салығы. Салық салынатын базадан МЗЖ, МӘМСЖ және ${f.deductionMrp} АЕК базалық шегерім (${f.deductionAmount}) алынып тасталады. Жылдық табыстың ${f.ipnHighMrp} АЕК-тен асатын бөлігіне (айына ≈ ${f.ipnThreshold}) ${f.rate.ipnHigh} мөлшерлеме қолданылады.`,
        formula: `(Оклад − МЗЖ − МӘМСЖ − ${f.deductionMrp} АЕК) × ${f.rate.ipn}`,
      },
      totalEmployee: {
        title: "Жұмыскердің барлық ұсталымдары",
        desc: `Қызметкер окладынан ұсталатын зейнетақы (${f.rate.opv}), медициналық сақтандыру (${f.rate.vosms}) және табыс салығының (${f.rate.ipn}) жиынтығы.`,
        formula: "МЗЖ + МӘМСЖ + ЖКН",
      },
      so: {
        title: "Әлеуметтік аударымдар (ӘА / СО)",
        desc: `Мемлекеттік әлеуметтік сақтандыру қорына (МӘСҚ) жұмыс берушінің өз қаражаты есебінен төленетін ${f.rate.so} төлемі. База: ${f.rules.soMinMzp} ЕТЖ-ден ${f.rules.soMaxMzp} ЕТЖ-ге дейін.`,
        formula: `(Оклад − МЗЖ) × ${f.rate.so}`,
      },
      oosms: {
        title: "Жұмыс берушінің МӘМС аударымы (МӘМСА / ООСМС)",
        desc: `Медициналық сақтандыру қорына жұмыс беруші төлейтін ${f.rate.oosms} аударым. Қызметкердің жалақысынан ұсталмайды. Ең жоғарғы шегі — ${f.rules.oosmsMaxMzp} ЕТЖ.`,
        formula: `Оклад × ${f.rate.oosms} (макс ${f.oosmsCap})`,
      },
      opvr: {
        title: "Жұмыс берушінің зейнетақы жарнасы (ЖМЗВ / ОПВР)",
        desc: `1975 жылы және одан кейін туған жұмыскерлер үшін жұмыс берушінің өз есебінен төленетін ${f.rate.opvr} зейнетақы жарнасы. Ең жоғарғы шегі — ${f.rules.opvrMaxMzp} ЕТЖ.`,
        formula: `Оклад × ${f.rate.opvr} (макс ${f.opvrCap})`,
      },
      sn: {
        title: "Әлеуметтік салық (ӘС / СН)",
        desc: `Жұмыс беруші бюджетке төлейтін ${f.rate.sn} салық (ЖБР). 2026 жылдан бастап әлеуметтік аударымдар (ӘА) сомасы шегерілмейді.`,
        formula: `(Оклад − МЗЖ − МӘМСЖ) × ${f.rate.sn}`,
      },
      totalEmployer: {
        title: "Компанияның барлық шығыны",
        desc: "Қызметкерге төленетін оклад пен жұмыс берушінің барлық қосымша салықтары мен аударымдарының жиынтығы.",
        formula: "Оклад + ӘА + МӘМСА + ЖМЗВ + ӘС",
      },
    },

    actions: {
      copySummary: "Есепті көшіру",
      copied: "Көшірілді!",
      shareLink: "Сілтемені бөлісу",
      linkCopied: "Сілтеме көшірілді!",
      copyFailed: "Көшіру мүмкін болмады",
    },

    liveTag: "Өзекті бағам",
    perMonthShort: "/ ай",
    perYearShort: "/ жыл",
  },
  og: {
    perMonth: "/ айына",
    perYear: "/ жыл",
    yearlyNetDesc: "12 айлық таза табыс жиынтығы",
    yearlyGrossDesc: "Жылдық барлық келісімшарт оклады",
    deductionBadge: `${f.deductionMrp} АЕК шегерімі`,
    noDeductionBadge: "Шегерімсіз",
  },
  footer: {
    madeBy: "Жоба авторы",
    disclaimer: "Калькулятор жуықталған есепті көрсетеді. Нақты мәліметтер үшін өз есепшіңізбен кеңесіңіз.",
    sourceCode: "GitHub",
  },
});
