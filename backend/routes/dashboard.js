const express = require("express");
const router = express.Router();
const Transaction = require("../models/transaction");

// ✅ SUMMARY route (income, expense, balance)
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const transactions = await Transaction.find({ userId });

    const totalIncome = transactions
      .filter(t => t.type === "Income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === "Expense")
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpenses;

    res.json({ totalIncome, totalExpenses, balance });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Summary load error" });
  }
});

// ✅ CHART route (monthly income/expense + pie breakdown)
router.get("/:userId/charts", async (req, res) => {
  const { userId } = req.params;

  try {
    const transactions = await Transaction.find({ userId });

    const labels = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

    const incomeData = Array(12).fill(0);
    const expenseData = Array(12).fill(0);

    transactions.forEach(t => {
      const monthIndex = new Date(t.date).getMonth();
      if (t.type === "Income") incomeData[monthIndex] += t.amount;
      if (t.type === "Expense") expenseData[monthIndex] += t.amount;
    });

    // ✅ Expense category totals (for pie)
    const categoryTotals = {};

    transactions.forEach(t => {
      if (t.type === "Expense") {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    res.json({
      labels,
      incomeData,
      expenseData,
      expenseCategories: Object.keys(categoryTotals),
      expenseValues: Object.values(categoryTotals)
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Chart data error" });
  }
});

module.exports = router;
