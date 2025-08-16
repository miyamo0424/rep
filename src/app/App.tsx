import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './AppShell';
import MainPage from '../pages/MainPage';
import ToastContainer from '../components/Toast';
import RecordsPage from '../pages/RecordsPage';
import CalendarPage from '../pages/CalendarPage';
import AnalysisPage from '../pages/AnalysisPage';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/main" replace />} />
        <Route path="/" element={<AppShell />}>
          <Route path="main" element={<MainPage />} />
          <Route path="records" element={<RecordsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="analysis" element={<AnalysisPage />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}
