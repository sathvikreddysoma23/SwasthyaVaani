import React, { useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import SettingsMenu from '../components/SettingsMenu';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { MODULES } from '../data/swasthyaData';

const DOCTOR_CARD_OVERRIDES = {
  triage: {
    title: 'Red-Flag Emergency Escalations',
    summary: 'Review deterministic red-flag alerts and Wing A Casualty priority flags ahead of cabin entry.',
    cta: 'Open Alert Monitor',
  },
  brief: {
    title: 'Pre-Visit Symptom Intake & Doctor Brief',
    summary: 'Read structured 3-bullet English clinical briefs (Complaint, Duration, History) synced to the visit.',
    cta: 'Open Clinical Briefs',
  },
  translator: {
    title: 'Real-Time Two-Way Clinical Translator',
    summary: 'Speak advice in English and deliver instant native-language spoken instructions to the patient.',
    cta: 'Open Live Translator',
  },
  prescription: {
    title: 'Issue Prescription & Native Voice Rx',
    summary: 'Select and assign treatment schedules that explain Morning, Afternoon & Night doses in native audio.',
    cta: 'Open Rx Prescriber',
  },
};

export default function RoleDashboard({ expectedRole }) {
  const {
    patient,
    currentUser,
    activeRole,
    getAllowedModules,
    openAuthModal,
    hospitalMapConfig,
  } = usePatient();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      openAuthModal('signup', 'Please sign up or log in first to access your dashboard.');
      navigate('/', { replace: true });
    }
  }, [currentUser, navigate, openAuthModal]);

  if (!currentUser) return null;

  if (expectedRole && currentUser.role !== expectedRole) {
    return <Navigate to={ROLE_META[currentUser.role]?.defaultRoute || '/'} replace />;
  }

  if (!expectedRole) {
    return <Navigate to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'} replace />;
  }

  const effectiveRole = currentUser.role;
  const roleMeta = ROLE_META[effectiveRole] || ROLE_META.patient;
  const allowedModules =
    effectiveRole === 'management'
      ? MODULES.filter((m) => m.id === 'navigation')
      : effectiveRole === 'doctor'
        ? MODULES.filter((m) => ['triage', 'brief', 'translator', 'prescription'].includes(m.id))
        : getAllowedModules();

  return (
    <div className="sv-dashboard-page">
      <header className="sv-dash-header">
        <div className="container">
          <div className="sv-dash-header__inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <Link to="/" className="sv-brand" aria-label="SwasthyaVaani Landing Page">
                <svg className="sv-brand__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <rect width="64" height="64" rx="16" fill="#004540" />
                  <path d="M18 32c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke="#c9e4bf" strokeWidth="3.5" strokeLinecap="round" />
                  <rect x="27" y="21" width="10" height="18" rx="5" fill="#ffa737" />
                  <path d="M22 33a10 10 0 0 0 20 0M32 43v7M25 50h14" stroke="#fcf9f1" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span className="sv-brand__text">
                  <span className="sv-brand__name">SwasthyaVaani</span>
                  <span className="sv-brand__tag">{roleMeta.badge}</span>
                </span>
              </Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span className="sv-session-pill" style={{ fontWeight: 700 }}>
                {roleMeta.label}: {currentUser.name}
                {effectiveRole !== 'management' ? ` · ${patient.token}` : ''}
              </span>

              <SettingsMenu />
            </div>
          </div>
        </div>
      </header>

      <main className="sv-dash-main">
        <div className="container">
          <div className="sv-dash-intro">
            <div>
              <span className="sv-eyebrow">{roleMeta.badge}</span>
              <h1 className="sv-dash-title">
                {effectiveRole === 'management'
                  ? 'Hospital Navigation & Floor Map Studio'
                  : `Welcome, ${currentUser.name}`}
              </h1>
              <p className="sv-dash-subtitle">
                {effectiveRole === 'management'
                  ? `Campus: ${hospitalMapConfig.hospitalName} · Manage indoor floor maps, wing landmarks, and spoken hospital routes.`
                  : effectiveRole === 'doctor'
                    ? `Department: ${currentUser.department || patient.department} · Choose a clinical tool below.`
                    : `Department: ${patient.department} (${patient.room}) · Choose a voice feature below.`}
              </p>
            </div>

            <Link to="/" className="sv-btn-secondary">
              ← Back to Landing Page
            </Link>
          </div>

          <div className="sv-modules-grid">
            {allowedModules.map((mod) => {
              const docOverride = effectiveRole === 'doctor' ? DOCTOR_CARD_OVERRIDES[mod.id] : null;
              const mgmtOverride =
                effectiveRole === 'management' && mod.id === 'navigation'
                  ? {
                    title: 'Hospital Indoor Navigation & Map Manager',
                    summary:
                      'Upload your hospital floor plan image/SVG, configure room & wing directions, and apply updates live for patient kiosks.',
                    cta: 'Open & Apply Hospital Map',
                  }
                  : null;

              return (
                <Link key={mod.id} to={mod.path} className="sv-module-card">
                  <div className="sv-module-card__overlay" />
                  <h2 className="sv-module-card__title">
                    {mgmtOverride?.title || docOverride?.title || mod.title}
                  </h2>
                  <p className="sv-module-card__desc">
                    {mgmtOverride?.summary || docOverride?.summary || mod.summary}
                  </p>
                  <span className="sv-module-card__button">
                    {mgmtOverride?.cta || docOverride?.cta || mod.cta}
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
