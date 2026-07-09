
const INDIAN_BUDGET_ALLOCATION = {
  rent: 0.25,
  food: 0.12,
  bill: 0.06,
  transport: 0.05,
  medical: 0.02,
  shopping: 0.10,
  entertainment: 0.10,
  fee: 0.05,
  other: 0.05,
};


const RECOMMENDED_SAVINGS_RATE = 0.20;


const SAVINGS_RATE_BANDS = {
  poor: 10,       // < 10%  → Poor / Critical
  needsWork: 20,  // 10-20% → Needs improvement
  good: 30,       // 20-30% → Good, 30%+ → Excellent
};


function normalizeAmount(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
}

function roundMoney(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
}


function normalizeToMonthly(amount, periodDays) {
  const days = Math.max(1, Number(periodDays) || 30);
  return (Number(amount) || 0) / days * 30;
}


function calculateSummary(transactions = []) {
  let income = 0;
  let expense = 0;

  transactions.forEach((t) => {
    const amount = normalizeAmount(t.amount);
    if (t.type === "income") income += amount;
    if (t.type === "expense") expense += amount;
  });

  return {
    income: roundMoney(income),
    expense: roundMoney(expense),
    balance: roundMoney(income - expense),
  };
}

function sumByType(transactions = [], type) {
  const total = transactions.reduce(
    (sum, t) => (t.type === type ? sum + normalizeAmount(t.amount) : sum),
    0
  );
  return roundMoney(total);
}

function sumCategoryExpenses(transactions = [], category) {
  const target = String(category || "").toLowerCase();
  const total = transactions.reduce((sum, t) => {
    const cat = String(t.category || "other").toLowerCase();
    if (t.type === "expense" && cat === target) {
      return sum + normalizeAmount(t.amount);
    }
    return sum;
  }, 0);
  return roundMoney(total);
}

function groupByMonth(transactions = []) {
  const byMonth = {};

  transactions.forEach((t) => {
    if (!t.date) return;
    const d = new Date(t.date);
    if (isNaN(d.getTime())) return;

    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 };

    const amount = normalizeAmount(t.amount);
    if (t.type === "income") byMonth[key].income += amount;
    else byMonth[key].expense += amount;
  });

  return byMonth;
}


function calculateAverageMonthlySaving(transactions = [], excludeCurrentMonth = true) {
  if (transactions.length === 0) return 0;

  const months = groupByMonth(transactions);
  const now = new Date();
  const currentKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}`;

  const completeMonths = Object.entries(months).filter(([key]) =>
    excludeCurrentMonth ? key !== currentKey : true
  );

  if (completeMonths.length === 0) {
    const dates = transactions
      .map((t) => new Date(t.date))
      .filter((d) => !isNaN(d.getTime()));

    const spanDays =
      dates.length > 1
        ? Math.max(1, Math.round((Math.max(...dates) - Math.min(...dates)) / 86400000) + 1)
        : 30;

    const { balance } = calculateSummary(transactions);
    return roundMoney(normalizeToMonthly(balance, spanDays));
  }

  const total = completeMonths.reduce((sum, [, v]) => sum + (v.income - v.expense), 0);
  return roundMoney(total / completeMonths.length);
}


function calculateSavingsRate(income, savings) {
  const inc = Number(income);
  if (!Number.isFinite(inc) || inc <= 0) return 0;
  const rate = (Number(savings) / inc) * 100;
  return Math.round(rate * 10) / 10;
}


function calculatePctChange(current, previous) {
  const c = Number(current) || 0;
  const p = Number(previous) || 0;
  if (p === 0) return c === 0 ? 0 : 100;
  return Math.round(((c - p) / Math.abs(p)) * 1000) / 10;
}

function calculateDailyBurn(expense, periodDays) {
  const days = Math.max(1, Number(periodDays) || 30);
  return (Number(expense) || 0) / days;
}


function calculateRunwayDays(balance, dailyBurn) {
  const bal = Number(balance) || 0;
  const burn = Number(dailyBurn) || 0;
  if (bal <= 0) return 0;
  if (burn <= 0.01) return 999;
  return Math.round(bal / burn);
}


function calculateRunningBalances(transactions = []) {
  const indexed = transactions.map((t, i) => ({ t, i }));
  const chronological = [...indexed].sort(
    (a, b) => new Date(a.t.date) - new Date(b.t.date)
  );

  let running = 0;
  const balanceByIndex = new Array(transactions.length);

  chronological.forEach(({ t, i }) => {
    const amount = normalizeAmount(t.amount);
    running += t.type === "income" ? amount : -amount;
    balanceByIndex[i] = roundMoney(running);
  });

  return indexed.map(({ t, i }) => ({ ...t, balance: balanceByIndex[i] }));
}


function recommendedCategoryBudget(monthlyIncome, category) {
  const pct = INDIAN_BUDGET_ALLOCATION[category] ?? 0.05;
  return roundMoney(Math.max(0, Number(monthlyIncome) || 0) * pct);
}


function savingsRateHealth(ratePercent) {
  const r = Number(ratePercent) || 0;
  if (r < 0) return { label: "Deficit", tier: "critical" };
  if (r < SAVINGS_RATE_BANDS.poor) return { label: "Poor", tier: "critical" };
  if (r < SAVINGS_RATE_BANDS.needsWork) return { label: "Needs Improvement", tier: "caution" };
  if (r < SAVINGS_RATE_BANDS.good) return { label: "Good", tier: "stable" };
  return { label: "Excellent", tier: "optimal" };
}


function normalizeTransactionInput(body) {
  const amount = normalizeAmount(Math.abs(Number(body.amount)));
  const type = body.type === "income" || body.type === "expense" ? body.type : "expense";

  if (amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  return { ...body, amount, type };
}

function getCurrentMonthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

module.exports = {
  INDIAN_BUDGET_ALLOCATION,
  RECOMMENDED_SAVINGS_RATE,
  SAVINGS_RATE_BANDS,
  normalizeAmount,
  roundMoney,
  normalizeToMonthly,
  calculateSummary,
  sumByType,
  sumCategoryExpenses,
  groupByMonth,
  calculateAverageMonthlySaving,
  calculateSavingsRate,
  calculatePctChange,
  calculateDailyBurn,
  calculateRunwayDays,
  calculateRunningBalances,
  recommendedCategoryBudget,
  savingsRateHealth,
  normalizeTransactionInput,
  getCurrentMonthStart,
};