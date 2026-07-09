const { normalizeAmount, roundMoney, RECOMMENDED_SAVINGS_RATE, savingsRateHealth } = require('../utils/finance');

const calculateAutoSavings = ({ income, expenses }) => {
    
    const incomeAmount = Math.max(0, normalizeAmount(income));
    const expenseAmount = Math.max(0, normalizeAmount(expenses));

    const netAmount = incomeAmount - expenseAmount;

    const expenseRatio = incomeAmount > 0 ? expenseAmount / incomeAmount : 0;

    
    const savingsRate = incomeAmount > 0
        ? Number(((netAmount / incomeAmount) * 100).toFixed(1))
        : 0;

    
    const savingsAmount = roundMoney(Math.max(0, netAmount));

    
    const spendingLimit = roundMoney(incomeAmount * (1 - RECOMMENDED_SAVINGS_RATE));

    
    const emergencyFund = roundMoney(savingsAmount * 0.2);
    const futureSavings = roundMoney(savingsAmount * 0.3);
    const goalSavings = roundMoney(savingsAmount * 0.5);

    let alert = '';
    if (netAmount < 0) {
        alert = 'You are spending more than you earn. Cut expenses to avoid debt.';
    } else if (expenseRatio > 0.85) {
        alert = 'You are overspending. Reduce expenses immediately.';
    } else if (savingsRate < RECOMMENDED_SAVINGS_RATE * 100) {
        alert = 'Try to save at least 20% of income for long-term stability.';
    }

    
    const { label: status } = savingsRateHealth(savingsRate);

    const recommendedSaving = roundMoney(incomeAmount * RECOMMENDED_SAVINGS_RATE);
    const savingGap = Math.max(0, recommendedSaving - savingsAmount);

    return {
        income: roundMoney(incomeAmount),
        expenses: roundMoney(expenseAmount),
        savingsAmount,
        emergencyFund,
        futureSavings,
        goalSavings,
        spendingLimit,
        recommendedSaving,
        savingGap,
        savingsRate,
        alert,
        status,
    };
};

module.exports = calculateAutoSavings;