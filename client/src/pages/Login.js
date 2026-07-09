import React, { useState, useEffect } from "react";
import { Form, Input, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import Spinner from "../components/Spinner";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:       #0b0f1a;
    --surface:  #111827;
    --surface2: #1a2235;
    --border:   #1f2d45;
    --accent:   #3b82f6;
    --accent2:  #6366f1;
    --green:    #10b981;
    --text:     #f1f5f9;
    --muted:    #64748b;
  }

  .lg-root {
    font-family: 'Inter', sans-serif;
    min-height: 100vh;
    background: var(--bg);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }

  /* ── ambient orbs ── */
  .lg-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);
    pointer-events: none;
    opacity: .18;
  }
  .lg-orb-1 {
    width: 420px; height: 420px;
    background: var(--accent2);
    top: -120px; left: -120px;
  }
  .lg-orb-2 {
    width: 320px; height: 320px;
    background: var(--accent);
    bottom: -80px; right: -80px;
  }

  /* ── card ── */
  .lg-card {
    width: 100%;
    max-width: 420px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 40px 36px;
    box-shadow: 0 0 0 1px var(--border), 0 24px 64px rgba(0,0,0,.5);
    position: relative;
    z-index: 1;
  }

  /* ── logo mark ── */
  .lg-logo {
    width: 44px; height: 44px;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    margin: 0 auto 20px;
    box-shadow: 0 4px 16px rgba(99,102,241,.35);
  }

  .lg-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 22px; font-weight: 700; text-align: center;
    color: var(--text); margin-bottom: 4px;
    letter-spacing: -.3px;
  }
  .lg-sub {
    font-size: 13px; color: var(--muted); text-align: center;
    margin-bottom: 32px;
  }

  /* ── form field labels ── */
  .lg-card .ant-form-item-label > label {
    font-size: 11px !important;
    font-weight: 700 !important;
    letter-spacing: .08em !important;
    text-transform: uppercase !important;
    color: var(--muted) !important;
  }

  /* ── inputs ── */
  .lg-card .ant-input,
  .lg-card .ant-input-affix-wrapper {
    background: var(--surface2) !important;
    border: 1px solid var(--border) !important;
    border-radius: 10px !important;
    color: var(--text) !important;
    font-size: 14px !important;
    padding: 10px 14px !important;
    transition: border-color .2s, box-shadow .2s;
    box-shadow: none !important;
  }

  /* wrapper for password field — zero extra padding, let inner input breathe */
  .lg-card .ant-input-affix-wrapper {
    padding: 0 12px !important;
    display: flex; align-items: center;
  }
  /* inner <input> inside password wrapper */
  .lg-card .ant-input-affix-wrapper .ant-input {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 10px 0 !important;
    color: var(--text) !important;
    font-size: 14px !important;
    height: auto !important;
  }

  /* placeholder colour */
  .lg-card .ant-input::placeholder,
  .lg-card .ant-input-affix-wrapper .ant-input::placeholder {
    color: var(--muted) !important;
    opacity: 1 !important;
  }

  /* focus ring */
  .lg-card .ant-input:focus,
  .lg-card .ant-input-affix-wrapper-focused,
  .lg-card .ant-input-affix-wrapper:focus-within {
    border-color: var(--accent) !important;
    box-shadow: 0 0 0 3px rgba(59,130,246,.18) !important;
  }

  /* eye icon */
  .lg-card .ant-input-suffix,
  .lg-card .ant-input-password-icon,
  .lg-card .ant-input-suffix svg,
  .lg-card .ant-input-suffix span { color: var(--muted) !important; }

  /* hover border */
  .lg-card .ant-input:hover,
  .lg-card .ant-input-affix-wrapper:hover {
    border-color: #2d4060 !important;
  }

  .lg-card .ant-form-item { margin-bottom: 20px; }

  /* ── submit button ── */
  .lg-btn {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    letter-spacing: .02em;
    transition: opacity .2s, transform .15s, box-shadow .2s;
    box-shadow: 0 4px 18px rgba(99,102,241,.35);
    margin-top: 4px;
  }
  .lg-btn:hover { opacity: .88; transform: translateY(-1px); box-shadow: 0 6px 24px rgba(99,102,241,.45); }
  .lg-btn:active { transform: translateY(0); }

  /* ── divider ── */
  .lg-divider {
    display: flex; align-items: center; gap: 12px;
    margin: 24px 0;
  }
  .lg-divider-line { flex: 1; height: 1px; background: var(--border); }
  .lg-divider-text { font-size: 11px; color: var(--muted); white-space: nowrap; }

  /* ── register link ── */
  .lg-register {
    text-align: center; font-size: 13px; color: var(--muted);
  }
  .lg-register a {
    color: var(--accent);
    font-weight: 600;
    text-decoration: none;
    transition: color .2s;
  }
  .lg-register a:hover { color: #93c5fd; }

  /* ── footer note ── */
  .lg-footer {
    text-align: center;
    font-size: 11px; color: var(--muted);
    margin-top: 28px; line-height: 1.6;
  }
`;

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("user")) navigate("/");
  }, [navigate]);

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      const { data } = await api.post("/users/login", values);
      localStorage.setItem("user", JSON.stringify({ ...data.user, password: "" }));
      message.success("Welcome back!");
      navigate("/");
    } catch {
      message.error("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      {loading && <Spinner />}

      <div className="lg-root">
        {/* ambient glows */}
        <div className="lg-orb lg-orb-1" />
        <div className="lg-orb lg-orb-2" />

        <div className="lg-card">
          {/* logo */}
          <div className="lg-logo">💰</div>

          <div className="lg-title">Expense Manager</div>
          <div className="lg-sub">Sign in to your account</div>

          <Form layout="vertical" onFinish={submitHandler}>
            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, message: "Enter your email" }]}
            >
              <Input type="email" placeholder="you@example.com" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Enter your password" }]}
            >
              <Input.Password placeholder="••••••••" />
            </Form.Item>

            <button type="submit" className="lg-btn">
              Sign In
            </button>
          </Form>

          <div className="lg-divider">
            <div className="lg-divider-line" />
            <span className="lg-divider-text">New here?</span>
            <div className="lg-divider-line" />
          </div>

          <div className="lg-register">
            <Link to="/register">Create a free account →</Link>
          </div>

          <div className="lg-footer">
            Your data is stored securely and never shared.
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;