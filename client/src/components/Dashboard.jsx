import React, { useState, useEffect } from "react";
import axios from "axios";
import { StarIcon, SwapIcon, ClockIcon, GlobeIcon, PlusIcon, TrashIcon } from "./Icons";
import { API_URL } from "../config";

export default function Dashboard({ user, token, rates, onFavoriteAdded }) {
  // Time States
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [greeting, setGreeting] = useState("");
  
  // World Clocks list (loaded from localStorage so it persists per browser session)
  const [worldClocks, setWorldClocks] = useState(() => {
    const saved = localStorage.getItem("worldClocks");
    return saved ? JSON.parse(saved) : [
      { name: "New York", timezone: "America/New_York" },
      { name: "London", timezone: "Europe/London" },
      { name: "Tokyo", timezone: "Asia/Tokyo" }
    ];
  });
  const [selectedTz, setSelectedTz] = useState("America/New_York");
  const [customTzName, setCustomTzName] = useState("New York");

  // Currency Converter States
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [result, setResult] = useState("");
  const [convertRate, setConvertRate] = useState(0);

  // Sparkline data for rates
  const [chartData, setChartData] = useState([]);

  // Timezones definitions for list
  const timezoneOptions = [
    { name: "London (GMT/BST)", value: "Europe/London" },
    { name: "New York (EST/EDT)", value: "America/New_York" },
    { name: "Tokyo (JST)", value: "Asia/Tokyo" },
    { name: "Sydney (AEST/AEDT)", value: "Australia/Sydney" },
    { name: "Paris (CET/CEST)", value: "Europe/Paris" },
    { name: "Singapore (SGT)", value: "Asia/Singapore" },
    { name: "Dubai (GST)", value: "Asia/Dubai" },
    { name: "Mumbai (IST)", value: "Asia/Kolkata" },
  ];

  // Update Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        })
      );
      setDate(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        })
      );
      const hour = now.getHours();
      if (hour < 12) setGreeting("☀️ Good Morning");
      else if (hour < 18) setGreeting("🌤️ Good Afternoon");
      else setGreeting("🌙 Good Evening");
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Save world clocks to localstorage
  useEffect(() => {
    localStorage.setItem("worldClocks", JSON.stringify(worldClocks));
  }, [worldClocks]);

  // Handle currency conversion
  const handleConvert = async () => {
    if (!amount || amount <= 0) return;
    try {
      const response = await axios.get(`https://open.er-api.com/v6/latest/${from}`);
      const rate = response.data.rates[to];
      setConvertRate(rate);
      const converted = (amount * rate).toFixed(4);
      setResult(converted);

      // Generate mock historical rates around the current rate
      const data = [];
      const seed = from.charCodeAt(0) + to.charCodeAt(0);
      for (let i = 0; i < 7; i++) {
        // Deterministic but random looking fluctuation
        const fluctuation = Math.sin(seed + i * 2) * 0.015 + Math.cos(seed - i) * 0.01;
        data.push(rate * (1 + fluctuation));
      }
      setChartData(data);
    } catch (error) {
      console.error(error);
      alert("Conversion Failed. Check your network or API status.");
    }
  };

  useEffect(() => {
    if (rates && rates[to]) {
      handleConvert();
    }
  }, [from, to, rates]);

  // Swap currencies
  const handleSwap = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
    setResult("");
  };

  // Add customized world clock
  const handleAddClock = () => {
    const matched = timezoneOptions.find(o => o.value === selectedTz);
    const shortName = matched ? matched.name.split(" (")[0] : selectedTz.split("/")[1];
    
    // Check duplication
    if (worldClocks.some(c => c.timezone === selectedTz)) {
      alert("Timezone already added!");
      return;
    }

    setWorldClocks([...worldClocks, { name: shortName, timezone: selectedTz }]);
  };

  // Delete world clock
  const handleDeleteClock = (tzToDelete) => {
    setWorldClocks(worldClocks.filter(c => c.timezone !== tzToDelete));
  };

  // Star / Favorite current currency pair
  const handleStarPair = async () => {
    if (!user || !token) {
      alert("Please sign in or create an account to save favorite pairs!");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/api/user/favorites`,
        { fromCurrency: from, toCurrency: to },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Star added successfully! Saved ${from}/${to} to favorites.`);
      if (onFavoriteAdded) onFavoriteAdded();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.msg || "Failed to save favorite.");
    }
  };

  // SVG Chart Calculation
  const renderSvgChart = () => {
    if (chartData.length === 0) return null;
    const width = 360;
    const height = 120;
    const minVal = Math.min(...chartData) * 0.998;
    const maxVal = Math.max(...chartData) * 1.002;
    const range = maxVal - minVal;

    const points = chartData.map((val, idx) => {
      const x = (idx / (chartData.length - 1)) * (width - 20) + 10;
      const y = height - ((val - minVal) / range) * (height - 30) - 15;
      return { x, y };
    });

    const pathD = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
    const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="sparkline" style={{ width: "100%", height: "120px" }}>
        <defs>
          <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#chartGlow)" />
        <path d={pathD} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="#080c14" stroke="#38bdf8" strokeWidth="2" />
        ))}
      </svg>
    );
  };

  return (
    <div className="dashboard-grid">
      {/* Clock and Timezone Hub column */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        
        {/* Local Clock */}
        <div className="glass-card clock-card">
          <div className="clock-greeting">{greeting}</div>
          <div className="clock-time">{time}</div>
          <div className="clock-date">{date}</div>
        </div>

        {/* Timezone hub */}
        <div className="glass-card">
          <div className="section-header">
            <h3><GlobeIcon style={{ verticalAlign: "middle", marginRight: "6px" }} /> World Clock Hub</h3>
            <div className="tz-select-container">
              <select value={selectedTz} onChange={(e) => setSelectedTz(e.target.value)}>
                {timezoneOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.name}</option>
                ))}
              </select>
              <button className="btn-add-tz" onClick={handleAddClock} aria-label="Add Clock">
                <PlusIcon size={16} />
              </button>
            </div>
          </div>

          <div className="clocks-grid">
            {worldClocks.map((c) => {
              // Calculate current time for this timezone
              const formatter = new Intl.DateTimeFormat("en-US", {
                timeZone: c.timezone,
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
              });
              const tString = formatter.format(new Date());
              return (
                <div key={c.timezone} className="clock-mini-card">
                  <div className="clock-mini-name">{c.name}</div>
                  <div className="clock-mini-time">{tString}</div>
                  <button className="delete-btn" onClick={() => handleDeleteClock(c.timezone)} aria-label="Delete clock">
                    <TrashIcon size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Currency Converter column */}
      <div className="glass-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div className="converter-title">
            <h3>💱 Currency Converter</h3>
            <button className="btn-star" onClick={handleStarPair} aria-label="Star currency pair">
              <StarIcon size={20} fill="#eab308" />
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="convertAmount">Amount</label>
            <input
              id="convertAmount"
              type="number"
              className="form-control"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              placeholder="Enter Amount"
              min="0"
            />
          </div>

          <div className="select-row">
            <select value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From currency">
              {rates ? Object.keys(rates).map(c => <option key={c}>{c}</option>) : (
                <>
                  <option>USD</option>
                  <option>INR</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>JPY</option>
                </>
              )}
            </select>

            <button className="swap-btn" onClick={handleSwap} aria-label="Swap currencies">
              <SwapIcon size={18} />
            </button>

            <select value={to} onChange={(e) => setTo(e.target.value)} aria-label="To currency">
              {rates ? Object.keys(rates).map(c => <option key={c}>{c}</option>) : (
                <>
                  <option>INR</option>
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>JPY</option>
                </>
              )}
            </select>
          </div>

          <button className="btn-primary" onClick={handleConvert} style={{ width: "100%" }}>
            Convert
          </button>

          {result && (
            <div className="result-box">
              <h4>Converted Amount</h4>
              <h3>{amount.toLocaleString()} {from} = {parseFloat(result).toLocaleString(undefined, {minimumFractionDigits: 4})} {to}</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                Rate: 1 {from} = {convertRate.toFixed(4)} {to}
              </p>
            </div>
          )}
        </div>

        {chartData.length > 0 && (
          <div className="chart-container">
            <div className="chart-title">📈 7-Day Market Flux ({from}/{to})</div>
            {renderSvgChart()}
          </div>
        )}
      </div>
    </div>
  );
}
