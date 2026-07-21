import React, { useState, useEffect } from "react";
import axios from "axios";
import { AlertIcon, StarIcon, TrashIcon, PlusIcon } from "./Icons";
import { API_URL } from "../config";

export default function AlertsFavorites({ user, token, rates, favorites, alerts, refreshUserData }) {
  // Add Alert form states
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [condition, setCondition] = useState("above");
  const [targetRate, setTargetRate] = useState("");
  const [addingAlert, setAddingAlert] = useState(false);

  // Check if an alert is triggered against current rates
  const checkAlertTriggered = (alert) => {
    if (!rates) return false;
    const currentRate = rates[alert.toCurrency] / rates[alert.fromCurrency] || 0;
    if (alert.condition === "above") {
      return currentRate >= alert.targetRate;
    } else {
      return currentRate <= alert.targetRate;
    }
  };

  // Add a new alert to backend
  const handleAddAlert = async (e) => {
    e.preventDefault();
    if (!targetRate || isNaN(targetRate) || parseFloat(targetRate) <= 0) {
      alert("Please enter a valid target rate.");
      return;
    }

    setAddingAlert(true);
    try {
      await axios.post(
        `${API_URL}/api/user/alerts`,
        {
          fromCurrency: from,
          toCurrency: to,
          condition,
          targetRate: parseFloat(targetRate),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setTargetRate("");
      refreshUserData();
      alert("Alert created successfully!");
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.msg || "Failed to create alert.");
    } finally {
      setAddingAlert(false);
    }
  };

  // Delete an alert
  const handleDeleteAlert = async (alertId) => {
    if (!window.confirm("Are you sure you want to delete this alert?")) return;
    try {
      await axios.delete(`${API_URL}/api/user/alerts/${alertId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      refreshUserData();
    } catch (error) {
      console.error(error);
      alert("Failed to delete alert.");
    }
  };

  // Delete a favorite pair
  const handleDeleteFavorite = async (favId) => {
    try {
      await axios.delete(`${API_URL}/api/user/favorites/${favId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      refreshUserData();
    } catch (error) {
      console.error(error);
      alert("Failed to remove favorite.");
    }
  };

  return (
    <div className="manager-layout">
      
      {/* Rate Alerts Panel */}
      <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div className="section-header">
          <h3><AlertIcon style={{ verticalAlign: "middle", marginRight: "6px", color: "var(--danger-color)" }} /> Rate Threshold Alerts</h3>
        </div>

        {/* Create Alert Form */}
        <form onSubmit={handleAddAlert} className="metric-card" style={{ background: "rgba(8,12,20,0.4)" }}>
          <h4 style={{ marginBottom: "1rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>Create Live Alert Trigger</h4>
          
          <div className="select-row" style={{ marginBottom: "1rem" }}>
            <select value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Alert From Currency">
              {rates && Object.keys(rates).map(c => <option key={c}>{c}</option>)}
            </select>
            <span style={{ color: "var(--text-secondary)" }}>to</span>
            <select value={to} onChange={(e) => setTo(e.target.value)} aria-label="Alert To Currency">
              {rates && Object.keys(rates).map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
            <select 
              value={condition} 
              onChange={(e) => setCondition(e.target.value)}
              style={{ flex: 1, background: "rgba(8,12,20,0.5)", border: "1px solid var(--border-color)", color: "white", padding: "0.85rem", borderRadius: "12px", outline: "none" }}
              aria-label="Alert condition"
            >
              <option value="above">If Rate Goes Above (≥)</option>
              <option value="below">If Rate Goes Below (≤)</option>
            </select>

            <input
              type="number"
              className="form-control"
              style={{ flex: 1 }}
              value={targetRate}
              onChange={(e) => setTargetRate(e.target.value)}
              placeholder="Target Rate (e.g. 85.50)"
              step="any"
              required
              aria-label="Alert target rate"
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={addingAlert}>
            <PlusIcon size={16} /> {addingAlert ? "Creating..." : "Set Alert"}
          </button>
        </form>

        {/* Alerts List */}
        <div>
          <h4 style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>Your Configured Alerts</h4>
          {alerts.length === 0 ? (
            <div className="empty-state">
              <AlertIcon size={32} />
              <p>No active rate triggers set. Add one above!</p>
            </div>
          ) : (
            <div className="list-container">
              {alerts.map((al) => {
                const isTriggered = checkAlertTriggered(al);
                const currentVal = rates ? (rates[al.toCurrency] / rates[al.fromCurrency] || 0) : 0;
                return (
                  <div key={al._id} className={`alert-item ${isTriggered ? "alert-triggered" : ""}`}>
                    <div className="alert-info">
                      <h4>
                        {al.fromCurrency} / {al.toCurrency}
                        <span className={`alert-badge ${isTriggered ? "triggered" : al.condition}`}>
                          {isTriggered ? "Triggered" : al.condition}
                        </span>
                      </h4>
                      <p>
                        Target: {al.condition === "above" ? "≥" : "≤"} {al.targetRate.toFixed(4)} 
                        {rates && ` (Current: ${currentVal.toFixed(4)})`}
                      </p>
                    </div>
                    <button className="btn-icon-danger" onClick={() => handleDeleteAlert(al._id)} aria-label="Delete alert">
                      <TrashIcon size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Starred Favorites Panel */}
      <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div className="section-header">
          <h3><StarIcon style={{ verticalAlign: "middle", marginRight: "6px", color: "var(--primary-color)" }} fill="currentColor" /> Starred Pairs</h3>
        </div>

        {favorites.length === 0 ? (
          <div className="empty-state" style={{ margin: "auto 0" }}>
            <StarIcon size={36} fill="none" />
            <p>You haven't starred any pairs yet.</p>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              Use the star icon on the Dashboard currency widget to save favorite conversions!
            </span>
          </div>
        ) : (
          <div className="list-container">
            {favorites.map((fav) => {
              const currentVal = rates ? (rates[fav.toCurrency] / rates[fav.fromCurrency] || 0) : 0;
              return (
                <div key={fav._id} className="alert-item">
                  <div className="alert-info">
                    <h4>{fav.fromCurrency} / {fav.toCurrency}</h4>
                    <p>Current Rate: 1 {fav.fromCurrency} = {currentVal.toFixed(4)} {fav.toCurrency}</p>
                  </div>
                  <button className="btn-icon-danger" onClick={() => handleDeleteFavorite(fav._id)} aria-label="Remove favorite">
                    <TrashIcon size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
