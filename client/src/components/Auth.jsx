import React, { useState } from "react";
import axios from "axios";
import { API_URL } from "../config";

export default function Auth({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailOrUsername, setEmailOrUsername] = useState("");
  
  const [message, setMessage] = useState(null); // { text, type: 'error' | 'success' }
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const response = await axios.post(`${API_URL}/api/auth/login`, {
          emailOrUsername,
          password,
        });
        setMessage({ text: "Login successful! Redirecting...", type: "success" });
        setTimeout(() => {
          onLoginSuccess(response.data.token, response.data.user);
        }, 1000);
      } else {
        // Register
        const response = await axios.post(`${API_URL}/api/auth/register`, {
          username,
          email,
          password,
        });
        setMessage({ text: "Registration successful! Logging you in...", type: "success" });
        setTimeout(() => {
          onLoginSuccess(response.data.token, response.data.user);
        }, 1000);
      }
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.msg || "Authentication failed. Please check your credentials.";
      setMessage({ text: errorMsg, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper glass-card">
      <div className="auth-tabs">
        <div 
          className={`auth-tab ${isLogin ? "active" : ""}`}
          onClick={() => { setIsLogin(true); setMessage(null); }}
        >
          Sign In
        </div>
        <div 
          className={`auth-tab ${!isLogin ? "active" : ""}`}
          onClick={() => { setIsLogin(false); setMessage(null); }}
        >
          Register
        </div>
      </div>

      {message && (
        <div className={`auth-message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="johndoe"
              required
            />
          </div>
        )}

        {isLogin ? (
          <div className="form-group">
            <label htmlFor="loginId">Email or Username</label>
            <input
              id="loginId"
              type="text"
              className="form-control"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder="Enter your email or username"
              required
            />
          </div>
        ) : (
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
          />
        </div>

        <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1.5rem" }} disabled={loading}>
          {loading ? "Processing..." : isLogin ? "Sign In" : "Create Account"}
        </button>
      </form>
    </div>
  );
}
