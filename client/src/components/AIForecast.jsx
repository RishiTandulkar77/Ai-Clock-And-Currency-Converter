import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { RobotIcon, SparklesIcon } from "./Icons";
import { API_URL } from "../config";

export default function AIForecast({ rates }) {
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [forecast, setForecast] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  // Chatbot states
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am your AI Financial Clock Assistant. 🕒💱 I can analyze market trends, answer currency-related questions, and help you evaluate exchange rates. Try asking me something like: 'Is it a good time to sell USD for EUR?'",
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load forecast metrics for selected currency pair
  const fetchForecast = async () => {
    setLoadingForecast(true);
    try {
      const response = await axios.get(`${API_URL}/api/ai/forecast/${from}/${to}`);
      setForecast(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load forecast metrics.");
    } finally {
      setLoadingForecast(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [from, to]);

  // Handle chatbot send
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userMessage = inputMsg;
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInputMsg("");
    setSendingMsg(true);

    try {
      const response = await axios.post(`${API_URL}/api/ai/chat`, {
        message: userMessage,
        rates: rates,
      });

      setMessages((prev) => [...prev, { sender: "ai", text: response.data.reply }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Deepest apologies. I am having trouble reaching the advisory intelligence module right now. Please check your connection." },
      ]);
    } finally {
      setSendingMsg(false);
    }
  };

  // Simple formatter to parse mock-markdown bold / bullets
  const renderFormattedMessage = (text) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Bold syntax helper **text**
      let cleanLine = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      // Header tag helper ### text
      let isHeader = false;
      if (cleanLine.trim().startsWith("###")) {
        isHeader = true;
        cleanLine = cleanLine.replace("###", "").trim();
      }

      if (isHeader) {
        return <h4 key={idx} style={{ marginTop: "10px", color: "var(--primary-color)" }} dangerouslySetInnerHTML={{ __html: cleanLine }} />;
      }
      if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
        const bulletText = cleanLine.replace(/^[-*]/, "").trim();
        return (
          <ul key={idx} style={{ margin: "5px 0 5px 20px" }}>
            <li dangerouslySetInnerHTML={{ __html: bulletText }} />
          </ul>
        );
      }
      return <p key={idx} style={{ margin: "5px 0" }} dangerouslySetInnerHTML={{ __html: cleanLine }} />;
    });
  };

  return (
    <div className="forecast-layout">
      
      {/* Forecast Technical Stats Column */}
      <div className="glass-card">
        <div className="section-header">
          <h3><SparklesIcon style={{ verticalAlign: "middle", marginRight: "6px" }} /> AI Technical Forecasting</h3>
          <div className="tz-select-container">
            <select value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Forecast From Currency">
              {rates && Object.keys(rates).map(c => <option key={c}>{c}</option>)}
            </select>
            <span style={{ alignSelf: "center", color: "var(--text-secondary)" }}>→</span>
            <select value={to} onChange={(e) => setTo(e.target.value)} aria-label="Forecast To Currency">
              {rates && Object.keys(rates).map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {loadingForecast ? (
          <div className="loader-container">
            <div className="spinner"></div>
          </div>
        ) : forecast ? (
          <div>
            <div className="metric-grid">
              <div className="metric-card">
                <div className="metric-label">Signal Recommendation</div>
                <div className={`metric-value ${forecast.signal.toLowerCase()}`}>
                  {forecast.signal}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Market Volatility</div>
                <div className="metric-value" style={{ color: "var(--accent-color)" }}>
                  {forecast.volatility}
                </div>
              </div>
            </div>

            <div className="metric-card" style={{ marginBottom: "1.5rem", background: "rgba(56,189,248,0.04)" }}>
              <div className="metric-label">AI Consensus Analysis</div>
              <p style={{ marginTop: "0.5rem", fontSize: "0.95rem", lineHeight: "1.5", color: "var(--text-primary)" }}>
                {forecast.summary}
              </p>
            </div>

            <h4 style={{ marginBottom: "0.5rem", fontSize: "0.9rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>
              Technical Indicators Panel
            </h4>
            <div className="metric-card" style={{ padding: "0.5rem 1.25rem" }}>
              {forecast.indicators.map((ind, i) => (
                <div key={i} className="indicator-row">
                  <span className="indicator-name">{ind.name}</span>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span className="indicator-value">{ind.value}</span>
                    <span className={`badge-status ${ind.status.toLowerCase()}`}>
                      {ind.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              <span>Support Target: {forecast.pivotPoints.support}</span>
              <span>Resistance Target: {forecast.pivotPoints.resistance}</span>
            </div>
          </div>
        ) : (
          <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "2rem" }}>Select a pair to load AI forecasts</p>
        )}
      </div>

      {/* AI Financial Chatbot Column */}
      <div className="glass-card ai-chat-card">
        <div className="chat-header">
          <RobotIcon size={24} style={{ color: "var(--primary-color)" }} />
          <div>
            <h3>AI Wealth Advisor</h3>
            <span>Online Insights</span>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.sender}`}>
              {renderFormattedMessage(msg.text)}
            </div>
          ))}
          {sendingMsg && (
            <div className="chat-message ai" style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
              <div className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px" }}></div>
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Analyzing market indices...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="chat-input-row">
          <input
            type="text"
            className="form-control"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Type your wealth or conversion query..."
            disabled={sendingMsg}
          />
          <button type="submit" className="btn-primary" disabled={sendingMsg || !inputMsg.trim()}>
            Send
          </button>
        </form>
      </div>

    </div>
  );
}
