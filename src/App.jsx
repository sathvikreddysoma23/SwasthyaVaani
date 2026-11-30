import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AOS from 'aos';
import LandingPage from './pages/LandingPage';
import RoleDashboard from './pages/RoleDashboard';
import ModuleNavigation from './pages/ModuleNavigation';
import ModuleTriage from './pages/ModuleTriage';
import ModuleBrief from './pages/ModuleBrief';
import ModuleTranslator from './pages/ModuleTranslator';
import ModulePrescription from './pages/ModulePrescription';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
    AOS.refresh();
  }, [pathname, hash]);
  return null;
}

export default function App() {
  useEffect(() => {
    AOS.init({
      delay: 0,
      easing: 'ease',
      throttleDelay: 50,
    });
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<RoleDashboard />} />
        <Route path="/dashboard/patient" element={<RoleDashboard expectedRole="patient" />} />
        <Route path="/dashboard/doctor" element={<RoleDashboard expectedRole="doctor" />} />
        <Route path="/dashboard/management" element={<RoleDashboard expectedRole="management" />} />
        <Route path="/module/navigation" element={<ModuleNavigation />} />
        <Route path="/module/triage" element={<ModuleTriage />} />
        <Route path="/module/brief" element={<ModuleBrief />} />
        <Route path="/module/translator" element={<ModuleTranslator />} />
        <Route path="/module/prescription" element={<ModulePrescription />} />
        <Route path="/module/:id" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
