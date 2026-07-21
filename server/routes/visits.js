const express = require("express");
const router = express.Router();
const Visit = require("../models/Visit");

// @route   POST /api/visits/track
// @desc    Record a page visit from the frontend
// @access  Public
router.post("/track", async (req, res) => {
  try {
    const { page, referrer } = req.body;

    // Get the real IP (works behind proxies like Vercel/Render)
    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.socket?.remoteAddress ||
      "unknown";

    const userAgent = req.headers["user-agent"] || "unknown";

    const visit = new Visit({
      ip,
      userAgent,
      page: page || "/",
      referrer: referrer || req.headers["referer"] || "direct",
    });

    await visit.save();
    res.json({ success: true });
  } catch (err) {
    // Don't crash the frontend — silently absorb errors
    console.error("Visit tracking error:", err.message);
    res.status(500).json({ success: false });
  }
});

// @route   GET /api/visits/stats
// @desc    Get visit statistics summary
// @access  Public (consider adding auth for production)
router.get("/stats", async (req, res) => {
  try {
    const totalVisits = await Visit.countDocuments();

    // Visits in last 24 hours
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const visitsToday = await Visit.countDocuments({ visitedAt: { $gte: yesterday } });

    // Visits in last 7 days
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const visitsThisWeek = await Visit.countDocuments({ visitedAt: { $gte: lastWeek } });

    // Top pages visited
    const topPages = await Visit.aggregate([
      { $group: { _id: "$page", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // Most recent 20 visits
    const recentVisits = await Visit.find()
      .sort({ visitedAt: -1 })
      .limit(20)
      .select("ip page referrer visitedAt userAgent -_id");

    res.json({
      totalVisits,
      visitsToday,
      visitsThisWeek,
      topPages,
      recentVisits,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
