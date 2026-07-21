const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Favorite = require("../models/Favorite");
const Alert = require("../models/Alert");

// --- Favorites Routes ---

// @route   GET /api/user/favorites
// @desc    Get user's favorite currency pairs
// @access  Private
router.get("/favorites", auth, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(favorites);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/user/favorites
// @desc    Add a favorite currency pair
// @access  Private
router.post("/favorites", auth, async (req, res) => {
  const { fromCurrency, toCurrency } = req.body;

  try {
    if (!fromCurrency || !toCurrency) {
      return res.status(400).json({ msg: "Please specify both currencies" });
    }

    const upFrom = fromCurrency.toUpperCase();
    const upTo = toCurrency.toUpperCase();

    // Check if already exists
    let favorite = await Favorite.findOne({
      user: req.user.id,
      fromCurrency: upFrom,
      toCurrency: upTo,
    });

    if (favorite) {
      return res.status(400).json({ msg: "This pair is already in your favorites" });
    }

    favorite = new Favorite({
      user: req.user.id,
      fromCurrency: upFrom,
      toCurrency: upTo,
    });

    await favorite.save();
    res.json(favorite);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   DELETE /api/user/favorites/:id
// @desc    Remove a favorite currency pair
// @access  Private
router.delete("/favorites/:id", auth, async (req, res) => {
  try {
    const favorite = await Favorite.findById(req.params.id);

    if (!favorite) {
      return res.status(404).json({ msg: "Favorite pair not found" });
    }

    // Verify ownership
    if (favorite.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    await Favorite.deleteOne({ _id: req.params.id });
    res.json({ msg: "Removed from favorites" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});


// --- Alerts Routes ---

// @route   GET /api/user/alerts
// @desc    Get user's alerts
// @access  Private
router.get("/alerts", auth, async (req, res) => {
  try {
    const alerts = await Alert.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/user/alerts
// @desc    Create an alert
// @access  Private
router.post("/alerts", auth, async (req, res) => {
  const { fromCurrency, toCurrency, condition, targetRate } = req.body;

  try {
    if (!fromCurrency || !toCurrency || !condition || !targetRate) {
      return res.status(400).json({ msg: "Please enter all fields" });
    }

    if (condition !== "above" && condition !== "below") {
      return res.status(400).json({ msg: "Condition must be 'above' or 'below'" });
    }

    const alert = new Alert({
      user: req.user.id,
      fromCurrency: fromCurrency.toUpperCase(),
      toCurrency: toCurrency.toUpperCase(),
      condition,
      targetRate: parseFloat(targetRate),
    });

    await alert.save();
    res.json(alert);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   DELETE /api/user/alerts/:id
// @desc    Delete an alert
// @access  Private
router.delete("/alerts/:id", auth, async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ msg: "Alert not found" });
    }

    // Verify ownership
    if (alert.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    await Alert.deleteOne({ _id: req.params.id });
    res.json({ msg: "Alert deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
