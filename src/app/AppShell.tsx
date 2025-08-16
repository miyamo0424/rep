import React from 'react';
import { Outlet } from 'react-router-dom';
import AppBar from '../shared/AppBar';
import BottomNav from '../shared/BottomNav';
import ToastContainer from '../components/Toast';

export default function AppShell() {
  return (
    <div className="app-shell">
      <AppBar>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="text-sm text-muted">LV 1</div>
        </div>
      </AppBar>
      <div style={{ background: 'transparent' }}>
        <BottomNav />
      </div>
      <main className="content container">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}
