// ─────────────────────────────────────────────────────────────────────────
// utils/finance.js
//
// Single source of truth for every money calculation used across the app
// (Analytics.jsx, HomePage.jsx, and any backend routes that require() this
// file). Every function here is written so it stays correct no matter which
// time-range filter (7 days / 30 days / last year / custom range) is
// currently active — the recurring bug in the old code was treating a
// filtered window of transactions as if it were always "one month" or
// "one year" of data.
// ─────────────────────────────────────────────────────────────────────────

// ── Realistic Indian household budget model ────────────────────────────────
// Loosely based on the 50/30/20 rule as commonly adapted for Indian urban
// households, where rent/EMI dominates "Needs":
//   Needs total  ≈ 50% of income  → rent 25, food 12, bills 6, transport 5, medical 2
//   Wants total  ≈ 30% of income  → shopping 10, entertainment 10, fees/other 10
//   Savings      ≈ 20% of income  (not a spending category)
// These are recommended CEILINGS per category, expressed as a fraction of
// monthly income. They are guidance, not hard limits — used to flag
// overspending and to draw "budget vs actual" bars.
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

// Recommended minimum savings rate (as a fraction of income), per common
// Indian financial-advisory guidance.
const RECOMMENDED_SAVINGS_RATE = 0.20;

// Savings-rate health bands (percent of income saved) used for scoring/labels.
const SAVINGS_RATE_BANDS = {
  poor: 10,       // < 10%  → Poor / Critical
  needsWork: 20,  // 10-20% → Needs improvement
  good: 30,       // 20-30% → Good, 30%+ → Excellent
};

// ── Core helpers ─────────────────────────────────────────────────────────
function normalizeAmount(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
}

function roundMoney(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
}

// Scales any amount measured over `periodDays` into its 30-day (monthly)
// equivalent. This is the fix for the "divide by 12" / "no normalization"
// bugs — every place that needs a monthly figure should route through here
// with the ACTUAL number of days the current data covers.
function normalizeToMonthly(amount, periodDays) {
  const days = Math.max(1, Number(periodDays) || 30);
  return (Number(amount) || 0) / days * 30;
}

// ── Aggregation ──────────────────────────────────────────────────────────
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

// Average of (income - expense) across full calendar months present in the
// data. If there isn't at least one *complete* past month of history yet
// (e.g. the account is brand new, or the current filter is "Last 7 days"),
// falls back to normalizing whatever date range IS available into a
// monthly-equivalent, instead of treating a partial window as a full month.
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

// ── Rates & comparisons ─────────────────────────────────────────────────
// Savings rate = net savings for the period ÷ income for that same period.
// Can go negative (spending more than earning) — that's intentionally
// surfaced rather than clamped, since hiding a deficit isn't "realistic."
function calculateSavingsRate(income, savings) {
  const inc = Number(income);
  if (!Number.isFinite(inc) || inc <= 0) return 0;
  const rate = (Number(savings) / inc) * 100;
  return Math.round(rate * 10) / 10;
}

// Percent change between two period totals. Guards against divide-by-zero
// (previous period had no data) instead of returning Infinity/NaN.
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

// How many days the current balance will last at the current daily burn
// rate. 0 if there's no balance to draw down; capped at 999 (displayed as
// "999+") when burn rate is ~0 so the UI never shows Infinity.
function calculateRunwayDays(balance, dailyBurn) {
  const bal = Number(balance) || 0;
  const burn = Number(dailyBurn) || 0;
  if (bal <= 0) return 0;
  if (burn <= 0.01) return 999;
  return Math.round(bal / burn);
}

// Chronological running balance. Transactions are sorted oldest→newest to
// accumulate correctly, then results are handed back in the SAME order the
// caller passed in (so a table sorted newest-first stays newest-first).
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

// ── Budget helpers built on the Indian allocation model ─────────────────
// Recommended monthly ceiling for a category, given a monthly income figure.
function recommendedCategoryBudget(monthlyIncome, category) {
  const pct = INDIAN_BUDGET_ALLOCATION[category] ?? 0.05;
  return roundMoney(Math.max(0, Number(monthlyIncome) || 0) * pct);
}

// Health label + score band for a given savings rate (%).
function savingsRateHealth(ratePercent) {
  const r = Number(ratePercent) || 0;
  if (r < 0) return { label: "Deficit", tier: "critical" };
  if (r < SAVINGS_RATE_BANDS.poor) return { label: "Poor", tier: "critical" };
  if (r < SAVINGS_RATE_BANDS.needsWork) return { label: "Needs Improvement", tier: "caution" };
  if (r < SAVINGS_RATE_BANDS.good) return { label: "Good", tier: "stable" };
  return { label: "Excellent", tier: "optimal" };
}

// ── Backend / input validation helpers (kept for API routes) ────────────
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

export {
  // constants
  INDIAN_BUDGET_ALLOCATION,
  RECOMMENDED_SAVINGS_RATE,
  SAVINGS_RATE_BANDS,
  // core
  normalizeAmount,
  roundMoney,
  normalizeToMonthly,
  calculateSummary,
  sumByType,
  sumCategoryExpenses,
  groupByMonth,
  calculateAverageMonthlySaving,
  // rates & comparisons
  calculateSavingsRate,
  calculatePctChange,
  calculateDailyBurn,
  calculateRunwayDays,
  calculateRunningBalances,
  // budget model
  recommendedCategoryBudget,
  savingsRateHealth,
  // backend
  normalizeTransactionInput,
  getCurrentMonthStart,
};