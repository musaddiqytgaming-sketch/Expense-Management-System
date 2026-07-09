import React, { useState, useEffect, useCallback } from 'react';
import { Form, Input, message, Modal, Select, Table, ConfigProvider, theme } from 'antd';
import Layout from '../components/layouts/layout';
import api from "../utils/api";
import Spinner from '../components/Spinner';
import moment from "moment";
import Analytics from "../components/Analytics";
import {
    calculateSummary,
    calculateAverageMonthlySaving,
    calculateRunningBalances,
    calculateSavingsRate,
    normalizeToMonthly,
    sumCategoryExpenses,
    roundMoney,
    INDIAN_BUDGET_ALLOCATION,
    recommendedCategoryBudget,
} from "../utils/finance";


const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:        #0b0f1a;
    --surface:   #111827;
    --surface2:  #1a2235;
    --border:    #1f2d45;
    --accent:    #3b82f6;
    --accent2:   #6366f1;
    --green:     #10b981;
    --red:       #ef4444;
    --amber:     #f59e0b;
    --text:      #f1f5f9;
    --muted:     #64748b;
    --card-glow: 0 0 0 1px var(--border), 0 4px 24px rgba(0,0,0,.4);
  }

  .hp-root {
    font-family: 'Inter', sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    padding: 24px;
  }

  
  .hp-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32px;
  }
  .hp-topbar-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -.3px;
    background: linear-gradient(135deg, #e2e8f0 30%, var(--accent));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .hp-topbar-right { display: flex; gap: 10px; align-items: center; }

  
  .hp-kpi-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }
  @media (max-width: 768px) { .hp-kpi-strip { grid-template-columns: 1fr; } }

  .hp-kpi {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 20px 24px;
    position: relative;
    overflow: hidden;
    box-shadow: var(--card-glow);
    transition: transform .2s;
  }
  .hp-kpi:hover { transform: translateY(-2px); }
  .hp-kpi-bar {
    position: absolute; top: 0; left: 0; right: 0; height: 3px;
    border-radius: 16px 16px 0 0;
  }
  .hp-kpi-label {
    font-size: 11px; font-weight: 600; letter-spacing: .08em;
    text-transform: uppercase; color: var(--muted); margin-bottom: 8px;
  }
  .hp-kpi-value {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 28px; font-weight: 700; line-height: 1;
  }
  .hp-kpi-sub { font-size: 12px; color: var(--muted); margin-top: 6px; }

  
  .hp-filter-row {
    display: flex; align-items: flex-start; gap: 16px;
    flex-wrap: wrap; margin-bottom: 28px;
  }
  .hp-filter-group { display: flex; flex-direction: column; gap: 6px; }
  .hp-filter-label { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }

  
  .hp-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
  @media (max-width: 900px) { .hp-grid-2 { grid-template-columns: 1fr; } }

 
  .hp-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
    box-shadow: var(--card-glow);
  }
  .hp-card-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 15px; font-weight: 600; margin-bottom: 4px;
  }
  .hp-card-sub { font-size: 12px; color: var(--muted); margin-bottom: 20px; }
  .hp-divider { border: none; border-top: 1px solid var(--border); margin: 16px 0; }

  
  .fp-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 10px 0; border-bottom: 1px solid var(--border);
  }
  .fp-row:last-child { border-bottom: none; }
  .fp-label { font-size: 13px; color: var(--muted); }
  .fp-value { font-size: 14px; font-weight: 600; font-family: 'Space Grotesk', sans-serif; }


  .hp-progress-track {
    background: var(--surface2); border-radius: 999px; height: 6px;
    margin-top: 10px; overflow: hidden;
  }
  .hp-progress-fill {
    height: 100%; border-radius: 999px;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    transition: width .6s ease;
  }

  
  .goal-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px;
    margin-bottom: 14px;
    transition: border-color .2s;
  }
  .goal-card:hover { border-color: var(--accent); }
  .goal-title { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
  .goal-meta-row { display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 12px; }
  .goal-meta-item { display: flex; flex-direction: column; gap: 2px; }
  .goal-meta-label { font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); }
  .goal-meta-value { font-size: 13px; font-weight: 600; font-family: 'Space Grotesk', sans-serif; }
  .goal-badge {
    display: inline-block;
    padding: 2px 10px; border-radius: 999px;
    font-size: 11px; font-weight: 600; letter-spacing: .04em;
  }

  
  .hp-table-wrap .ant-table {
    background: transparent; color: var(--text);
  }
  .hp-table-wrap .ant-table-thead > tr > th {
    background: var(--surface2) !important;
    color: var(--muted) !important;
    font-size: 11px; font-weight: 600; text-transform: uppercase;
    letter-spacing: .06em; border-bottom: 1px solid var(--border) !important;
    padding: 10px 16px;
  }
  .hp-table-wrap .ant-table-tbody > tr > td {
    background: transparent !important;
    border-bottom: 1px solid var(--border) !important;
    color: var(--text); padding: 12px 16px;
  }
  .hp-table-wrap .ant-table-tbody > tr:hover > td {
    background: var(--surface2) !important;
  }


  .txn-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 10px;
    display: flex; flex-direction: column; gap: 6px;
  }
  .txn-card-top { display: flex; justify-content: space-between; align-items: center; }
  .txn-category { font-size: 13px; font-weight: 600; text-transform: capitalize; }
  .txn-badge {
    font-size: 11px; font-weight: 600;
    padding: 2px 8px; border-radius: 999px;
  }
  .txn-amount { font-family: 'Space Grotesk', sans-serif; font-size: 18px; font-weight: 700; }
  .txn-meta { font-size: 11px; color: var(--muted); }

 
  .btn-primary-hp {
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    color: #fff; border: none; border-radius: 10px;
    padding: 9px 18px; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: opacity .2s, transform .15s;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .btn-primary-hp:hover { opacity: .88; transform: translateY(-1px); }
  .btn-ghost-hp {
    background: var(--surface2); color: var(--text);
    border: 1px solid var(--border); border-radius: 10px;
    padding: 9px 16px; font-size: 13px; font-weight: 500;
    cursor: pointer; transition: border-color .2s;
  }
  .btn-ghost-hp:hover { border-color: var(--accent); }


  .section-header {
    display: flex; justify-content: space-between;
    align-items: center; margin-bottom: 20px;
  }

  
  .leak-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 12px; border-radius: 8px;
    background: rgba(239,68,68,.06); border: 1px solid rgba(239,68,68,.15);
    margin-bottom: 8px;
  }
  .leak-label { font-size: 12px; text-transform: capitalize; color: var(--muted); }
  .leak-value { font-size: 13px; font-weight: 600; color: var(--red); }
`;

// ── Helper ────────────────────────────────────────────────────────────────────
const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const getCategoryFromDescription = (description = "") => {
    const text = description.toLowerCase();
    if (["recharge", "electricity", "water", "internet", "wifi", "mobile bill", "bill"].some(k => text.includes(k))) return "bill";
    if (["pizza", "burger", "restaurant", "food", "lunch", "dinner", "breakfast"].some(k => text.includes(k))) return "food";
    if (["amazon", "flipkart", "shopping", "clothes", "mall"].some(k => text.includes(k))) return "shopping";
    if (["hospital", "medicine", "doctor", "checkup"].some(k => text.includes(k))) return "medical";
    if (text.includes("rent")) return "rent";
    if (text.includes("entertainment")) return "entertainment";
    if (text.includes("transport") || text.includes("travelling") || text.includes("travel") || text.includes("cab") || text.includes("uber") || text.includes("ola")) return "transport"
    if (["salary", "income"].some(k => text.includes(k))) return "salary";
    return "other";
};

const statusMeta = (months) => {
    if (months > 24) return { label: "Slow", color: "#ef4444", bg: "rgba(239,68,68,.12)" };
    if (months > 12) return { label: "Average", color: "#f59e0b", bg: "rgba(245,158,11,.12)" };
    return { label: "On Track", color: "#10b981", bg: "rgba(16,185,129,.12)" };
};


const formatDuration = (months) => {
    if (!isFinite(months) || months <= 0) return "—";
    if (months < 24) return `${months.toFixed(1)} mo`;
    const years = Math.floor(months / 12);
    const remMonths = Math.round(months % 12);
    return remMonths > 0 ? `${years}y ${remMonths}mo` : `${years}y`;
};

// ── Component ─────────────────────────────────────────────────────────────────
const HomePage = () => {
    const [transactionForm] = Form.useForm();
    const [goalForm] = Form.useForm();
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [allTransection, setAllTransaction] = useState([]);
    const [monthCompareTransactions, setMonthCompareTransactions] = useState([]);
    const [editable, setEditable] = useState(null);
    const [frequency, setFrequency] = useState("7");
    const [customRange, setCustomRange] = useState({ start: "", end: "" });
    const [autoSavings, setAutoSavings] = useState(null);
    const [goals, setGoals] = useState([]);
    const [showGoalModal, setShowGoalModal] = useState(false);
    const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);

    // ── Resize handler
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const fetchTransactions = useCallback(async () => {
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user?._id) return;
            const res = await api.post("/transections/get-transection", { userid: user._id, frequency });
            setAllTransaction(res.data);
        } catch {
            message.error("Failed to fetch transactions");
        } finally {
            setLoading(false);
        }
    }, [frequency]);

    
    const fetchMonthCompareTransactions = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user?._id) return;
            const res = await api.post("/transections/get-transection", { userid: user._id, frequency: "3650" });
            setMonthCompareTransactions(res.data);
        } catch (err) {
            console.error("Failed to fetch month-compare history:", err?.response?.data || err.message);
            
        }
    };

    
    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    
    useEffect(() => {
        fetchMonthCompareTransactions();
    }, []);

    // ── Goals
    const getGoals = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user?._id) return;
            const res = await api.post("/goals/get-goals", { userid: user._id });
            setGoals(res.data || []);
        } catch {
            console.error("Failed to fetch goals");
        }
    };

    useEffect(() => {
        getGoals();
    }, []);

    const { income: totalIncome, expense: totalExpense, balance } = calculateSummary(allTransection);

    const now = new Date();

    const currentMonthTransactions = (monthCompareTransactions || []).filter((t) => {
        const d = new Date(t.date);

        return (
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
        );
    });

    const {
        income: monthlyIncome,
        expense: monthlyExpense,
    } = calculateSummary(currentMonthTransactions);


    
    const periodDays = (() => {
        if (frequency === "7") return 7;
        if (frequency === "30") return 30;
        if (frequency === "365") return 365;
        if (frequency === "custom" && customRange.start && customRange.end) {
            const diff = Math.round(
                (new Date(customRange.end) - new Date(customRange.start)) / (1000 * 60 * 60 * 24)
            ) + 1; 
            return diff > 0 ? diff : 30;
        }
        return 30;
    })();

    const avgMonthlySaving = (() => {
        const source = monthCompareTransactions.length > 0 ? monthCompareTransactions : allTransection;
        if (source.length === 0) return normalizeToMonthly(balance, periodDays);
        return calculateAverageMonthlySaving(source);
    })();

    
    useEffect(() => {
        (async () => {
            try {
                if (monthlyIncome === 0 && monthlyExpense === 0) return;

                const monthlyIncomeForPlan = monthlyIncome;
                const monthlyExpenseForPlan = monthlyExpense;

                const res = await api.post("/smart-finance/calculate", {
                    income: monthlyIncomeForPlan,
                    expenses: monthlyExpenseForPlan
                });

                setAutoSavings(res.data.data);

            } catch (error) {
                console.log("AI finance error:", error);
            }
        })();
    }, [
        monthlyIncome,
        monthlyExpense,
        totalIncome,
        totalExpense,
    ]);
    
    const monthlyIncomeForLeaks = monthlyIncome;
    const CATS = Object.keys(INDIAN_BUDGET_ALLOCATION);
    const leakCategories = CATS.map(cat => {
        const monthlyAmount = roundMoney(
            sumCategoryExpenses(currentMonthTransactions, cat)
        );
        const budget = recommendedCategoryBudget(monthlyIncomeForLeaks, cat);
        const leakAmount = roundMoney(Math.max(monthlyAmount - budget, 0));
        return leakAmount > 0 ? { category: cat, leakAmount } : null;
    }).filter(Boolean).sort((a, b) => b.leakAmount - a.leakAmount);
    const totalLeak = leakCategories.reduce((a, i) => a + i.leakAmount, 0);

    
    const transactionWithBalance = calculateRunningBalances(allTransection).map(item => ({
        ...item,
        key: item._id,
    }));

    const applyCustomFilter = async () => {
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem("user"));
            const res = await api.post("/transections/get-transection", {
                userid: user._id,
                frequency: "custom",
                startDate: customRange.start,
                endDate: customRange.end
            });
            setAllTransaction(res.data);
        } catch {
            message.error("Custom filter failed");
        } finally {
            setLoading(false);
        }
    };

   
    const handleSubmit = async (values) => {
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem('user'));
            const payload = { ...values, category: getCategoryFromDescription(values.description), userid: user._id };
            if (editable) {
                await api.put(`/transections/edit-transection/${editable._id}`, payload);
                message.success("Transaction updated");
            } else {
                await api.post("/transections/add-transection", payload);
                message.success("Transaction added");
            }
            await fetchTransactions();
            await fetchMonthCompareTransactions();
            setShowModal(false);
            setEditable(null);
            transactionForm.resetFields();
        } catch {
            message.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // ── Add goal
    const addGoalHandler = async (values) => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));

            const payload = {
                userid: user._id,
                title: values.title,
                targetAmount: Number(values.targetAmount),

                monthlySaving: Math.round(avgMonthlySaving)
            };

            console.log("Sending Goal:", payload);

            await api.post("/goals/add-goal", payload);

            message.success("Goal added");

            setShowGoalModal(false);
            goalForm.resetFields();

            getGoals();

        } catch (error) {
            console.log("ADD GOAL ERROR:", error.response?.data || error.message);
            message.error("Failed to add goal");
        }
    };
    // ── Table columns
    const columns = [
        {
            title: "Date", dataIndex: "date",
            render: t => <span style={{ fontSize: 13, color: "var(--muted)" }}>{moment(t).format("DD MMM YYYY")}</span>
        },
        {
            title: "Amount", dataIndex: "amount",
            render: (amount, record) => (
                <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: record.type === "income" ? "var(--green)" : "var(--red)" }}>
                    {record.type === "income" ? `+ ${fmt(amount)}` : `- ${fmt(amount)}`}
                </span>
            )
        },
        {
            title: "Type",
            dataIndex: "type",
            key: "type",
            render: (type) => (
                <span
                    className="txn-badge"
                    style={{
                        background: type === "income" ? "rgba(16,185,129,.12)" : "rgba(239,68,68,.12)",
                        color: "var(--text)",
                        padding: "4px 8px",
                        borderRadius: "999px",
                        display: "inline-flex",
                        alignItems: "center",
                        fontSize: "12px"
                    }}
                >
                    {type === "income" ? (
                        <>
                            <span style={{ color: "var(--green)", marginRight: 4 }}>▲</span> Credit
                        </>
                    ) : (
                        <>
                            <span style={{ color: "var(--red)", marginRight: 4 }}>▼</span> Debit
                        </>
                    )}
                </span>
            ),
        },
        {
            title: "Category", dataIndex: "category",
            render: v => <span style={{ textTransform: "capitalize", fontSize: 13 }}>{v || "—"}</span>
        },
        {
            title: "Balance", dataIndex: "balance",
            render: v => (
                <strong style={{ fontFamily: "'Space Grotesk',sans-serif", color: v >= 0 ? "var(--green)" : "var(--red)" }}>
                    {v >= 0 ? fmt(v) : `- ${fmt(Math.abs(v))}`}
                </strong>
            )
        }
    ];

    return (
        <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
            <Layout>
                <style>{CSS}</style>
                {loading && <Spinner />}

                <div className="hp-root">

                    {/* ── Top bar ── */}
                    <div className="hp-topbar">
                        <span className="hp-topbar-title">Finance Dashboard</span>
                        <div className="hp-topbar-right">
                            <button className="btn-primary-hp" onClick={() => { setEditable(null); setShowModal(true); }}>
                                + Add Transaction
                            </button>
                            <button className="btn-ghost-hp" onClick={() => setShowGoalModal(true)}>
                                + Goal
                            </button>
                        </div>
                    </div>

                    {/* ── KPI strip ── */}
                    <div className="hp-kpi-strip">
                        <div className="hp-kpi">
                            <div className="hp-kpi-bar" style={{ background: "linear-gradient(90deg,#10b981,#34d399)" }} />
                            <div className="hp-kpi-label">Total Income</div>
                            <div className="hp-kpi-value" style={{ color: "var(--green)" }}>{fmt(totalIncome)}</div>
                            <div className="hp-kpi-sub">{allTransection.filter(t => t.type === "income").length} income entries</div>
                        </div>
                        <div className="hp-kpi">
                            <div className="hp-kpi-bar" style={{ background: "linear-gradient(90deg,#ef4444,#f87171)" }} />
                            <div className="hp-kpi-label">Total Expense</div>
                            <div className="hp-kpi-value" style={{ color: "var(--red)" }}>{fmt(totalExpense)}</div>
                            <div className="hp-kpi-sub">{allTransection.filter(t => t.type === "expense").length} expense entries</div>
                        </div>
                        <div className="hp-kpi">
                            <div className="hp-kpi-bar" style={{ background: "linear-gradient(90deg,#3b82f6,#6366f1)" }} />
                            <div className="hp-kpi-label">Net Balance</div>
                            <div className="hp-kpi-value" style={{ color: balance >= 0 ? "var(--text)" : "var(--red)" }}>{fmt(balance)}</div>
                            <div className="hp-kpi-sub">
                                {totalIncome > 0
                                    ? `${calculateSavingsRate(totalIncome, balance)}% of income saved`
                                    : "No income yet"}
                            </div>
                        </div>
                    </div>

                    {/* ── Filter row ── */}
                    <div className="hp-filter-row">
                        <div className="hp-filter-group">
                            <span className="hp-filter-label">Time Range</span>
                            <Select className="hp-select" value={frequency} onChange={setFrequency} style={{ minWidth: 170 }}>
                                <Select.Option value="7">Last 7 days</Select.Option>
                                <Select.Option value="30">Last 30 days</Select.Option>
                                <Select.Option value="365">Last year</Select.Option>
                                <Select.Option value="custom">Custom range</Select.Option>
                            </Select>
                        </div>
                        {frequency === "custom" && (
                            <div className="hp-filter-group">
                                <span className="hp-filter-label">From → To</span>
                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                    <input
                                        type="date"
                                        style={{
                                            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8,
                                            padding: "6px 10px", color: "var(--text)", fontSize: 13
                                        }}
                                        onChange={e => setCustomRange(r => ({ ...r, start: e.target.value }))}
                                    />
                                    <span style={{ color: "var(--muted)" }}>→</span>
                                    <input
                                        type="date"
                                        style={{
                                            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8,
                                            padding: "6px 10px", color: "var(--text)", fontSize: 13
                                        }}
                                        onChange={e => setCustomRange(r => ({ ...r, end: e.target.value }))}
                                    />
                                    <button className="btn-primary-hp" onClick={applyCustomFilter}>Apply</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Analytics ── */}
                    <div style={{ marginBottom: "24px" }}>
                        <Analytics
                            allTransection={allTransection}
                            totalIncome={totalIncome}
                            totalExpense={totalExpense}
                            periodDays={periodDays}
                            monthCompareTransactions={monthCompareTransactions}
                        />
                    </div>

                    {/* ── Auto Finance + Goal Tracker ── */}
                    {autoSavings && (
                        <div className="hp-grid-2">
                            {/* Financial Plan */}
                            <div className="hp-card">

                                <div className="hp-card-title">
                                    Auto Financial Plan
                                </div>

                                <div className="hp-card-sub">
                                    AI divided your monthly-equivalent income automatically
                                </div>


                                <div className="fp-row">
                                    <span className="fp-label">
                                        Monthly Income
                                    </span>

                                    <span className="fp-value"
                                        style={{ color: "var(--green)" }}
                                    >
                                        {fmt(autoSavings.income)}
                                    </span>
                                </div>


                                <hr />


                                <h5>
                                    AI Money Allocation
                                </h5>

                                <div className="fp-row">
                                    <span className="fp-label">
                                        Actual Spending
                                    </span>

                                    <span className="fp-value">
                                        {fmt(autoSavings.expenses)}
                                    </span>
                                </div>

                                <div className="fp-row">
                                    <span className="fp-label">
                                        Savings Budget
                                    </span>

                                    <span className="fp-value"
                                        style={{ color: "var(--accent)" }}
                                    >
                                        {fmt(autoSavings.savingsAmount)}
                                    </span>
                                </div>


                                <div className="fp-row">
                                    <span className="fp-label">
                                        Emergency Fund (20%)
                                    </span>

                                    <span className="fp-value"
                                        style={{ color: "var(--amber)" }}
                                    >
                                        {fmt(autoSavings.emergencyFund)}
                                    </span>
                                </div>

                                <div className="fp-row">
                                    <span className="fp-label">
                                        Future Savings (30%)
                                    </span>

                                    <span
                                        className="fp-value"
                                        style={{ color: "var(--accent2)" }}
                                    >
                                        {fmt(autoSavings.futureSavings)}
                                    </span>
                                </div>

                                <div className="fp-row">
                                    <span className="fp-label">
                                        Goal Savings (50%)
                                    </span>

                                    <span
                                        className="fp-value"
                                        style={{ color: "var(--green)" }}
                                    >
                                        {fmt(autoSavings.goalSavings)}
                                    </span>
                                </div>

                                <div className="hp-progress-track">

                                    <div
                                        className="hp-progress-fill"
                                        style={{
                                            width: `${autoSavings.savingsRate}%`
                                        }}
                                    />

                                </div>

                               <p style={{ marginTop: 10, fontSize: 13 }}>
                                    Your AI plan:
                                    Save {autoSavings.savingsRate}% first,
                                    then use the remaining amount safely.
                                </p>

                            </div>
                            {/* ── Goal Achievement ── */}
                            {goals.length > 0 && (
                                <div className="hp-card" style={{ marginBottom: 24 }}>
                                    <div className="section-header">
                                        <div>
                                            <div className="hp-card-title">Goal Tracker</div>
                                            <div className="hp-card-sub">Based on your average monthly savings — not affected by the Time Range filter above</div>
                                        </div>
                                        <button className="btn-ghost-hp" onClick={() => setShowGoalModal(true)}>+ Add Goal</button>
                                    </div>
                                    {goals.map(goal => {

                                        
                                        const monthlySaving = autoSavings?.goalSavings || 0;
                                        const optimizedSaving =
                                            monthlySaving + (totalLeak || 0);
                                        const currentMonths = monthlySaving > 0 ? goal.targetAmount / monthlySaving : 0;
                                        const optimizedMonths = optimizedSaving > 0 ? goal.targetAmount / optimizedSaving : 0;
                                        const monthsSaved = currentMonths - optimizedMonths;
                                        const sm = statusMeta(currentMonths);
                                        const progress = currentMonths > 0 ? Math.min((optimizedMonths / currentMonths) * 100, 100) : 0;

                                        return (
                                            <div className="goal-card" key={goal._id}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                                    <div className="goal-title">{goal.title}</div>
                                                    <span className="goal-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
                                                </div>
                                                <div className="goal-meta-row">
                                                    <div className="goal-meta-item">
                                                        <span className="goal-meta-label">Target</span>
                                                        <span className="goal-meta-value">{fmt(goal.targetAmount)}</span>
                                                    </div>
                                                    <div className="goal-meta-item">
                                                        <span className="goal-meta-label">Monthly saving</span>
                                                        <span className="goal-meta-value" style={{ color: "var(--accent)" }}>{fmt(monthlySaving)}/mo</span>
                                                    </div>
                                                    <div className="goal-meta-item">
                                                        <span className="goal-meta-label">Current plan</span>
                                                        <span className="goal-meta-value">{formatDuration(currentMonths)}</span>
                                                    </div>
                                                    <div className="goal-meta-item">
                                                        <span className="goal-meta-label">Optimized plan</span>
                                                        <span className="goal-meta-value" style={{ color: "var(--green)" }}>{formatDuration(optimizedMonths)}</span>
                                                    </div>
                                                    <div className="goal-meta-item">
                                                        <span className="goal-meta-label">Time saved</span>
                                                        <span className="goal-meta-value" style={{ color: "var(--accent2)" }}>{formatDuration(monthsSaved)}</span>
                                                    </div>
                                                </div>
                                                <div className="hp-progress-track">
                                                    <div className="hp-progress-fill" style={{ width: `${progress}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}



                    {/* ── Ledger Data Table / Mobile Card Layout ── */}
                    <div className="hp-card hp-table-wrap">
                        <div className="hp-card-title" style={{ marginBottom: 16 }}>Transactions History</div>
                        {isMobile ? (
                            <div>
                                {transactionWithBalance.map(t => (
                                    <div className="txn-card" key={t._id}>
                                        <div className="txn-card-top">
                                            <span className="txn-category">{t.category || 'Other'}</span>
                                            <span className="txn-amount" style={{ color: t.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                                                {t.type === 'income' ? `+${fmt(t.amount)}` : `-${fmt(t.amount)}`}
                                            </span>
                                        </div>
                                        <div className="txn-meta">
                                            {moment(t.date).format("DD MMM YYYY")} | Balance: {fmt(t.balance)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Table
                                columns={columns}
                                dataSource={transactionWithBalance}
                                pagination={{ pageSize: 10 }}
                            />
                        )}
                    </div>

                    {/* ── Add/Edit Transaction Modal ── */}
                    <Modal
                        title={editable ? "Edit Transaction" : "Add Transaction"}
                        open={showModal}
                        onCancel={() => { setShowModal(false); setEditable(null); }}
                        footer={null}
                        className="dark-modal"
                    >
                        <Form form={transactionForm} layout="vertical" onFinish={handleSubmit} initialValues={editable || {}}>
                            <Form.Item label="Amount" name="amount" rules={[{ required: true, message: "Please input amount" }]}>
                                <Input type="number" placeholder="Enter amount" />
                            </Form.Item>
                            <Form.Item label="Type" name="type" rules={[{ required: true, message: "Please select type" }]}>
                                <Select placeholder="Select type">
                                    <Select.Option value="income">Income (Credit)</Select.Option>
                                    <Select.Option value="expense">Expense (Debit)</Select.Option>
                                </Select>
                            </Form.Item>
                            <Form.Item label="Description" name="description" rules={[{ required: true, message: "Please add a description" }]}>
                                <Input placeholder="e.g. Amazon shopping, Room rent..." />
                            </Form.Item>
                            <Form.Item label="Date" name="date" rules={[{ required: true, message: "Please pick a date" }]}>
                                <Input type="date" />
                            </Form.Item>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
                                <button type="button" className="btn-ghost-hp" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary-hp">Save</button>
                            </div>
                        </Form>
                    </Modal>

                    {/* ── Add Goal Modal ── */}
                    <Modal
                        title="Create New Saving Goal"
                        open={showGoalModal}
                        onCancel={() => setShowGoalModal(false)}
                        footer={null}
                        className="dark-modal"
                    >
                        <Form form={goalForm} layout="vertical" onFinish={addGoalHandler}>
                            <Form.Item label="Goal Title" name="title" rules={[{ required: true, message: "Please name your goal" }]}>
                                <Input placeholder="e.g. Buy Macbook Pro, Emergency Buffer" />
                            </Form.Item>
                            <Form.Item label="Target Amount (INR)" name="targetAmount" rules={[{ required: true, message: "Please set target allocation" }]}>
                                <Input type="number" placeholder="e.g. 150000" />
                            </Form.Item>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
                                <button type="button" className="btn-ghost-hp" onClick={() => setShowGoalModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary-hp">Create Goal</button>
                            </div>
                        </Form>
                    </Modal>

                </div>
            </Layout>
        </ConfigProvider>
    );
};

export default HomePage;