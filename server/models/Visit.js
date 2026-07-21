const mongoose = require("mongoose");

const VisitSchema = new mongoose.Schema({
  ip: {
    type: String,
    default: "unknown",
  },
  userAgent: {
    type: String,
    default: "unknown",
  },
  page: {
    type: String,
    default: "/",
  },
  referrer: {
    type: String,
    default: "direct",
  },
  country: {
    type: String,
    default: "unknown",
  },
  visitedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Visit", VisitSchema);
