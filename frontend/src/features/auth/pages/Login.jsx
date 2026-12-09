import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";

const Login = () => {
  const { loading, handleLogin, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // CHANGED: If user is already authenticated, redirect to /home instead of showing login
  useEffect(() => {
    if (!loading && user) {
      navigate("/home", { replace: true });
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await handleLogin({ email, password });
      // CHANGED: Direct redirect to user dashboard upon successful login
      navigate("/home");
    } catch (err) {
      // CHANGED: Clean, user-friendly error message display
      setError(err.response?.data?.message || err.message || "Invalid email or password. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="auth-page">
        <div className="form-container" style={{ textAlign: "center", padding: "3rem" }}>
          <h2>Signing you in...</h2>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>Verifying credentials, please wait.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      {/* Top Navigation Bar with Back & Home */}
      <header className="auth-nav-bar">
        <Link to="/" className="brand-link" title="SkillGap AI">
          <div className="brand-logo">SG</div>
          <span className="brand-title">SkillGap AI</span>
        </Link>

        <div className="nav-actions">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="nav-btn back-nav-btn"
            title="Go to previous page"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            <span>Back</span>
          </button>
          <Link
            to="/"
            className="nav-btn home-nav-btn"
            title="Return to Home Landing Page"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            <span>Home</span>
          </Link>
        </div>
      </header>

      <div className="auth-body">
        <div className="form-container">
          <div className="auth-header">
            <span className="brand-badge">Welcome Back</span>
            <h1>Sign In</h1>
            <p>Access your interview plans, skill gap reports, and custom roadmaps</p>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="input-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                type="email"
                id="login-email"
                name="user_login_email"
                placeholder="e.g. alex@example.com"
                value={email}
                autoComplete="off"
                required
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="login-password">Password</label>
              <input
                type="password"
                id="login-password"
                name="user_login_password"
                placeholder="Enter your password"
                value={password}
                autoComplete="current-password"
                required
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button className="button primary-button" type="submit">
              Sign In to Account
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account?
            <Link to="/register">Create one for free</Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;
