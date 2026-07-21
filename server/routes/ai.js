const express = require("express");
const router = express.Router();

// A list of fun custom advisor personas or responses depending on keywords
const getAIResponse = (message, rates = {}) => {
  const msg = message.toLowerCase();
  
  // Basic currency symbols lookup
  const currencies = ["USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF"];
  let matchedCurrencies = currencies.filter(c => msg.includes(c.toLowerCase()));
  
  if (matchedCurrencies.length === 0) {
    if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
      return "Hello! I am your AI Financial Clock Assistant. 🕒💱 I can analyze market trends, answer currency-related questions, and help you evaluate exchange rates. Try asking me something like: 'Is it a good time to sell USD for EUR?'";
    }
    if (msg.includes("time") || msg.includes("clock")) {
      return "Time is money! ⏳ Keeping track of international market opening hours (like London, New York, and Tokyo sessions) is crucial for capturing optimal exchange rate swings. Ask me about currency pairs for direct financial advice.";
    }
    return "I received your query! As your AI financial analyst, I recommend checking currency pair strengths. Try specifying two currencies, e.g. 'Is now a good time to buy EUR with INR?'";
  }

  // If we have currency context
  const primary = matchedCurrencies[0].toUpperCase();
  const secondary = matchedCurrencies[1] ? matchedCurrencies[1].toUpperCase() : (primary === "USD" ? "INR" : "USD");

  const rateVal = rates[secondary] || 1.0;
  
  if (msg.includes("good time") || msg.includes("buy") || msg.includes("sell") || msg.includes("convert") || msg.includes("forecast")) {
    // Generate a contextual recommendation based on a deterministic hash of the pair
    const pairString = `${primary}${secondary}`;
    let hash = 0;
    for (let i = 0; i < pairString.length; i++) {
      hash = pairString.charCodeAt(i) + ((hash << 5) - hash);
    }
    const score = Math.abs(hash % 100); // 0 to 99
    
    let recommendation = "";
    let sentiment = "";
    let color = "";
    
    if (score < 40) {
      recommendation = `Strong BUY for ${primary} relative to ${secondary}`;
      sentiment = `Market indicators show ${primary} is currently oversold against ${secondary}. Technical support levels are holding firm, indicating a bullish rebound is likely in the short-term.`;
      color = "emerald";
    } else if (score < 70) {
      recommendation = `HOLD / Neutral on ${primary}/${secondary}`;
      sentiment = `The ${primary}/${secondary} pair is trading inside a tight consolidation pattern. Volume is steady, and there are no major immediate catalysts. We suggest waiting for a breakout.`;
      color = "yellow";
    } else {
      recommendation = `SELL / Take Profit on ${primary}`;
      sentiment = `Our indicators suggest ${primary} has reached an overbought territory relative to ${secondary}. Profit-taking is starting to emerge near psychological resistance markers. Recommending converting into ${secondary} to secure gains.`;
      color = "rose";
    }

    return `### **AI Market Advisory: ${primary}/${secondary}**
    
**Recommendation:** **${recommendation}**
**Sentiment Analysis:** ${sentiment}

**Technical Breakdown:**
- **RSI (14):** ${Math.floor(30 + (score % 45))} (Neutral-Balanced)
- **Moving Average Convergence Divergence (MACD):** ${score > 50 ? "Slightly Bearish Divergence" : "Slightly Bullish Crossover"}
- **Suggested Target Rate:** ${(rateVal * (1 + (score - 50) / 1000)).toFixed(4)} ${secondary}

*Disclaimer: AI-generated advisory for simulation. Please perform independent research before executing large conversions.*`;
  }

  return `### **Currency Highlight: ${primary}**

Here's my AI perspective on **${primary}**:
- Currently trading in active ranges against global counterparts.
- Primary influences include interest rate announcements, inflation reports, and international trade balances.
- If you convert ${primary} to other currencies like ${secondary}, make sure to set up **Price Alerts** in our dashboard to get notified of optimal rates!

Is there a specific trade or conversion query you want me to evaluate for **${primary}/${secondary}**?`;
};

// @route   POST /api/ai/chat
// @desc    Analyze prompt and return chatbot response
// @access  Public (or Private optionally)
router.post("/chat", (req, res) => {
  const { message, rates } = req.body;

  if (!message) {
    return res.status(400).json({ msg: "Please enter a message" });
  }

  try {
    const reply = getAIResponse(message, rates);
    res.json({ reply });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/ai/forecast/:from/:to
// @desc    Get custom forecast stats
// @access  Public
router.get("/forecast/:from/:to", (req, res) => {
  const from = req.params.from.toUpperCase();
  const to = req.params.to.toUpperCase();

  try {
    // Generate deterministic mockup metrics for the specific currency pair
    const pairString = `${from}${to}`;
    let hash = 0;
    for (let i = 0; i < pairString.length; i++) {
      hash = pairString.charCodeAt(i) + ((hash << 5) - hash);
    }
    const seed = Math.abs(hash);
    
    const rsi = Math.floor(25 + (seed % 55));
    let sentiment = "Neutral";
    let signal = "HOLD";
    if (rsi < 35) {
      sentiment = "Bullish (Oversold)";
      signal = "BUY";
    } else if (rsi > 65) {
      sentiment = "Bearish (Overbought)";
      signal = "SELL";
    }

    const volatility = (0.5 + (seed % 15) / 10).toFixed(2) + "%";
    const support1 = 0.985;
    const resistance1 = 1.015;

    // Construct high-value technical indicators array
    const indicators = [
      { name: "Relative Strength Index (RSI)", value: rsi, status: rsi < 35 ? "Oversold" : rsi > 65 ? "Overbought" : "Neutral" },
      { name: "MACD (12, 26)", value: (seed % 2 === 0) ? "Bullish Crossover" : "Bearish Crossover", status: (seed % 2 === 0) ? "Buy" : "Sell" },
      { name: "Stochastic Oscillator", value: Math.floor(10 + (seed % 80)), status: "Neutral" },
      { name: "Simple Moving Average (20)", value: "Bullish Trend", status: "Buy" },
    ];

    res.json({
      pair: `${from}/${to}`,
      sentiment,
      signal,
      volatility,
      rsi,
      pivotPoints: {
        support: support1,
        resistance: resistance1,
      },
      indicators,
      summary: `The ${from} is exhibiting a ${sentiment.toLowerCase()} posture against the ${to}. Volatility is currently clocked at ${volatility}. Based on current momentum vectors, a ${signal} signal is issued for near-term traders.`
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error in AI forecast");
  }
});

module.exports = router;
