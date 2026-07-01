import React from 'react';
import { useApp } from '../context/AppContext';

export default function Header({ title, subtitle }) {
  const { cart } = useApp();
  const now = new Date().toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <header className="header">
      <div className="header-left">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="header-right">
        <div className="header-date">📅 {now}</div>
        <div className="header-btn" style={{ position: 'relative' }}>
          🔔
          {cart.length > 0 && <span className="badge">{cart.length}</span>}
        </div>
        <div className="header-btn">👤</div>
      </div>
    </header>
  );
}
