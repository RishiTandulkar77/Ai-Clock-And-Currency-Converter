import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import Dashboard from "./components/Dashboard";
import AIForecast from "./components/AIForecast";
import AlertsFavorites from "./components/AlertsFavorites";
import Auth from "./components/Auth";
import { API_URL } from "./config";
import "./index.css";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [rates, setRates] = useState(null);
  
  // Auth state
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  // User details state
  const [favorites, setFavorites] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // Fetch exchange rates list on mount
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const response = await axios.get("https://open.er-api.com/v6/latest/USD");
        setRates(response.data.rates);
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
      }
    };
    fetchRates();
  }, []);

  // Track page visits — fire-and-forget, never blocks the UI
  useEffect(() => {
    const pageMap = {
      dashboard: "/dashboard",
      forecast: "/ai-forecast",
      alerts: "/alerts-favorites",
      auth: "/sign-in",
    };
    axios
      .post(`${API_URL}/api/visits/track`, {
        page: pageMap[activeTab] || "/",
        referrer: document.referrer || "direct",
      })
      .catch(() => {}); // Silently ignore errors so UI is never affected
  }, [activeTab]);

  // Fetch User Favorites and Alerts if logged in
  const fetchUserData = async () => {
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const favsRes = await axios.get(`${API_URL}/api/user/favorites`, { headers });
      const alertsRes = await axios.get(`${API_URL}/api/user/alerts`, { headers });
      setFavorites(favsRes.data);
      setAlerts(alertsRes.data);
    } catch (error) {
      console.error("Error loading user preferences:", error);
      if (error.response?.status === 401) {
        // Token expired/invalid, clear session
        handleLogout();
      }
    }
  };

  useEffect(() => {
    if (token) {
      fetchUserData();
    } else {
      setFavorites([]);
      setAlerts([]);
    }
  }, [token]);

  const handleLoginSuccess = (newToken, loggedInUser) => {
    setToken(newToken);
    setUser(loggedInUser);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(loggedInUser));
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setActiveTab("dashboard");
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard 
            user={user} 
            token={token} 
            rates={rates} 
            onFavoriteAdded={fetchUserData}
          />
        );
      case "forecast":
        return <AIForecast rates={rates} />;
      case "alerts":
        return user ? (
          <AlertsFavorites 
            user={user} 
            token={token} 
            rates={rates}
            favorites={favorites}
            alerts={alerts}
            refreshUserData={fetchUserData}
          />
        ) : (
          <Auth onLoginSuccess={handleLoginSuccess} />
        );
      case "auth":
        return <Auth onLoginSuccess={handleLoginSuccess} />;
      default:
        return <Dashboard user={user} token={token} rates={rates} />;
    }
  };

  return (
    <div className="app-container">
      <header>
        <Navbar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          user={user} 
          onLogout={handleLogout} 
        />
      </header>

      <main className="main-content" id="main-view-container">
        <h1 style={{ display: "none" }}>AI Clock & Currency Technical Advisor Dashboard</h1>
        {renderActiveView()}
      </main>

      <footer style={{ 
        textAlign: "center", 
        padding: "2rem", 
        borderTop: "1px solid var(--border-color)", 
        color: "var(--text-secondary)", 
        fontSize: "0.85rem",
        background: "rgba(8, 12, 20, 0.4)",
        marginTop: "auto"
      }}>
        <p>© 2026 AI Clock & Currency Converter. Crafted for visual excellence & wealth insights.</p>
      </footer>
    </div>
  );
}

export default App;