import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import "../auth.form.scss";

const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { loading, handleRegister, user } = useAuth();

  // CHANGED: If user is already authenticated, redirect to /home instead of showing register
  useEffect(() => {
    if (!loading && user) {
      navigate("/home", { replace: true });
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !email.trim() || !password) {
      setError("Please fill out all fields.");
      return;
    }

    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    if (password.length < 12 || new TextEncoder().encode(password).length > 72) {
      setError("Password must be at least 12 characters and no more than 72 bytes.");
      return;
    }

    try {
      await handleRegister({ username, email, password });
      // CHANGED: Direct redirect to user dashboard upon successful registration
      navigate("/home");
    } catch (err) {
      // CHANGED: Clear in-UI error feedback
      setError(err.response?.data?.message || err.message || "Failed to create your account. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="auth-page">
        <div className="form-container" style={{ textAlign: "center", padding: "3rem" }}>
          <h2>Creating your account...</h2>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>Setting up your personalized interview workspace.</p>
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
            <span className="brand-badge">Get Started</span>
            <h1>Create Account</h1>
            <p>Get personalized interview strategies and AI-driven skill gap analysis</p>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="input-group">
              <label htmlFor="reg-username">Username</label>
              <input
                onChange={(e) => setUsername(e.target.value)}
                type="text"
                id="reg-username"
                placeholder="e.g. alexdeveloper"
                name="new_username"
                value={username}
                autoComplete="off"
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="reg-email">Email Address</label>
              <input
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                id="reg-email"
                placeholder="e.g. alex@example.com"
                name="new_user_email"
                value={email}
                autoComplete="off"
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="reg-password">Password (12–72 bytes)</label>
              <input
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                id="reg-password"
                name="new_user_password"
                placeholder="Create a secure password"
                value={password}
                autoComplete="new-password"
                required
              />
            </div>

            <button type="submit" className="button primary-button">
              Create Free Account
            </button>
          </form>

          <div className="auth-footer">
            Already have an account?
            <Link to="/login">Sign in here</Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Register;