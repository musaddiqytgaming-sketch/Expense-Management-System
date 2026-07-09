import { Link, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { message } from 'antd';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap');

  .hd-root {
    font-family: 'Plus Jakarta Sans', sans-serif;
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(6, 9, 19, 0.7);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    padding: 0 32px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  /* Core system laser track */
  .hd-root::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, #3b82f6, #8b5cf6, #10b981);
    opacity: 0.8;
  }

  /* ── System Branding ── */
  .hd-brand {
    display: flex; align-items: center; gap: 12px;
    text-decoration: none;
  }
  .hd-logo {
    width: 32px; height: 32px; border-radius: 10px;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; flex-shrink: 0; color: #ffffff;
    box-shadow: 0 4px 14px rgba(139, 92, 246, 0.25);
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .hd-brand:hover .hd-logo { transform: rotate(-8deg) scale(1.05); }
  
  .hd-brand-text {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 17px; font-weight: 700;
    color: #f8fafc; letter-spacing: -0.4px;
  }
  .hd-brand-text span {
    background: linear-gradient(135deg, #60a5fa, #c084fc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  /* ── Workspace Telemetry Control Nodes ── */
  .hd-right {
    display: flex; align-items: center; gap: 20px;
  }

  .hd-user {
    display: flex; align-items: center; gap: 12px;
  }
  .hd-avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.15));
    border: 1px solid rgba(139, 92, 246, 0.25);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700;
    color: #a78bfa;
    font-family: 'Space Grotesk', sans-serif;
    flex-shrink: 0;
    box-shadow: inset 0 0 8px rgba(139, 92, 246, 0.1);
  }
  .hd-user-info { display: flex; flex-direction: column; }
  .hd-user-label {
    font-size: 10px; color: #94a3b8;
    text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700;
    line-height: 1; margin-bottom: 3px;
  }
  .hd-user-name {
    font-size: 13px; font-weight: 600; color: #f8fafc;
    line-height: 1.2;
  }

  .hd-sep {
    width: 1px; height: 24px; background: rgba(255, 255, 255, 0.08); flex-shrink: 0;
  }

  /* ── Interface Exit Trigger ── */
  .hd-logout {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 16px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.06);
    background: rgba(255, 255, 255, 0.02);
    color: #94a3b8;
    font-size: 12px; font-weight: 600;
    font-family: 'Plus Jakarta Sans', sans-serif;
    cursor: pointer;
    letter-spacing: 0.02em;
    transition: all 0.2s ease;
  }
  .hd-logout:hover {
    background: rgba(239, 68, 68, 0.08);
    border-color: rgba(239, 68, 68, 0.25);
    color: #fca5a5;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.1);
  }
  .hd-logout:active { transform: translateY(0); }
  .hd-logout-icon { font-size: 13px; opacity: 0.8; }

  /* ── Matrix Mobile Framework ── */
  .hd-hamburger {
    display: none;
    flex-direction: column; gap: 5px;
    background: none; border: none; cursor: pointer; padding: 6px;
  }
  .hd-hamburger span {
    display: block; width: 20px; height: 2px;
    background: #94a3b8; border-radius: 2px;
    transition: background 0.2s, transform 0.2s;
  }
  .hd-hamburger:hover span { background: #f8fafc; }

  .hd-mobile-menu {
    display: none;
    position: absolute;
    top: 64px; left: 0; right: 0;
    background: rgba(6, 9, 19, 0.95);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    padding: 20px 24px;
    flex-direction: column; gap: 16px;
    z-index: 99;
  }
  .hd-mobile-menu.open { display: flex; }

  .hd-mobile-user {
    display: flex; align-items: center; gap: 12px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
  .hd-mobile-logout {
    background: rgba(239, 68, 68, 0.06);
    border: 1px solid rgba(239, 68, 68, 0.15);
    border-radius: 10px;
    color: #fca5a5; font-size: 13px; font-weight: 600;
    padding: 12px 16px; cursor: pointer;
    font-family: 'Plus Jakarta Sans', sans-serif;
    transition: background 0.2s;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .hd-mobile-logout:hover { background: rgba(239, 68, 68, 0.12); }

  @media (max-width: 640px) {
    .hd-root { padding: 0 20px; }
    .hd-right { display: none; }
    .hd-hamburger { display: flex; }
  }
`;

const Header = () => {
  const [loginUser, setLoginUser] = useState(null);
  const [menuOpen, setMenuOpen]   = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) setLoginUser(user);
  }, []);

  const logoutHandler = () => {
    localStorage.removeItem('user');
    message.success('Session destroyed successfully');
    navigate('/login');
  };

  const initials = loginUser?.name
    ? loginUser.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <>
      <style>{CSS}</style>
      <nav className="hd-root">

        {/* ── Brand Hub ── */}
        <Link to="/" className="hd-brand">
          <div className="hd-logo">⌥</div>
          <span className="hd-brand-text">
            Expense <span>Tracker</span>
          </span>
        </Link>

        {/* ── Desktop Controls ── */}
        <div className="hd-right">
          <div className="hd-user">
            <div className="hd-avatar">{initials}</div>
            <div className="hd-user-info">
              <span className="hd-user-label">Active </span>
              <span className="hd-user-name">{loginUser?.name || '—'}</span>
            </div>
          </div>

          <div className="hd-sep" />

          <button className="hd-logout" onClick={logoutHandler}>
            <span className="hd-logout-icon">⎋</span>
            Disconnect
          </button>
        </div>

        {/* ── Mobile Control Interface Toggle ── */}
        <button className="hd-hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Toggle menu">
          <span /><span /><span />
        </button>
      </nav>

      {/* ── Mobile Dropdown Module ── */}
      <div className={`hd-mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="hd-mobile-user">
          <div className="hd-avatar" style={{ width: 38, height: 38, fontSize: 14 }}>{initials}</div>
          <div className="hd-user-info">
            <span className="hd-user-label">Active </span>
            <span className="hd-user-name">{loginUser?.name || '—'}</span>
          </div>
        </div>
        <button className="hd-mobile-logout" onClick={logoutHandler}>
          <span>⎋</span> Disconnect 
        </button>
      </div>
    </>
  );
};

export default Header;