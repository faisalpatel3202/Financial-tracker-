const express = require("express");
const router = express.Router();
const Transaction = require("../models/transaction");

// ✅ FULL REPORT DATA
router.get("/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;

    const transactions = await Transaction.find({ userId }).sort({ date: -1 });

    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthlyIncome = Array(12).fill(0);
    const monthlyExpense = Array(12).fill(0);

    // monthly totals
    transactions.forEach((t) => {
      const m = new Date(t.date).getMonth();
      if (t.type === "Income") monthlyIncome[m] += t.amount;
      if (t.type === "Expense") monthlyExpense[m] += t.amount;
    });

    // category totals
    const categoryTotals = {};
    transactions.forEach((t) => {
      if (t.type === "Expense") {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    res.json({
      transactions,
      monthlyLabels: months,
      monthlyIncome,
      monthlyExpense,
      categoryLabels: Object.keys(categoryTotals),
      categoryValues: Object.values(categoryTotals),
    });

  } catch (err) {
    console.error("Reports error:", err);
    res.status(500).json({ message: "Error loading reports" });
  }
});

module.exports = router;
