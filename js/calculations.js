import { MONTHS, OTHER_ESSENTIAL_KEYS, WANT_ITEMS, formatGBP } from './data.js';

export function estimateBonusKeepRate(grossSalary) {
  const sal = Number(grossSalary) || 0;
  if (sal >= 100000 && sal < 125140) return 0.38;
  if (sal >= 125140) return 0.53;
  if (sal >= 50270) return 0.58;
  return 0.72;
}

export function getDisplayNames(state) {
  const me = (state.myName || '').trim() || 'You';
  const partner = (state.partnerName || '').trim() || 'Your partner';
  return { me, partner };
}

export function computeMetrics(
  state,
  whatIf = { useBonusForCash: false, useCutItForCash: false, trimWantsMonthly: 0 }
) {
  const { me, partner } = getDisplayNames(state);
  const myTakeHome = Math.max(0, Number(state.myTakeHome) || 0);
  const partnerTakeHome = state.hasPartner ? Math.max(0, Number(state.partnerTakeHome) || 0) : 0;
  const otherMonthly = Math.max(0, Number(state.otherMonthlyIncome) || 0);
  const totalTakeHome = myTakeHome + partnerTakeHome + otherMonthly;

  // Bonuses
  const myBonusGross = state.hasBonus ? Math.max(0, Number(state.myBonusGross) || 0) : 0;
  const partnerBonusGross = state.hasBonus && state.hasPartner ? Math.max(0, Number(state.partnerBonusGross) || 0) : 0;
  const myKeepRate = estimateBonusKeepRate(state.over80kToggle ? state.myGrossSalary : (myTakeHome * 12) / 0.7);
  const partnerKeepRate = estimateBonusKeepRate(state.over80kToggle ? state.partnerGrossSalary : (partnerTakeHome * 12) / 0.75);
  const myBonusNet = Math.round(myBonusGross * myKeepRate);
  const partnerBonusNet = Math.round(partnerBonusGross * partnerKeepRate);
  const totalBonusNet = myBonusNet + partnerBonusNet;

  // Cash & safety net
  const cashTotal = state.useCashBreakdown
    ? state.cashAccounts.reduce((acc, a) => acc + Math.max(0, Number(a.amount) || 0), 0)
    : Math.max(0, Number(state.cashTotal) || 0);
  const investmentsTotal = Math.max(0, Number(state.investmentsTotal) || 0);
  const debtsTotal = Math.max(0, Number(state.debtsTotal) || 0);

  // Essentials (Needs) & Big 3 split
  const ess = state.essentials || {};
  const housingTotal = Math.max(0, Number(ess.housing) || 0);
  const childcareTotal = state.hasKids ? Math.max(0, Number(ess.childcare) || 0) : 0;
  const otherEssentialsTotal = OTHER_ESSENTIAL_KEYS.reduce(
    (sum, k) => sum + Math.max(0, Number(ess[k]) || 0),
    0
  );
  const essentialsTotal = housingTotal + childcareTotal + otherEssentialsTotal;

  // Wants + Love it / Cut it tags
  const w = state.wants || {};
  const tags = state.wantTags || {};
  let wantsBreakdownSum = 0;
  let loveItMonthly = 0;
  let cutItMonthly = 0;
  for (const item of WANT_ITEMS) {
    if (item.kidsOnly && !state.hasKids) continue;
    const amt = Math.max(0, Number(w[item.key]) || 0);
    wantsBreakdownSum += amt;
    if (tags[item.key] === 'love') loveItMonthly += amt;
    if (tags[item.key] === 'cut') cutItMonthly += amt;
  }
  const wantsTotal = state.useWantsBreakdown ? wantsBreakdownSum : Math.max(0, Number(state.wantsTotal) || 0);
  if (!state.useWantsBreakdown) {
    loveItMonthly = 0;
    cutItMonthly = 0;
  }
  const cutItAnnual = cutItMonthly * 12;

  const totalMonthlySpending = essentialsTotal + wantsTotal;
  const monthlyLeftOver = totalTakeHome - totalMonthlySpending;
  const alreadySavingMonthly = Math.max(0, Number(state.alreadySavingMonthly) || 0);
  const alreadyPotsMonthly = Math.max(0, Number(state.alreadyPotsMonthly) || 0);
  const assignedSavingMonthly = alreadySavingMonthly + alreadyPotsMonthly;
  const unassignedMonthly = Math.max(0, monthlyLeftOver - assignedSavingMonthly);

  // Yearly once-a-year costs
  const yearlyCostsTotal = (state.yearlyCosts || []).reduce(
    (sum, item) => sum + Math.max(0, Number(item.amount) || 0),
    0
  );
  const yearlyCostsMonthlyAvg = yearlyCostsTotal / 12;

  // True saving checks
  const savedFromSalaryYear = monthlyLeftOver * 12;
  const trueSalaryNetYear = savedFromSalaryYear - yearlyCostsTotal;
  const trueSalaryNetMonthly = trueSalaryNetYear / 12;
  const savedTotalYear = savedFromSalaryYear + totalBonusNet - yearlyCostsTotal;
  const yearTotalTakeHome = totalTakeHome * 12 + totalBonusNet;
  const trueSavingRateYear = yearTotalTakeHome > 0 ? savedTotalYear / yearTotalTakeHome : 0;
  const essentialsShare = totalTakeHome > 0 ? essentialsTotal / totalTakeHome : 0;
  const wantsShare = totalTakeHome > 0 ? wantsTotal / totalTakeHome : 0;
  const leftoverShare = totalTakeHome > 0 ? monthlyLeftOver / totalTakeHome : 0;

  // Runway scenarios
  function buildScenario(id, label, remainingPay) {
    const netBurn = Math.max(0, essentialsTotal - remainingPay);
    const coveredByOther = remainingPay >= essentialsTotal && essentialsTotal > 0;
    const cashMonths = coveredByOther ? Infinity : (netBurn > 0 ? cashTotal / netBurn : 0);
    const withInvMonths = coveredByOther ? Infinity : (netBurn > 0 ? (cashTotal + investmentsTotal) / netBurn : 0);
    let tone = 'caution';
    let badge = 'Under 3 months';
    if (coveredByOther || cashMonths >= 6) {
      tone = 'safe';
      badge = coveredByOther ? 'Covered by pay' : '6+ months safe';
    } else if (cashMonths >= 3) {
      tone = 'building';
      badge = 'Building';
    } else if (cashMonths < 1) {
      badge = 'Urgent gap';
    }
    return {
      id,
      label,
      remainingPay,
      netBurn,
      coveredByOther,
      cashMonths,
      withInvMonths,
      tone,
      badge,
    };
  }

  const scenarios = state.hasPartner
    ? [
        buildScenario('both', 'If both stop', otherMonthly),
        buildScenario('me', `If ${me} stops`, partnerTakeHome + otherMonthly),
        buildScenario('partner', `If ${partner} stops`, myTakeHome + otherMonthly),
      ]
    : [buildScenario('both', 'If pay stops', otherMonthly)];

  const worstCase = scenarios[0];
  const targetCash6m = essentialsTotal * 6;
  const cashGap6m = Math.max(0, targetCash6m - cashTotal);

  // Payday-automation target to close in 12 months
  const gapAfterNextBonus = Math.max(0, cashGap6m - totalBonusNet);
  const paydayMonthlyFor12m = gapAfterNextBonus > 0
    ? Math.round(gapAfterNextBonus / 12 / 10) * 10
    : 0;

  // What-if simulator
  const cutItBoost = whatIf.useCutItForCash ? cutItMonthly : 0;
  const extraTrim = Math.min(Math.max(0, wantsTotal - cutItBoost), Math.max(0, Number(whatIf.trimWantsMonthly) || 0));
  const bonusBoost = whatIf.useBonusForCash ? totalBonusNet : 0;
  const gapAfterBonus = Math.max(0, cashGap6m - bonusBoost);
  const monthlySavingForRunway = monthlyLeftOver + cutItBoost + extraTrim;
  const monthsTo6mBase = cashGap6m <= 0
    ? 0
    : (monthlyLeftOver > 0 ? Math.ceil(cashGap6m / monthlyLeftOver) : null);
  const monthsTo6mSimulated = gapAfterBonus <= 0
    ? 0
    : (monthlySavingForRunway > 0 ? Math.ceil(gapAfterBonus / monthlySavingForRunway) : null);

  // £100 split (sum = 100)
  let gridNeeds = 0;
  let gridWants = 0;
  let gridSaved = 0;
  let gridOverspent = false;
  if (totalTakeHome > 0) {
    if (monthlyLeftOver < 0) {
      gridOverspent = true;
      const totalOut = Math.max(1, totalMonthlySpending);
      gridNeeds = Math.round((essentialsTotal / totalOut) * 100);
      gridWants = 100 - gridNeeds;
      gridSaved = 0;
    } else {
      gridNeeds = Math.round((essentialsTotal / totalTakeHome) * 100);
      gridSaved = Math.round((monthlyLeftOver / totalTakeHome) * 100);
      gridWants = Math.max(0, 100 - gridNeeds - gridSaved);
      if (gridNeeds + gridWants + gridSaved > 100) {
        gridNeeds = Math.max(0, gridNeeds - (gridNeeds + gridWants + gridSaved - 100));
      }
    }
  }

  // 4 Honest, Non-Shaming States
  let status;
  if (monthlyLeftOver < 0 || savedTotalYear < 0) {
    status = {
      key: 'drifting',
      pill: 'Quietly drifting',
      headline: monthlyLeftOver < 0
        ? `Spending ${formatGBP(Math.abs(monthlyLeftOver))}/mo more than lands.`
        : `Yearly hits tip the year ${formatGBP(Math.abs(savedTotalYear))} into the red.`,
      subcopy: 'Spotting this clearly is half the battle.',
    };
  } else if (worstCase.cashMonths < 3 || trueSavingRateYear < 0.08) {
    status = {
      key: 'exposed',
      pill: 'Exposed to a shock',
      headline: `${worstCase.cashMonths.toFixed(1)} months of cash behind you.`,
      subcopy: 'Closing the 6-month buffer on payday is your calmest next win.',
    };
  } else if (worstCase.cashMonths < 6) {
    status = {
      key: 'building',
      pill: 'Building steady',
      headline: `${worstCase.cashMonths.toFixed(1)} months in cash — over halfway to 6.`,
      subcopy: 'Keep automating into your Emergency pot until you pass 6 months.',
    };
  } else {
    status = {
      key: 'solid',
      pill: 'Solid ground',
      headline: `${worstCase.cashMonths >= 24 ? '24+' : worstCase.cashMonths.toFixed(1)} months of cash behind you.`,
      subcopy: 'You can absorb a shock without panic and spend guilt-free on what you love.',
    };
  }

  // Prioritized Payday Moves (set up once on payday)
  const moves = [];

  if (monthlyLeftOver < 0 || savedTotalYear < 0) {
    moves.push({
      tag: 'Stop the leak',
      tone: 'caution',
      title: monthlyLeftOver < 0
        ? `Close the ${formatGBP(Math.abs(monthlyLeftOver))}/mo shortfall`
        : `Ring-fence ${formatGBP(Math.round(yearlyCostsMonthlyAvg))}/mo for yearly hits`,
      detail: monthlyLeftOver < 0
        ? `Essentials + wants exceed take-home pay right now. Pause ${formatGBP(Math.min(wantsTotal, Math.abs(monthlyLeftOver)))} of wants so cash stops draining.`
        : `Normal months look fine, but ${formatGBP(yearlyCostsTotal)} of holidays, Christmas and repairs wipes out your surplus. Open a dedicated Holidays & Yearly pot on payday.`,
    });
  }

  if (debtsTotal > 0) {
    moves.push({
      tag: 'Set up on payday',
      tone: 'caution',
      title: `Clear ${formatGBP(debtsTotal)} of carried debt first`,
      detail: 'Credit card and car-finance interest beats almost any investment return. Keep a 1–2 month cash starter buffer, then automate extra payday payments to clear the highest-interest debt first.',
    });
  }

  if (cashGap6m > 0) {
    const paydayLine = totalBonusNet > 0 && paydayMonthlyFor12m > 0
      ? `Next bonus (${formatGBP(totalBonusNet)}) plus ${formatGBP(paydayMonthlyFor12m)}/mo on payday closes it in 12 months.`
      : `Setting aside ${formatGBP(Math.round(cashGap6m / 12 / 10) * 10)}/mo on payday closes it in 12 months.`;
    moves.push({
      tag: 'Emergency pot',
      tone: worstCase.cashMonths < 3 ? 'caution' : 'building',
      title: `Open an Emergency pot: ${formatGBP(cashGap6m)} to go`,
      detail: `Target ${formatGBP(targetCash6m)} (6 months of fixed bills). You’re at ${formatGBP(cashTotal)} (${worstCase.cashMonths.toFixed(1)} months). ${paydayLine}`,
    });
  }

  if (unassignedMonthly >= 50) {
    moves.push({
      tag: 'Give it a job',
      tone: 'info',
      title: `${formatGBP(unassignedMonthly)}/mo has no job yet`,
      detail: `After bills, wants, investing (${formatGBP(alreadySavingMonthly)}) and pots (${formatGBP(alreadyPotsMonthly)}), ${formatGBP(unassignedMonthly)}/mo sits idle in your current account. Automate a payday transfer into your Emergency or Holiday pot so it doesn’t quietly disappear.`,
    });
  }

  if (cutItMonthly >= 50) {
    moves.push({
      tag: 'Zero lifestyle lost',
      tone: 'safe',
      title: `Cut what you marked “Cut it”: ${formatGBP(cutItAnnual)}/yr back`,
      detail: `You marked ${formatGBP(cutItMonthly)}/mo as things you wouldn’t miss. Cancelling them gives you ${formatGBP(cutItAnnual)} a year back — while keeping the ${formatGBP(loveItMonthly)}/mo you marked “Love it” with zero guilt.`,
    });
  }

  const maxGross = state.over80kToggle
    ? Math.max(Number(state.myGrossSalary) || 0, state.hasPartner ? (Number(state.partnerGrossSalary) || 0) : 0)
    : 0;

  if (state.over80kToggle && maxGross >= 100000 && maxGross <= 125140) {
    moves.push({
      tag: 'UK tax trap',
      tone: 'info',
      title: 'Watch the £100k–£125k 62% tax trap',
      detail: 'Between £100,000 and £125,140 you lose your Personal Allowance (keeping ~38p in £1) and risk losing free childcare hours. Extra pension contributions can bring taxable income back below £100k.',
    });
  }

  if (state.hasKids) {
    moves.push({
      tag: 'UK family support',
      tone: 'info',
      title: maxGross >= 80000 ? 'Child Benefit & Tax-Free Childcare check' : 'Claim free childcare hours & Tax-Free Childcare',
      detail: maxGross >= 80000
        ? 'Above £80k Child Benefit is clawed back via tax — still register (with payments off) to protect State Pension credits. Also claim up to 30 funded hours/wk and Tax-Free Childcare (up to £2,000/yr per child) at childcarechoices.gov.uk.'
        : 'Working parents in the UK can get up to 30 funded childcare hours/wk (from 9 months) plus Tax-Free Childcare (up to £2,000/yr per child) at childcarechoices.gov.uk.',
    });
  }

  if (moves.length === 0) {
    moves.push({
      tag: 'Solid ground',
      tone: 'safe',
      title: 'Automate surplus into your ISA — and enjoy what you love',
      detail: 'With 6+ months in cash and no carried debt, you can direct payday surplus into a Stocks & Shares ISA (up to £20,000/yr each) and spend guilt-free on what matters.',
    });
  }

  // Keep up to 4 crisp moves so the Home feed stays punchy
  const topMoves = moves.slice(0, 4);

  // Layer 2: 12-Month Year Wave
  const monthlyWave = [];
  let running = 0;
  for (let i = 0; i < 12; i++) {
    const monthName = MONTHS[i];
    const bonusThisMonth =
      (state.hasBonus && state.myBonusMonth === monthName ? myBonusNet : 0) +
      (state.hasBonus && state.hasPartner && state.partnerBonusMonth === monthName ? partnerBonusNet : 0);
    const yearlyThisMonth = (state.yearlyCosts || [])
      .filter((c) => c.month === monthName)
      .reduce((s, c) => s + Math.max(0, Number(c.amount) || 0), 0);
    const netMonth = monthlyLeftOver + bonusThisMonth - yearlyThisMonth;
    running += netMonth;
    monthlyWave.push({
      month: monthName,
      short: monthName.slice(0, 3),
      leftOver: monthlyLeftOver,
      bonus: bonusThisMonth,
      yearlyCost: yearlyThisMonth,
      netMonth,
      running,
    });
  }

  // Layer 2: Net Worth
  const pensionsTotal = Math.max(0, Number(state.pensionsTotal) || 0);
  const homeValue = Math.max(0, Number(state.homeValue) || 0);
  const mortgageRemaining = Math.max(0, Number(state.mortgageRemaining) || 0);
  const homeEquity = Math.max(0, homeValue - mortgageRemaining);
  const netWorth = cashTotal + investmentsTotal + pensionsTotal + homeEquity - debtsTotal;

  // Layer 2: 30-Year Horizon
  const startAge = Math.max(18, Math.min(75, Number(state.age) || 35));
  const pensionMonthlyTotal =
    Math.max(0, Number(state.myPensionMonthly) || 0) +
    Math.max(0, Number(state.myEmployerPensionMonthly) || 0) +
    (state.hasPartner
      ? Math.max(0, Number(state.partnerPensionMonthly) || 0) +
        Math.max(0, Number(state.partnerEmployerPensionMonthly) || 0)
      : 0);
  const isaMonthly = Math.max(0, Number(state.bigPictureIsaMonthly) || 0);
  const annualContribution = (isaMonthly + pensionMonthlyTotal) * 12;
  const startingPot = investmentsTotal + pensionsTotal;

  const projection = [];
  let low = startingPot;
  let med = startingPot;
  let high = startingPot;
  for (let y = 0; y <= 30; y++) {
    projection.push({
      year: y,
      age: startAge + y,
      low: Math.round(low),
      med: Math.round(med),
      high: Math.round(high),
    });
    low = low * 1.022 + annualContribution;
    med = med * 1.034 + annualContribution;
    high = high * 1.046 + annualContribution;
  }

  return {
    names: { me, partner },
    myTakeHome,
    partnerTakeHome,
    totalTakeHome,
    myBonusNet,
    partnerBonusNet,
    totalBonusNet,
    cashTotal,
    investmentsTotal,
    debtsTotal,
    housingTotal,
    childcareTotal,
    otherEssentialsTotal,
    essentialsTotal,
    wantsTotal,
    loveItMonthly,
    cutItMonthly,
    cutItAnnual,
    totalMonthlySpending,
    monthlyLeftOver,
    alreadySavingMonthly,
    alreadyPotsMonthly,
    assignedSavingMonthly,
    unassignedMonthly,
    yearlyCostsTotal,
    yearlyCostsMonthlyAvg,
    savedFromSalaryYear,
    trueSalaryNetYear,
    trueSalaryNetMonthly,
    savedTotalYear,
    yearTotalTakeHome,
    trueSavingRateYear,
    essentialsShare,
    wantsShare,
    leftoverShare,
    scenarios,
    worstCase,
    targetCash6m,
    cashGap6m,
    paydayMonthlyFor12m,
    monthsTo6mBase,
    monthsTo6mSimulated,
    gapAfterBonus,
    grid: {
      needs: gridNeeds,
      wants: gridWants,
      saved: gridSaved,
      overspent: gridOverspent,
    },
    status,
    topMoves,
    monthlyWave,
    netWorthBreakdown: {
      cashTotal,
      investmentsTotal,
      pensionsTotal,
      homeEquity,
      debtsTotal,
      netWorth,
    },
    horizon: {
      startAge,
      endAge: startAge + 30,
      startingPot,
      isaMonthly,
      pensionMonthlyTotal,
      annualContribution,
      projection,
    },
  };
}
