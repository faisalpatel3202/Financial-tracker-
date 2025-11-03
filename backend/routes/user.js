const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ✅ Get user profile
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error loading profile" });
  }
});

// ✅ Update profile (name, email, phone)
router.put("/:id", async (req, res) => {
  const { username, email, phone } = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { username, email, phone },
      { new: true }
    ).select("-password");

    res.json({ message: "Profile updated", user: updatedUser });

  } catch (err) {
    res.status(500).json({ message: "Failed to update profile" });
  }
});

// ✅ Update password
router.put("/:id/password", async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.params.id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is wrong" });

    const hashed = await bcrypt.hash(newPassword, 10);

    user.password = hashed;
    await user.save();

    res.json({ message: "Password updated successfully" });

  } catch (err) {
    res.status(500).json({ message: "Failed to update password" });
  }
});

module.exports = router;
