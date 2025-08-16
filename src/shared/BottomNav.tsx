import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const loc = useLocation();
  const tabs = [
    { to: '/main', label: 'Main' },
    { to: '/records', label: 'Records' },
    { to: '/calendar', label: 'Calendar' },
    { to: '/analysis', label: 'Analysis' },
  ];
  return (
    <nav className="bottom-nav">
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} style={{ color: loc.pathname.startsWith(t.to) ? 'white' : 'var(--muted)' }}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
