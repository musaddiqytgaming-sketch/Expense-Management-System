import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Analytics from '../components/Analytics';
import { calculateSummary } from '../utils/finance';

const Dashboard = () => {
  
  const [allTransactions, setAllTransactions] = useState([]);
  const [incomeTotal, setIncomeTotal] = useState(0);
  const [expenseTotal, setExpenseTotal] = useState(0);

  useEffect(() => {
    
    const savedTransactions = JSON.parse(localStorage.getItem('transactions')) || [];
    
    const { income, expense } = calculateSummary(savedTransactions);

    setAllTransactions(savedTransactions);
    setIncomeTotal(income);
    setExpenseTotal(expense);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#060913' }}>
      <Header />

      <main style={{ flex: 1, padding: '24px' }}>
        
        {/* 4. PASS THE THREE REQUIRED ATTRIBUTES HERE */}
        <Analytics 
          allTransection={allTransactions} 
          totalIncome={incomeTotal} 
          totalExpense={expenseTotal} 
        />

      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;