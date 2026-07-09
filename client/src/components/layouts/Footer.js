import React from 'react';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap');

  .ft-root {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: #060913;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    padding: 32px 40px 24px;
    margin-top: auto;
    position: relative;
    overflow: hidden;
  }

  /* Linear system track accent filament */
  .ft-root::before {
    content: '';
    position: absolute;
    top: 0; left: 10%; right: 10%;
    height: 1px;
    background: linear-gradient(90deg, transparent, #3b82f6 30%, #8b5cf6 70%, transparent);
    opacity: 0.4;
  }

  .ft-inner {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;
  }

  /* ── Identity ── */
  .ft-brand {
    display: flex; align-items: center; gap: 12px;
  }
  .ft-logo {
    width: 32px; height: 32px; border-radius: 9px;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; color: #ffffff;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
    flex-shrink: 0;
  }
  .ft-brand-name {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 15px; font-weight: 700;
    color: #f8fafc; letter-spacing: -0.3px;
  }
  .ft-brand-tagline {
    font-size: 11px; color: #64748b; margin-top: 2px;
  }

  /* ── Nodes ── */
  .ft-links {
    display: flex; gap: 28px; align-items: center; flex-wrap: wrap;
  }
  .ft-link {
    font-size: 12px; font-weight: 500; color: #94a3b8;
    text-decoration: none; transition: color 0.2s ease;
    letter-spacing: 0.01em;
  }
  .ft-link:hover { color: #60a5fa; }

  /* ── Telemetry Monitor ── */
  .ft-status {
    display: flex; align-items: center; gap: 8px;
    font-size: 12px; color: #94a3b8;
    font-weight: 500;
    background: rgba(16, 185, 129, 0.04);
    padding: 6px 12px;
    border-radius: 20px;
    border: 1px solid rgba(16, 185, 129, 0.15);
  }
  .ft-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 8px #10b981;
    animation: ft-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
  @keyframes ft-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.4; transform: scale(0.92); }
  }

  /* ── Endorsement Bound ── */
  .ft-copy {
    font-size: 11px; color: #475569;
    text-align: center;
    margin-top: 28px;
    padding-top: 18px;
    border-top: 1px solid rgba(255, 255, 255, 0.04);
    max-width: 1200px;
    margin-left: auto; margin-right: auto;
    letter-spacing: 0.03em;
  }

  @media (max-width: 640px) {
    .ft-root { padding: 28px 24px 20px; }
    .ft-inner { flex-direction: column; align-items: flex-start; gap: 20px; }
    .ft-links { gap: 16px; }
  }
`;

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <>
      <style>{CSS}</style>
      <footer className="ft-root">
        <div className="ft-inner">

          {/* Identity Block */}
          <div className="ft-brand">
            <div className="ft-logo">⌥</div>
            <div>
              <div className="ft-brand-name">Expense Tracker</div>
              <div className="ft-brand-tagline">High-density  analytics</div>
            </div>
          </div>

          {/* System Links */}
          <div className="ft-links">
            <a href="/" className="ft-link">Dashboard</a>
            
          </div>

          {/* Network Health Check */}
          <div className="ft-status">
            <div className="ft-dot" />
            Core systems nominal
          </div>

        </div>

        {/* Legal Strip */}
        <div className="ft-copy">
          © {year} Expense Tracker. Data transmission secure. All rights reserved.
        </div>
      </footer>
    </>
  );
};

export default Footer;