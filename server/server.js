const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

// Keep server alive even if MongoDB is unreachable
process.on("unhandledRejection", (err) => {
  console.error("⚠️  Unhandled Rejection (non-fatal):", err.message);
});
process.on("uncaughtException", (err) => {
  console.error("⚠️  Uncaught Exception (non-fatal):", err.message);
});

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/user", require("./routes/user"));
app.use("/api/ai", require("./routes/ai"));
app.use("/api/visits", require("./routes/visits"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Clock Backend Running 🚀",
    endpoints: {
      health: "GET /",
      forecast: "GET /api/ai/forecast/:from/:to",
      chat: "POST /api/ai/chat",
      visitorStats: "GET /api/visits/stats",
      trackVisit: "POST /api/visits/track",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
    },
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📊 Visit stats: http://localhost:${PORT}/api/visits/stats`);
  console.log(`🤖 AI forecast: http://localhost:${PORT}/api/ai/forecast/USD/INR`);
});