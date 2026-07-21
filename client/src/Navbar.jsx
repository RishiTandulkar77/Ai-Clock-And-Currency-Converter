import React from "react";
import { ClockIcon, SparklesIcon, AlertIcon, LoginIcon, LogoutIcon } from "./components/Icons";

export default function Navbar({ activeTab, setActiveTab, user, onLogout }) {
  return (
    <nav className="navbar">
      <a href="/" className="nav-brand" onClick={(e) => { e.preventDefault(); setActiveTab("dashboard"); }}>
        <h2>🕒 AI Clock & Wealth</h2>
      </a>

      <ul className="nav-links">
        <li 
          className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          <ClockIcon size={16} /> Dashboard
        </li>
        
        <li 
          className={`nav-item ${activeTab === "forecast" ? "active" : ""}`}
          onClick={() => setActiveTab("forecast")}
        >
          <SparklesIcon size={16} /> AI Forecasts
        </li>

        {user && (
          <li 
            className={`nav-item ${activeTab === "alerts" ? "active" : ""}`}
            onClick={() => setActiveTab("alerts")}
          >
            <AlertIcon size={16} /> Alerts & Favorites
          </li>
        )}

        {!user ? (
          <li 
            className={`nav-item ${activeTab === "auth" ? "active" : ""}`}
            onClick={() => setActiveTab("auth")}
          >
            <LoginIcon size={16} /> Sign In
          </li>
        ) : (
          <li className="user-status">
            <span className="user-badge">👤 {user.username}</span>
            <button className="btn-logout" onClick={onLogout} aria-label="Sign Out">
              <LogoutIcon size={14} /> Sign Out
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}