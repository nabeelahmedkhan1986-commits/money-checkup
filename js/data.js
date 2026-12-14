export const STORAGE_KEY = 'money_checkup_state_v2';
export const SNAPSHOTS_KEY = 'money_checkup_snapshots_v1';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const GLOSSARY = {
  takeHome: {
    title: 'Take-home pay',
    body: 'What actually lands in your bank account each month after tax, National Insurance, pension and student loan. On your payslip it is usually called "Net pay". Rough to the nearest £50 is totally fine.',
  },
  liquidCash: {
    title: 'Cash you can spend tomorrow',
    body: 'Money sitting in current accounts (like Monzo, Barclays, Revolut), easy-access savings pots, or Premium Bonds. This is what keeps the lights on if pay stops — not pensions or home equity.',
  },
  investments: {
    title: 'ISAs & investments (backup only)',
    body: 'Stocks & Shares ISAs, Cash ISAs, shares or funds. You can usually get the money out within a few days, so it is useful as a backup — but stock values move up and down, so you might have to sell during a dip.',
  },
  debts: {
    title: 'Debts you carry month-to-month',
    body: 'Only include balances you do NOT pay off in full each month: credit card balances, car finance, personal loans, overdrafts, or Klarna. Leave out your mortgage and student loan.',
  },
  essentials: {
    title: 'Bills you cannot skip (Essentials)',
    body: 'The core costs you would still have to pay if you lost your job tomorrow: housing, energy & council tax, basic groceries, essential transport, childcare, minimum debt payments, and core insurance.',
  },
  wants: {
    title: 'Guilt-free spending (Wants)',
    body: 'The fun stuff you could pause tomorrow in an emergency: eating out, shopping, gym, going out. Mark what you genuinely love so you enjoy it guilt-free — and mark what you wouldn’t miss as "Cut it".',
  },
  savingTransfer: {
    title: 'Already moving on payday',
    body: 'Standing orders into ISAs/investments and savings pots (holidays, Christmas, emergencies). Anything left over after these has "no job yet" — giving it an automatic job on payday stops it quietly drifting away.',
  },
  yearlyCosts: {
    title: 'Big once-a-year hits',
    body: 'The sneaky reason people feel like they save every month yet never see their bank balance grow: holidays, Christmas, birthdays, car MOT/repairs, and annual renewals.',
  },
  runway: {
    title: 'What is "Runway"?',
    body: 'How many months your cash would cover your essential bills if your pay stopped tomorrow — assuming you pause lifestyle "wants" and regular savings transfers. Aiming for 6 months gives you real breathing room.',
  },
  taxTrap: {
    title: 'Why we ask about £80k+ salaries',
    body: 'In the UK, earning over £80k triggers Child Benefit clawback, and between £100k and £125,140 you lose your personal tax allowance — meaning you can keep as little as 38p in every £1 of a bonus unless you use pension contributions.',
  },
  pensions: {
    title: 'Pensions (locked until 57)',
    body: 'Workplace pensions and SIPPs cannot normally be accessed until age 57 (from 2028). Roughly a quarter can usually be taken tax-free; the rest is taxed like income. You can trace old pensions at gov.uk/find-pension-contact-details.',
  },
};

export function createBlankState() {
  return {
    isExample: false,
    hasPartner: false,
    myName: '',
    partnerName: '',
    hasKids: false,
    kidsCount: 1,
    richLifeLine: '',

    // Step 2: Income
    myTakeHome: 3200,
    partnerTakeHome: 2400,
    hasBonus: false,
    myBonusGross: 0,
    myBonusMonth: 'March',
    partnerBonusGross: 0,
    partnerBonusMonth: 'December',
    over80kToggle: false,
    myGrossSalary: 52000,
    partnerGrossSalary: 38000,
    otherMonthlyIncome: 0,

    // Step 3: Safety net
    cashTotal: 6000,
    cashAccounts: [
      { label: 'Current accounts', amount: 2500 },
      { label: 'Easy-access savings', amount: 3500 },
      { label: 'Premium Bonds', amount: 0 },
    ],
    useCashBreakdown: false,
    investmentsTotal: 4000,
    debtsTotal: 0,

    // Step 4: Essentials (monthly)
    essentials: {
      housing: 1300,
      bills: 320,
      groceries: 400,
      transport: 180,
      childcare: 0,
      debtMinimums: 0,
      insuranceOther: 120,
    },

    // Step 5: Wants, payday jobs & yearly hits
    useWantsBreakdown: true,
    wantsTotal: 600,
    wants: {
      eatingOut: 220,
      shopping: 160,
      subscriptions: 80,
      goingOut: 100,
      kidsClubs: 0,
      other: 40,
    },
    wantTags: {
      eatingOut: 'love',
      shopping: 'fine',
      subscriptions: 'fine',
      goingOut: 'love',
      kidsClubs: 'fine',
      other: 'fine',
    },
    alreadySavingMonthly: 150, // Investing (ISAs)
    alreadyPotsMonthly: 100, // Savings pots (holidays, emergencies, Christmas)
    yearlyCosts: [
      { id: 'summer', label: 'Summer holiday', amount: 1500, month: 'August' },
      { id: 'winter', label: 'Short breaks / travel', amount: 500, month: 'February' },
      { id: 'christmas', label: 'Christmas & birthdays', amount: 800, month: 'December' },
      { id: 'repairs', label: 'Car or home repairs', amount: 600, month: 'May' },
      { id: 'annual', label: 'Yearly renewals & MOT', amount: 300, month: 'January' },
    ],

    // Layer 2: Future / Big Picture (optional)
    age: 35,
    pensionsTotal: 45000,
    myPensionMonthly: 250,
    myEmployerPensionMonthly: 300,
    partnerPensionMonthly: 150,
    partnerEmployerPensionMonthly: 200,
    homeValue: 0,
    mortgageRemaining: 0,
    bigPictureIsaMonthly: 150,
  };
}

export function createExampleState() {
  return {
    isExample: true,
    hasPartner: true,
    myName: 'Ali',
    partnerName: 'Sam',
    hasKids: true,
    kidsCount: 1,
    richLifeLine: 'Two big trips a year, a home near good schools, never stressing about a bill.',

    myTakeHome: 4600,
    partnerTakeHome: 2900,
    hasBonus: true,
    myBonusGross: 10000,
    myBonusMonth: 'March',
    partnerBonusGross: 0,
    partnerBonusMonth: 'December',
    over80kToggle: true,
    myGrossSalary: 85000,
    partnerGrossSalary: 48000,
    otherMonthlyIncome: 0,

    cashTotal: 12300,
    cashAccounts: [
      { label: 'Monzo & Revolut (both)', amount: 2300 },
      { label: 'Main current accounts', amount: 4000 },
      { label: 'Easy-access savings', amount: 6000 },
    ],
    useCashBreakdown: false,
    investmentsTotal: 21000,
    debtsTotal: 8300,

    essentials: {
      housing: 2100,
      bills: 510,
      groceries: 750,
      transport: 280,
      childcare: 1450,
      debtMinimums: 350,
      insuranceOther: 160,
    },

    useWantsBreakdown: true,
    wantsTotal: 1030,
    wants: {
      eatingOut: 350,
      shopping: 250,
      subscriptions: 120,
      goingOut: 150,
      kidsClubs: 60,
      other: 100,
    },
    wantTags: {
      eatingOut: 'love',
      shopping: 'cut',
      subscriptions: 'fine',
      goingOut: 'love',
      kidsClubs: 'fine',
      other: 'cut',
    },
    alreadySavingMonthly: 300,
    alreadyPotsMonthly: 250,
    yearlyCosts: [
      { id: 'summer', label: 'Summer holiday', amount: 3000, month: 'August' },
      { id: 'winter', label: 'Winter break', amount: 1500, month: 'February' },
      { id: 'christmas', label: 'Christmas & birthdays', amount: 1200, month: 'December' },
      { id: 'repairs', label: 'Car or home repairs', amount: 800, month: 'May' },
      { id: 'annual', label: 'Yearly insurance & subs', amount: 400, month: 'January' },
    ],

    age: 38,
    pensionsTotal: 82000,
    myPensionMonthly: 350,
    myEmployerPensionMonthly: 500,
    partnerPensionMonthly: 150,
    partnerEmployerPensionMonthly: 240,
    homeValue: 550000,
    mortgageRemaining: 380000,
    bigPictureIsaMonthly: 300,
  };
}

export const OTHER_ESSENTIAL_KEYS = ['bills', 'groceries', 'transport', 'debtMinimums', 'insuranceOther'];

export const ESSENTIAL_ITEMS = [
  {
    key: 'housing',
    label: 'Rent or mortgage',
    hint: 'Full monthly payment',
    chips: [900, 1400, 2100, 2800],
    max: 5000,
  },
  {
    key: 'bills',
    label: 'Bills, council tax & broadband',
    hint: 'Energy, water, council tax, phone & Wi-Fi',
    chips: [250, 400, 510, 650],
    max: 1500,
  },
  {
    key: 'groceries',
    label: 'Groceries',
    hint: 'Supermarket shop & household basics',
    chips: [300, 500, 750, 950],
    max: 2000,
  },
  {
    key: 'transport',
    label: 'Transport',
    hint: 'Tube, trains, fuel, car insurance & tax',
    chips: [100, 200, 280, 450],
    max: 1200,
  },
  {
    key: 'childcare',
    label: 'Kids & childcare',
    hint: 'Nursery, school fees, nappies & basics',
    chips: [400, 900, 1450, 2200],
    max: 4500,
    kidsOnly: true,
  },
  {
    key: 'debtMinimums',
    label: 'Minimum debt repayments',
    hint: 'Cards, car finance, personal loans',
    chips: [0, 150, 350, 600],
    max: 2000,
  },
  {
    key: 'insuranceOther',
    label: 'Insurance, health & other essentials',
    hint: 'Home, life, pet insurance, prescriptions',
    chips: [50, 100, 160, 300],
    max: 1000,
  },
];

export const WANT_ITEMS = [
  { key: 'eatingOut', label: 'Eating out & takeaways', hint: 'Restaurants, coffees, Deliveroo' },
  { key: 'shopping', label: 'Shopping & clothes', hint: 'Amazon, clothes, bits for home' },
  { key: 'subscriptions', label: 'Subscriptions & gym', hint: 'Netflix, Spotify, gym, apps' },
  { key: 'goingOut', label: 'Going out & hobbies', hint: 'Pubs, cinema, sport' },
  { key: 'kidsClubs', label: 'Kids’ clubs & activities', hint: 'Swimming, football, music', kidsOnly: true },
  { key: 'other', label: 'Other wants', hint: 'Anything else you could pause' },
];

export function formatGBP(value, { decimals = 0, signed = false } = {}) {
  const num = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (num < 0) return `−£${formatted}`;
  if (signed && num > 0) return `+£${formatted}`;
  return `£${formatted}`;
}

export function formatCompactGBP(value) {
  const num = Number.isFinite(value) ? value : 0;
  const sign = num < 0 ? '−' : '';
  const abs = Math.abs(num);
  if (abs >= 1_000_000) {
    return `${sign}£${(abs / 1_000_000).toFixed(2).replace(/\.00$/, '')}m`;
  }
  if (abs >= 1000) {
    return `${sign}£${Math.round(abs / 1000)}k`;
  }
  return `${sign}£${Math.round(abs)}`;
}
