const mongoose = require("mongoose");

const AlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  fromCurrency: {
    type: String,
    required: true,
    uppercase: true,
  },
  toCurrency: {
    type: String,
    required: true,
    uppercase: true,
  },
  condition: {
    type: String,
    enum: ["above", "below"],
    required: true,
  },
  targetRate: {
    type: Number,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Alert", AlertSchema);
