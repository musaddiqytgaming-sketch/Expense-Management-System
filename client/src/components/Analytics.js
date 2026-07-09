import React from "react";
import {
    PieChart, Pie, Cell,
    BarChart, Bar,
    XAxis, YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    Legend,
} from "recharts";
import { motion } from "framer-motion";
import {
    calculateSummary,
    calculateSavingsRate,
    calculatePctChange,
    calculateDailyBurn,
    calculateRunwayDays,
    sumByType,
    sumCategoryExpenses,
    roundMoney,
    INDIAN_BUDGET_ALLOCATION,
    recommendedCategoryBudget,
    savingsRateHealth,
} from "../utils/finance";
// ── Design tokens ──────────────────────────────────────────────────────────────
const T = {
    bg: "#070a13",
    surface: "#0f1524",
    surface2: "#172036",
    border: "#1e2942",
    accent: "#00d2ff", 
    accent2: "#7928ca", 
    green: "#00f5a0", 
    red: "#ff0055", 
    amber: "#ffb800", 
    purple: "#9b51e0",
    cyan: "#00ffff",
    text: "#f8fafc",
    muted: "#64748b",
};

const BAR_COLORS = [
    "#00d2ff", "#7928ca", "#00f5a0", "#ff0055",
    "#ffb800", "#9b51e0", "#00ffff", "#ff4500"
];

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap');

  .an-root * { box-sizing: border-box; }

  .an-root {
    font-family: 'Inter', sans-serif;
    color: ${T.text};
    --border: ${T.border};
    --surface: ${T.surface};
    --surface2: ${T.surface2};
  }

  /* ── section title ── */
  .an-section-label {
    font-size: 10px; font-weight: 700;
    letter-spacing: .12em; text-transform: uppercase;
    color: ${T.muted}; margin-bottom: 16px;
  }

  /* ── grid helpers ── */
  .an-grid-6 { display: grid; grid-template-columns: repeat(6,1fr); gap: 14px; margin-bottom: 24px; }
  .an-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; }
  .an-grid-4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-bottom: 24px; }
  .an-grid-3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; margin-bottom: 24px; }

  /* Responsive asymmetric layout for MoM section */
  .an-grid-dynamic {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 18px;
    margin-bottom: 24px;
  }

  @media(max-width:1100px){ .an-grid-6{grid-template-columns:repeat(3,1fr);} .an-grid-4{grid-template-columns:repeat(2,1fr);} }
  @media(max-width:1024px){ .an-grid-dynamic { grid-template-columns: 1fr; } }
  @media(max-width:768px){ .an-grid-6{grid-template-columns:repeat(2,1fr);} .an-grid-2{grid-template-columns:1fr;} .an-grid-3{grid-template-columns:1fr;} }

  /* ── base card ── */
  .an-card {
    background: ${T.surface};
    border: 1px solid ${T.border};
    border-radius: 16px; padding: 20px;
    box-shadow: 0 0 0 1px ${T.border}, 0 4px 24px rgba(0,0,0,.35);
    transition: transform .2s, border-color .2s;
  }
  .an-card:hover { transform: translateY(-2px); border-color: rgba(59,130,246,.25); }
  .an-card-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px; font-weight: 600; margin-bottom: 2px;
  }
  .an-card-sub { font-size: 11px; color: ${T.muted}; margin-bottom: 16px; }

  /* ── KPI card ── */
  .kpi-card {
    background: ${T.surface};
    border: 1px solid ${T.border};
    border-radius: 14px; padding: 16px 18px;
    position: relative; overflow: hidden;
    box-shadow: 0 4px 20px rgba(0,0,0,.3);
    transition: transform .2s;
    cursor: default;
  }
  .kpi-card:hover { transform: translateY(-3px); }
  .kpi-glow {
    position: absolute; top: 0; left: 0; right: 0; height: 2px;
    border-radius: 14px 14px 0 0;
  }
  .kpi-label {
    font-size: 10px; font-weight: 700; letter-spacing: .1em;
    text-transform: uppercase; color: ${T.muted}; margin-bottom: 10px;
  }
  .kpi-value {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 22px; font-weight: 700; line-height: 1;
  }

  /* ── score ring ── */
  .score-ring-wrap {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; height: 100%;
  }
  .score-ring {
    position: relative; width: 100px; height: 100px; margin: 0 auto 12px;
  }
  .score-ring svg { transform: rotate(-90deg); }
  .score-ring-text {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 22px; font-weight: 700;
  }

  /* ── suggestion pill ── */
  .sug-pill {
    display: flex; align-items: flex-start; gap: 10px;
    padding: 12px 14px; border-radius: 10px;
    background: ${T.surface2}; border: 1px solid ${T.border};
    margin-bottom: 10px; font-size: 13px; line-height: 1.5;
  }
  .sug-icon { font-size: 16px; flex-shrink: 0; margin-top: 1px; }

  /* ── comparison row ── */
  .cmp-row {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 0; border-bottom: 1px solid ${T.border};
  }
  .cmp-row:last-child { border-bottom: none; }
  .cmp-label { font-size: 12px; color: ${T.muted}; width: 60px; flex-shrink: 0; }
  .cmp-bar-track {
    flex: 1; height: 6px; background: ${T.surface2};
    border-radius: 999px; overflow: hidden;
  }
  .cmp-bar-fill { height: 100%; border-radius: 999px; transition: width .6s ease; }
  .cmp-values { font-size: 11px; color: ${T.muted}; width: 80px; text-align: right; flex-shrink: 0; }
  .cmp-change { font-size: 11px; font-weight: 700; width: 50px; text-align: right; flex-shrink: 0; }

  /* ── leak row ── */
  .leak-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 0; border-bottom: 1px solid ${T.border};
  }
  .leak-item:last-child { border-bottom: none; }
  .leak-cat { font-size: 13px; font-weight: 600; text-transform: capitalize; }
  .leak-bar-track { flex: 1; height: 4px; background: ${T.surface2}; border-radius: 999px; margin: 0 14px; overflow: hidden; }
  .leak-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg,#ef4444,#f87171); }
  .leak-amount { font-size: 12px; font-weight: 700; color: #ef4444; font-family: 'Space Grotesk',sans-serif; }

  /* ── forecast item ── */
  .fc-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 0; border-bottom: 1px solid ${T.border};
  }
  .fc-item:last-child { border-bottom: none; }
  .fc-label { font-size: 12px; color: ${T.muted}; }
  .fc-value { font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; }

  /* ── recharts dark ── */
  .an-root .recharts-text { fill: ${T.muted} !important; font-size: 11px; }
  .an-root .recharts-cartesian-axis-line { stroke: ${T.border}; }
  .an-root .recharts-cartesian-grid-horizontal line,
  .an-root .recharts-cartesian-grid-vertical line { stroke: ${T.border}; opacity: .6; }
  .an-root .recharts-tooltip-wrapper .recharts-default-tooltip {
    background: ${T.surface2} !important;
    border: 1px solid ${T.border} !important;
    border-radius: 10px !important;
    color: ${T.text} !important;
    font-size: 12px;
  }
  .an-root .recharts-legend-item-text { color: ${T.muted} !important; font-size: 11px; }

  /* ── divider ── */
  .an-divider { border: none; border-top: 1px solid ${T.border}; margin: 16px 0; }

  /* ── survival gauge ── */
  .survival-number {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 52px; font-weight: 700; line-height: 1;
    background: linear-gradient(135deg, ${T.accent}, ${T.accent2});
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
`;

// ── helpers ───────────────────────────────────────────────────────────────────
const fmt = (n) =>
    `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;

const ScoreRing = ({ score, color }) => {
    const r = 40, circ = 2 * Math.PI * r;
    const dash = (score / 100) * circ;
    return (
        <div className="score-ring">
            <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={r} fill="none" stroke={T.surface2} strokeWidth="10" />
                <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="10"
                    strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
            </svg>
            <div className="score-ring-text" style={{ color }}>{score}</div>
        </div>
    );
};

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 12 }}>
            <div style={{ color: T.muted, marginBottom: 4 }}>{label}</div>
            {payload.map((p, i) => (
                <div key={i} style={{ color: p.color || T.text, fontWeight: 600 }}>
                    {p.name}: {fmt(p.value)}
                </div>
            ))}
        </div>
    );
};

// ── main component ────────────────────────────────────────────────────────────
const Analytics = ({ allTransection = [], totalIncome = 0, totalExpense = 0, periodDays = 30, monthCompareTransactions = null }) => {

    const summary = allTransection.length > 0
        ? calculateSummary(allTransection)
        : calculateSummary([
            { type: "income", amount: totalIncome },
            { type: "expense", amount: totalExpense },
        ]);
    const today = new Date();

    const currentMonthTransactions =
        (monthCompareTransactions || []).filter((t) => {
            const d = new Date(t.date);

            return (
                d.getMonth() === today.getMonth() &&
                d.getFullYear() === today.getFullYear()
            );
        });

    const currentMonthSummary = calculateSummary(currentMonthTransactions);

    const currentMonthIncome = currentMonthSummary.income;
    const currentMonthBalance = currentMonthSummary.balance;

    const incomeToUse = summary.income;
    const expenseToUse = summary.expense;
    const balance = summary.balance; 

    const savingsRate = calculateSavingsRate(incomeToUse, balance);
    const health = savingsRateHealth(savingsRate);

    // ── Category spend for the selected period ─────────────────────────────
    const CATS = Object.keys(INDIAN_BUDGET_ALLOCATION); 
    const safePeriodDays = periodDays > 0 ? periodDays : 30;

    const catSpend = {};
    CATS.forEach(cat => {
        
        catSpend[cat] = roundMoney(
            sumCategoryExpenses(currentMonthTransactions, cat)
        );
    });

    
    const monthlyIncome = currentMonthIncome;

    const foodExpense = catSpend.food;
    const billExpense = catSpend.bill;
    const rentExpense = catSpend.rent;

    const categoryData = CATS
        .map((cat, i) => ({
            name: cat.charAt(0).toUpperCase() + cat.slice(1),
            spent: catSpend[cat],
            budget: recommendedCategoryBudget(monthlyIncome, cat),
            color: BAR_COLORS[i],
        }))
        .filter(d => d.spent > 0 || d.budget > 0);

    const topCategory = categoryData.reduce(
        (m, c) => (c.spent > m.spent ? c : m),
        { name: "", spent: 0 }
    );

    
    let financialScore = 100;

    if (savingsRate < 0) financialScore -= 40;       
    else if (savingsRate < 10) financialScore -= 30;
    else if (savingsRate < 20) financialScore -= 15;
    else if (savingsRate < 30) financialScore -= 5;

    if (expenseToUse > incomeToUse) financialScore -= 20;
    else if (expenseToUse > incomeToUse * 0.9) financialScore -= 15;
    else if (expenseToUse > incomeToUse * 0.8) financialScore -= 8;

    CATS.forEach(cat => {
        const budget = recommendedCategoryBudget(monthlyIncome, cat);
        if (budget > 0 && catSpend[cat] > budget * 1.5) financialScore -= 5;
    });

    financialScore = Math.max(0, Math.min(100, Math.round(financialScore)));

    const scoreColor = financialScore >= 80 ? T.green : financialScore >= 60 ? T.amber : financialScore >= 40 ? "#f97316" : T.red;
    const scoreLabel = health.label;

    // ── Time routing & exact temporal bounds ────────────────────────────────
    const now = new Date();
    const cm = now.getUTCMonth(), cy = now.getUTCFullYear();
    const lm = cm === 0 ? 11 : cm - 1, ly = cm === 0 ? cy - 1 : cy;

    
    const inExactMonth = (t, targetM, targetY) => {
        if (!t.date) return false;
        const d = new Date(t.date);
        return !isNaN(d.getTime()) && d.getUTCMonth() === targetM && d.getUTCFullYear() === targetY;
    };

    
    const monthCompareSource =
        Array.isArray(monthCompareTransactions) && monthCompareTransactions.length > 0
            ? monthCompareTransactions
            : allTransection;

    const thisM = monthCompareSource.filter(t => inExactMonth(t, cm, cy));
    const lastM = monthCompareSource.filter(t => inExactMonth(t, lm, ly));

    const thisIncome = sumByType(thisM, "income");
    const thisExpense = sumByType(thisM, "expense");
    const lastIncome = sumByType(lastM, "income");
    const lastExpense = sumByType(lastM, "expense");

    const thisSaving = roundMoney(thisIncome - thisExpense);
    const lastSaving = roundMoney(lastIncome - lastExpense);

    const incomeChg = calculatePctChange(thisIncome, lastIncome);
    const expenseChg = calculatePctChange(thisExpense, lastExpense);
    const savingChg = calculatePctChange(thisSaving, lastSaving);

    
    const daily = calculateDailyBurn(expenseToUse, safePeriodDays);
    const daysLeft = calculateRunwayDays(balance, daily);

    
    const monthly = currentMonthBalance;

    const leakData = CATS.map(cat => {
        const spent = catSpend[cat] || 0;
        const allowed = recommendedCategoryBudget(monthlyIncome, cat);
        return {
            category: cat,
            spent: roundMoney(spent),
            budget: roundMoney(allowed),
            leak: roundMoney(Math.max(spent - allowed, 0)),
        };
    })
        .filter(d => d.leak > 0)
        .sort((a, b) => b.leak - a.leak);

    const totalLeak = leakData.reduce((sum, item) => sum + item.leak, 0);
    const maxLeak = leakData[0]?.leak || 1;

   
    const suggestions = [];
    const foodBudget = recommendedCategoryBudget(monthlyIncome, "food");
    const billBudget = recommendedCategoryBudget(monthlyIncome, "bill");

    if (foodExpense > foodBudget) suggestions.push({ text: `Food at ${fmt(foodExpense)}/mo is above the recommended ${fmt(foodBudget)} — trim ~10% to save ${fmt(Math.round(foodExpense * 0.1))}/mo.` });
    if (billExpense > billBudget) suggestions.push({ text: `Bills at ${fmt(billExpense)}/mo exceed the recommended ${fmt(billBudget)} — review subscriptions for easy savings.` });
    if (savingsRate >= 30) suggestions.push({ text: `Outstanding! Saving ${savingsRate}% of income — consider directing surplus into a SIP or FD.` });
    else if (savingsRate < 0) suggestions.push({ text: "Spending exceeded income this period. Review non-essential categories first." });
    else if (savingsRate < 20) suggestions.push({ text: `Savings rate of ${savingsRate}% is below the recommended 20%. Look for the biggest overspend category below.` });
    if (topCategory.spent > 0) suggestions.push({ text: `Highest monthly spend: "${topCategory.name}" at ${fmt(topCategory.spent)}.` });

    // KPIs
    const kpis = [
        {
            label: "Money Runway",
            value: daysLeft >= 999 ? "999+ days" : `${daysLeft} days`,
            color: T.green,
            grad: `linear-gradient(90deg,${T.green},#34d399)`
        },
        {
            label: "Money Leaks",
            value: fmt(totalLeak) + "/mo",
            color: T.red,
            grad: `linear-gradient(90deg,${T.red},#f87171)`
        },
        {
            label: "Savings Rate",
            value: `${savingsRate}%`,
            color: savingsRate < 0 ? T.red : T.accent,
            grad: `linear-gradient(90deg,${T.accent},${T.accent2})`
        },
        {
            label: "Transactions",
            value: allTransection.length,
            color: T.purple,
            grad: `linear-gradient(90deg,${T.purple},#c4b5fd)`
        },
        {
            label: "Top Spending",
            value: topCategory.name || "None",
            color: T.amber,
            grad: `linear-gradient(90deg,${T.amber},#fcd34d)`
        },
        {
            label: "Health Score",
            value: `${financialScore}/100`,
            color: scoreColor,
            grad: `linear-gradient(90deg,${scoreColor},${scoreColor}88)`
        },
    ];

    // pie
    const pieData = [
        { name: "Income", value: incomeToUse },
        { name: "Expense", value: expenseToUse },
    ];
    const PIE_COLORS = [T.green, T.red];

    // month bar chart
    const monthBarData = [
        { name: "Last Month", Income: lastIncome, Expense: lastExpense, Savings: lastSaving },
        { name: "This Month", Income: thisIncome, Expense: thisExpense, Savings: thisSaving },
    ];

    const noCurrentMonthData = thisM.length === 0;
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const currentMonthLabel = `${monthNames[cm]} ${cy}`;

    const cmpRows = [
        { label: "Income", thisVal: thisIncome, lastVal: lastIncome, chg: incomeChg, positive: true },
        { label: "Expense", thisVal: thisExpense, lastVal: lastExpense, chg: expenseChg, positive: false },
        { label: "Savings", thisVal: thisSaving, lastVal: lastSaving, chg: savingChg, positive: true },
    ];

    return (
        <div className="an-root">
            <style>{CSS}</style>

            {/* ── KPI row ── */}
            <div className="an-section-label">Overview</div>
            <div className="an-grid-6">
                {kpis.map((k, i) => (
                    <motion.div className="kpi-card" key={i}
                        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.07, type: "spring", stiffness: 130 }}>
                        <div className="kpi-glow" style={{ background: k.grad }} />
                        <div className="kpi-label">{k.label}</div>
                        <div className="kpi-value" style={{ color: k.color }}>{k.value}</div>
                    </motion.div>
                ))}
            </div>

            {/* ── Charts row ── */}
            <div className="an-section-label">Spending Breakdown</div>
            <div className="an-grid-2">
                {/* Pie */}
                <div className="an-card">
                    <div className="an-card-title">Income vs Expense</div>
                    <div className="an-card-sub">Proportion of total cash flow</div>
                    <ResponsiveContainer width="100%" height={240}>
                        <PieChart>
                            <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={90} paddingAngle={4} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Category bar */}
                <div className="an-card">
                    <div className="an-card-title">Category Breakdown</div>
                    <div className="an-card-sub">
                        Monthly-equivalent spend vs. recommended budget (₹, Indian household model)
                    </div>

                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={categoryData} barSize={16}>

                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                                stroke={T.border}
                            />

                            <XAxis
                                dataKey="name"
                                angle={-35}
                                textAnchor="end"
                                height={60}
                                tick={{
                                    fontSize: 11,
                                    fill: T.muted
                                }}
                            />

                            <YAxis
                                tick={{
                                    fontSize: 11,
                                    fill: T.muted
                                }}
                            />

                            <Tooltip content={<CustomTooltip />} />


                            <Bar
                                dataKey="spent"
                                name="Spent"
                                radius={[6, 6, 0, 0]}
                                fill={T.red}
                            />


                            <Bar
                                dataKey="budget"
                                name="Budget"
                                radius={[6, 6, 0, 0]}
                                fill={T.green}
                            />


                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ── Month comparison + Score ── */}
            <div className="an-section-label">Month-over-Month</div>
            <div className="an-grid-dynamic">
                {/* Grouped bar */}
                <div className="an-card">
                    <div className="an-card-title">This Month vs Last Month</div>
                    <div className="an-card-sub">Income, expense, and savings comparison</div>
                    {noCurrentMonthData && (
                        <div style={{
                            fontSize: 12, color: T.muted, background: T.surface2,
                            border: `1px solid ${T.border}`, borderRadius: 8,
                            padding: "8px 12px", marginBottom: 14
                        }}>
                            No transactions recorded yet for {currentMonthLabel}. Add one to see this month's comparison.
                        </div>
                    )}
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={monthBarData} barSize={18} barGap={4}>
                            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={T.border} />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: T.muted }} />
                            <YAxis tick={{ fontSize: 11, fill: T.muted }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar dataKey="Income" fill={T.green} radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Expense" fill={T.red} radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Savings" fill={T.accent} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>

                    <hr className="an-divider" />

                    {cmpRows.map((row, i) => {
                        const chg = parseFloat(row.chg);
                        const good = row.positive ? chg >= 0 : chg <= 0;
                        const maxVal = Math.max(row.thisVal, row.lastVal, 1);
                        return (
                            <div className="cmp-row" key={i}>
                                <span className="cmp-label">{row.label}</span>
                                <div className="cmp-bar-track">
                                    <div className="cmp-bar-fill" style={{
                                        width: `${(row.thisVal / maxVal) * 100}%`,
                                        background: row.label === "Expense" ? T.red : T.accent,
                                    }} />
                                </div>
                                <span className="cmp-values">{fmt(row.thisVal)}</span>
                                {noCurrentMonthData ? (
                                    <span className="cmp-change" style={{ color: T.muted, width: "auto", whiteSpace: "nowrap" }}>
                                        No data
                                    </span>
                                ) : (
                                    <span className="cmp-change" style={{ color: good ? T.green : T.red }}>
                                        {chg >= 0 ? "▲" : "▼"} {Math.round(Math.abs(chg))}%
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Health score */}
                <div className="an-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
                    <div className="an-card-title" style={{ marginBottom: 20 }}>Financial Health</div>
                    <ScoreRing score={financialScore} color={scoreColor} />
                    <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 700, color: scoreColor, marginBottom: 6 }}>{scoreLabel}</div>
                    <div style={{ fontSize: 12, color: T.muted, maxWidth: 180 }}>
                        Based on savings rate, expense ratio, and spending vs. a recommended Indian household budget.
                    </div>
                    <hr className="an-divider" style={{ width: "100%", margin: "16px 0" }} />
                    <div style={{ display: "flex", gap: 16, fontSize: 12 }}>
                        <div>
                            <div style={{ color: T.muted, marginBottom: 2 }}>Savings Rate</div>
                            <div style={{ fontWeight: 700, color: T.text }}>{savingsRate}%</div>
                        </div>
                        <div>
                            <div style={{ color: T.muted, marginBottom: 2 }}>Expense Ratio</div>
                            <div style={{ fontWeight: 700, color: T.text }}>
                                {incomeToUse > 0 ? ((expenseToUse / incomeToUse) * 100).toFixed(1) : 0}%
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Bottom 3-col ── */}
            <div className="an-section-label">Insights & Forecast</div>
            <div className="an-grid-2">

                {/* Survival + Forecast */}
                <div className="an-card">
                    <div className="an-card-title">Money Runway</div>
                    <div className="an-card-sub">Days balance will sustain current spend</div>
                    <div className="survival-number" style={{ marginBottom: 4 }}>{daysLeft >= 999 ? "999+" : daysLeft}</div>
                    <div style={{ fontSize: 13, color: T.muted, marginBottom: 16 }}>days remaining</div>
                    <hr className="an-divider" />
                    <div className="an-card-title" style={{ marginBottom: 12 }}>Balance Forecast</div>
                    {[30, 60, 90].map(d => (
                        <div className="fc-item" key={d}>
                            <span className="fc-label">In {d} days</span>
                            <span className="fc-value" style={{ color: balance + monthly * (d / 30) >= 0 ? T.green : T.red }}>
                                {fmt(balance + monthly * (d / 30))}
                            </span>
                        </div>
                    ))}
                    <hr className="an-divider" />
                    <div className="fc-item">
                        <span className="fc-label">Recurring (bills + rent)/mo</span>
                        <span className="fc-value">{fmt(billExpense + rentExpense)}</span>
                    </div>
                </div>

                {/* Money Leaks */}
                <div className="an-card">
                    <div className="an-card-title">Money Leak Detector</div>
                    <div className="an-card-sub">Monthly spend above recommended allocation</div>
                    {leakData.length === 0 ? (
                        <div style={{ color: T.muted, fontSize: 13, marginTop: 16 }}>No leaks detected </div>
                    ) : (
                        leakData.slice(0, 6).map((item, i) => (
                            <div className="leak-item" key={i}>
                                <span className="leak-cat">{item.category}</span>
                                <div className="leak-bar-track">
                                    <div className="leak-bar-fill" style={{ width: `${(item.leak / maxLeak) * 100}%` }} />
                                </div>
                                <span className="leak-amount">- {fmt(Math.round(item.leak))}/mo</span>
                            </div>
                        ))
                    )}
                    {leakData.length > 0 && (
                        <>
                            <hr className="an-divider" />
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: 12, color: T.muted }}>Total overspend</span>
                                <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: T.red, fontSize: 16 }}>
                                    {fmt(Math.round(totalLeak))}/mo
                                </span>
                            </div>
                        </>
                    )}
                </div>
            </div>

            
        </div>
    );
};

export default Analytics;