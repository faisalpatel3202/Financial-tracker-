const express = require("express");
const router = express.Router();
const Transaction = require("../models/transaction");

// ✅ ADD NEW TRANSACTION
router.post("/add", async (req, res) => {
  try {
    const { userId, type, amount, category, description, date } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId required" });
    }

    const newTransaction = new Transaction({
      userId,
      type,
      amount,
      category,
      description,
      date: date || new Date()
    });

    await newTransaction.save();

    res.json({ message: "Transaction added successfully" });

  } catch (err) {
    console.error("Add transaction error:", err);
    res.status(500).json({ message: "Failed to add transaction" });
  }
});

// ✅ GET ALL TRANSACTIONS FOR A USER
router.get("/:userId", async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.params.userId })
      .sort({ date: -1 });

    res.json(transactions);

  } catch (err) {
    console.error("Fetch transactions error:", err);
    res.status(500).json({ message: "Error loading transactions" });
  }
});

module.exports = router;
