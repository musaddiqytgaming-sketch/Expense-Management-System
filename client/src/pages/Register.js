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

  .rg-root {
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
  .rg-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);
    pointer-events: none;
    opacity: .16;
  }
  .rg-orb-1 {
    width: 380px; height: 380px;
    background: var(--green);
    top: -100px; right: -80px;
  }
  .rg-orb-2 {
    width: 300px; height: 300px;
    background: var(--accent2);
    bottom: -80px; left: -80px;
  }

  /* ── card ── */
  .rg-card {
    width: 100%;
    max-width: 440px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 40px 36px;
    box-shadow: 0 0 0 1px var(--border), 0 24px 64px rgba(0,0,0,.5);
    position: relative;
    z-index: 1;
  }

  /* ── logo mark ── */
  .rg-logo {
    width: 44px; height: 44px;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--green), var(--accent));
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    margin: 0 auto 20px;
    box-shadow: 0 4px 16px rgba(16,185,129,.3);
  }

  .rg-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 22px; font-weight: 700; text-align: center;
    color: var(--text); margin-bottom: 4px;
    letter-spacing: -.3px;
  }
  .rg-sub {
    font-size: 13px; color: var(--muted); text-align: center;
    margin-bottom: 32px;
  }

  /* ── steps indicator ── */
  .rg-steps {
    display: flex; align-items: center; justify-content: center;
    gap: 6px; margin-bottom: 28px;
  }
  .rg-step-dot {
    width: 28px; height: 4px; border-radius: 999px;
    background: var(--border); transition: background .3s;
  }
  .rg-step-dot.active { background: linear-gradient(90deg, var(--accent), var(--accent2)); }

  /* ── form labels ── */
  .rg-card .ant-form-item-label > label {
    font-size: 11px !important;
    font-weight: 700 !important;
    letter-spacing: .08em !important;
    text-transform: uppercase !important;
    color: var(--muted) !important;
  }

  /* ── inputs ── */
  .rg-card .ant-input,
  .rg-card .ant-input-affix-wrapper {
    background: var(--surface2) !important;
    border: 1px solid var(--border) !important;
    border-radius: 10px !important;
    color: var(--text) !important;
    font-size: 14px !important;
    padding: 10px 14px !important;
    transition: border-color .2s, box-shadow .2s;
    box-shadow: none !important;
  }

  /* password wrapper */
  .rg-card .ant-input-affix-wrapper {
    padding: 0 12px !important;
    display: flex; align-items: center;
  }
  /* inner <input> inside password wrapper */
  .rg-card .ant-input-affix-wrapper .ant-input {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 10px 0 !important;
    color: var(--text) !important;
    font-size: 14px !important;
    height: auto !important;
  }

  /* placeholder colour */
  .rg-card .ant-input::placeholder,
  .rg-card .ant-input-affix-wrapper .ant-input::placeholder {
    color: var(--muted) !important;
    opacity: 1 !important;
  }

  /* focus ring */
  .rg-card .ant-input:focus,
  .rg-card .ant-input-affix-wrapper-focused,
  .rg-card .ant-input-affix-wrapper:focus-within {
    border-color: var(--accent) !important;
    box-shadow: 0 0 0 3px rgba(59,130,246,.18) !important;
  }

  /* eye icon */
  .rg-card .ant-input-suffix,
  .rg-card .ant-input-password-icon,
  .rg-card .ant-input-suffix svg,
  .rg-card .ant-input-suffix span { color: var(--muted) !important; }

  /* hover border */
  .rg-card .ant-input:hover,
  .rg-card .ant-input-affix-wrapper:hover {
    border-color: #2d4060 !important;
  }

  .rg-card .ant-form-item { margin-bottom: 18px; }
  .rg-card .ant-form-item-explain-error { font-size: 11px; margin-top: 4px; }

  /* ── strength bar ── */
  .rg-strength { margin-top: 8px; }
  .rg-strength-track {
    height: 4px; background: var(--surface2); border-radius: 999px; overflow: hidden;
  }
  .rg-strength-fill {
    height: 100%; border-radius: 999px; transition: width .4s ease, background .4s;
  }
  .rg-strength-label {
    font-size: 10px; font-weight: 600; margin-top: 4px;
    letter-spacing: .06em; text-transform: uppercase;
  }

  /* ── submit button ── */
  .rg-btn {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--green), var(--accent));
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    letter-spacing: .02em;
    transition: opacity .2s, transform .15s, box-shadow .2s;
    box-shadow: 0 4px 18px rgba(16,185,129,.3);
    margin-top: 4px;
  }
  .rg-btn:hover  { opacity: .88; transform: translateY(-1px); box-shadow: 0 6px 24px rgba(16,185,129,.4); }
  .rg-btn:active { transform: translateY(0); }

  /* ── perks strip ── */
  .rg-perks {
    display: flex; justify-content: center; gap: 20px;
    margin-top: 24px; margin-bottom: 20px;
  }
  .rg-perk {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    font-size: 11px; color: var(--muted); text-align: center;
  }
  .rg-perk-icon { font-size: 18px; }

  /* ── divider ── */
  .rg-divider {
    display: flex; align-items: center; gap: 12px; margin-bottom: 16px;
  }
  .rg-divider-line { flex: 1; height: 1px; background: var(--border); }
  .rg-divider-text { font-size: 11px; color: var(--muted); white-space: nowrap; }

  /* ── login link ── */
  .rg-login {
    text-align: center; font-size: 13px; color: var(--muted);
  }
  .rg-login a {
    color: var(--accent); font-weight: 600;
    text-decoration: none; transition: color .2s;
  }
  .rg-login a:hover { color: #93c5fd; }

  /* ── footer ── */
  .rg-footer {
    text-align: center; font-size: 11px; color: var(--muted);
    margin-top: 24px; line-height: 1.6;
  }
`;

// Password strength helper
const getStrength = (pw = "") => {
  if (!pw) return { width: "0%", color: "transparent", label: "", score: 0 };
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { width: "20%", color: "#ef4444", label: "Very weak" },
    { width: "40%", color: "#f97316", label: "Weak" },
    { width: "60%", color: "#f59e0b", label: "Fair" },
    { width: "80%", color: "#3b82f6", label: "Strong" },
    { width: "100%",color: "#10b981", label: "Excellent" },
  ];
  return { ...map[Math.min(score, 4)], score };
};

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading]   = useState(false);
  const [password, setPassword] = useState("");
  const strength = getStrength(password);

  useEffect(() => {
    if (localStorage.getItem("user")) navigate("/");
  }, [navigate]);

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      await api.post("/users/register", values);
      message.success("Account created! Please sign in.");
      navigate("/login");
    } catch {
      message.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      {loading && <Spinner />}

      <div className="rg-root">
        <div className="rg-orb rg-orb-1" />
        <div className="rg-orb rg-orb-2" />

        <div className="rg-card">
          {/* logo */}
          <div className="rg-logo"></div>

          <div className="rg-title">Create Account</div>
          <div className="rg-sub">Start tracking your finances today</div>

          {/* progress dots */}
          <div className="rg-steps">
            <div className="rg-step-dot active" />
            <div className="rg-step-dot active" />
            <div className="rg-step-dot" />
          </div>

          <Form layout="vertical" onFinish={submitHandler}>
            <Form.Item
              label="Full Name"
              name="name"
              rules={[{ required: true, message: "Please enter your name" }]}
            >
              <Input placeholder="John Doe" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Please enter your email" },
                { type: "email", message: "Enter a valid email" },
              ]}
            >
              <Input placeholder="you@example.com" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[
                { required: true, message: "Please enter a password" },
                { min: 6, message: "Minimum 6 characters" },
              ]}
            >
              <Input.Password
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
              />
            </Form.Item>

            {/* strength meter */}
            {password && (
              <div className="rg-strength" style={{ marginTop: -12, marginBottom: 18 }}>
                <div className="rg-strength-track">
                  <div className="rg-strength-fill" style={{ width: strength.width, background: strength.color }} />
                </div>
                <div className="rg-strength-label" style={{ color: strength.color }}>{strength.label}</div>
              </div>
            )}

            <button type="submit" className="rg-btn">
              Create Account
            </button>
          </Form>

          {/* perks */}
          <div className="rg-perks">
            <div className="rg-perk"><span className="rg-perk-icon"></span>Secure</div>
            <div className="rg-perk"><span className="rg-perk-icon"></span>Analytics</div>
            <div className="rg-perk"><span className="rg-perk-icon"></span>Goals</div>
            <div className="rg-perk"><span className="rg-perk-icon"></span>Free</div>
          </div>

          <div className="rg-divider">
            <div className="rg-divider-line" />
            <span className="rg-divider-text">Already have an account?</span>
            <div className="rg-divider-line" />
          </div>

          <div className="rg-login">
            <Link to="/login">Sign in instead →</Link>
          </div>

          <div className="rg-footer">
            By registering, you agree to our Terms of Service.<br />
            Your data stays private and secure.
          </div>
        </div> 
      </div>
    </>
  );
};

export default Register;