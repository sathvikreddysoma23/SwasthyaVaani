import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { MODULES } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';
import SettingsMenu from './SettingsMenu';

const DOCTOR_SHORT_LABELS = {
  triage: 'Red-Flag Alerts',
  brief: 'Clinical Briefs',
  translator: 'Doctor Translator',
  prescription: 'Rx Prescriber',
};

export default function ModuleShell({
  activeModuleId,
  simulatedChips = [],
  onVoiceTranscript,
  children,
}) {
  const {
    language,
    patient,
    setEmergencyTrigger,
    panelOpen,
    setPanelOpen,
    currentUser,
    activeRole,
    canAccessModule,
    getAllowedModules,
    openAuthModal,
  } = usePatient();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      openAuthModal('signup', 'Please sign up or log in first to use SwasthyaVaani features.');
      navigate('/', { replace: true });
    }
  }, [currentUser, navigate, openAuthModal]);

  const {
    isListening,
    isSpeaking,
    transcript,
    interimTranscript,
    error,
    didNotCatch,
    startListening,
    stopListening,
    stopSpeaking,
    triggerRetryHint,
    setTranscript,
  } = useVoiceEngine(language);

  if (!currentUser) return null;

  const activeModule = MODULES.find((m) => m.id === activeModuleId) || MODULES[0];
  const allowedModules = getAllowedModules();
  const isAllowed = canAccessModule(activeModuleId);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(language, (finalText) => {
        onVoiceTranscript?.(finalText);
      });
    }
  };

  const handleSimulatedChip = (text) => {
    setTranscript(text);
    onVoiceTranscript?.(text);
  };

  const handleSosTest = () => {
    setEmergencyTrigger({
      phrase: 'SOS Test — Acute chest pain & breathing distress',
      timestamp: Date.now(),
    });
    navigate('/module/triage');
  };

  return (
    <div className="sv-module-shell">
      {panelOpen && (
        <aside className="sv-left-panel" aria-label="SwasthyaVaani Navigation">
          <div className="sv-left-top-actions">
            <Link to={ROLE_META[activeRole]?.defaultRoute || '/'} className="sv-back-home-btn">
              <span aria-hidden="true">←</span> Back to Dashboard
            </Link>
            <button
              type="button"
              className="sv-close-nav-btn"
              onClick={() => setPanelOpen(false)}
              title="Collapse navigation sidebar for full-width view"
            >
              <span aria-hidden="true">✕</span> Close Navigation
            </button>
          </div>

          <div className="sv-session-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#d98617', letterSpacing: '0.07em' }}>
                {ROLE_META[activeRole]?.label.toUpperCase()}
              </span>
              <span className="sv-token-pill">
                {activeRole === 'management' ? 'MAP ONLY' : patient.token}
              </span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#004540' }}>
              {currentUser.name}
            </div>
            <div style={{ fontSize: '12px', color: '#4c7068' }}>
              {activeRole === 'management'
                ? currentUser.hospitalName || 'Facility & Wayfinding Desk'
                : `${patient.department} · ${patient.room.split(',')[0]}`}
            </div>
          </div>

          <nav className="sv-module-nav-list" aria-label="Role Navigation Features">
            {allowedModules.map((m) => (
              <Link
                key={m.id}
                to={m.path}
                className={`sv-module-nav-item ${m.id === activeModuleId ? 'active' : ''}`}
              >
                <span>
                  {activeRole === 'management' && m.id === 'navigation'
                    ? 'Hospital Map Studio'
                    : activeRole === 'doctor' && DOCTOR_SHORT_LABELS[m.id]
                      ? DOCTOR_SHORT_LABELS[m.id]
                      : m.shortTitle}
                </span>
              </Link>
            ))}
          </nav>

          {activeRole !== 'management' && (
            <div className="sv-voice-desk-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#b71c1c', letterSpacing: '0.06em' }}>
                  24/7 VOICE DESK
                </span>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#004540' }}>1800-204-8226</span>
              </div>
              <button type="button" className="sv-sos-test-btn" onClick={handleSosTest}>
                SOS Test (Red-Flag)
              </button>
            </div>
          )}
        </aside>
      )}

      <div className="sv-module-main">
        <header className="sv-breadcrumb-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {!panelOpen && (
              <button
                type="button"
                className="sv-open-nav-btn"
                onClick={() => setPanelOpen(true)}
                title="Open left navigation"
              >
                <span aria-hidden="true">☰</span> Open Navigation
              </button>
            )}
            <div style={{ fontSize: '14px', color: '#4c7068', fontWeight: 700 }}>
              <Link to="/" style={{ color: '#0c4a3e', textDecoration: 'none' }}>
                Home
              </Link>{' '}
              <span style={{ opacity: 0.45 }}>/</span>{' '}
              <Link to={ROLE_META[activeRole]?.defaultRoute || '/'} style={{ color: '#0c4a3e', textDecoration: 'none' }}>
                {ROLE_META[activeRole]?.label} Dashboard
              </Link>{' '}
              <span style={{ opacity: 0.45 }}>/</span>{' '}
              <span style={{ color: '#004540' }}>
                {activeModule.title}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 700 }}>
            <span className="sv-session-pill">
              {currentUser.name} · {activeRole === 'management' ? 'Map Only' : patient.token}
            </span>

            {isSpeaking && (
              <button type="button" onClick={stopSpeaking} className="sv-stop-audio-btn">
                ■ Stop Audio
              </button>
            )}

            <SettingsMenu />
          </div>
        </header>

        <main className="sv-workspace">
          {isAllowed ? (
            children
          ) : (
            <section className="sv-card" style={{ maxWidth: '640px', margin: '36px auto', textAlign: 'center' }}>
              <span className="sv-eyebrow">Role Access Boundary</span>
              <h1 className="sv-page-title" style={{ marginBottom: '10px' }}>
                Feature Restricted for {ROLE_META[activeRole]?.label}
              </h1>
              <p style={{ fontSize: '15px', color: '#4c7068', lineHeight: 1.5, marginBottom: '22px' }}>
                {activeRole === 'management'
                  ? 'Hospital Management accounts have dedicated access to Indoor Navigation to upload and apply hospital floor maps.'
                  : 'This feature is not part of your active role dashboard.'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <Link to={ROLE_META[activeRole]?.defaultRoute || '/'} className="sv-btn-primary">
                  Go to Your Dashboard →
                </Link>
              </div>
            </section>
          )}
        </main>
      </div>

      {isAllowed && (
        <div
          className={`sv-voice-dock ${panelOpen ? 'sv-voice-dock--with-panel' : ''}`}
          role="region"
          aria-label="Floating Voice Dock"
        >
          <div className="sv-voice-dock__inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`sv-mic-btn ${isListening ? 'listening' : ''}`}
                onClick={handleMicToggle}
              >
                {isListening ? (
                  <>
                    <span className="sv-wave-bars" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                    Listening ({language})...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🎙</span> Tap &amp; Speak ({language})
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={triggerRetryHint}
                className="sv-dock-retry-btn"
                title="Simulate missed audio retry prompt"
              >
                Retry Helper
              </button>

              {(interimTranscript || transcript || didNotCatch || error) && (
                <div style={{ fontSize: '12.5px', maxWidth: '340px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {didNotCatch ? (
                    <span style={{ color: '#ffa737', fontWeight: 700 }}>
                      {error || "Didn't catch that — speak again."}
                    </span>
                  ) : (
                    <span>
                      <strong style={{ color: '#c9e4bf' }}>Heard:</strong> “{interimTranscript || transcript}”
                    </span>
                  )}
                </div>
              )}
            </div>

            {simulatedChips.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11.5px', color: '#c9e4bf', fontWeight: 700, marginRight: '2px' }}>
                  Try Voice:
                </span>
                {simulatedChips.slice(0, 3).map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="sv-chip"
                    onClick={() => handleSimulatedChip(chip.text)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
