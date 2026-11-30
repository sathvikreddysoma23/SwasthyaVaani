import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { LANGUAGES, MODULES } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';
import { MODULES_I18N } from '../i18n/translations';
import SettingsMenu from './SettingsMenu';

export default function ModuleShell({
  activeModuleId,
  simulatedChips = [],
  onVoiceTranscript,
  hideVoiceDock = false,
  children,
}) {
  const {
    language,
    setLanguage,
    patient,
    panelOpen,
    setPanelOpen,
    currentUser,
    activeRole,
    canAccessModule,
    getAllowedModules,
    openAuthModal,
    t,
  } = usePatient();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      openAuthModal('signup', t('authSubSignup'));
      navigate('/', { replace: true });
    }
  }, [currentUser, navigate, openAuthModal, t]);

  const {
    isListening,
    isTranscribing,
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
  const activeLoc = MODULES_I18N[activeModule.id]?.[language] || MODULES_I18N[activeModule.id]?.['en-IN'];
  const allowedModules = getAllowedModules();
  const isAllowed = canAccessModule(activeModuleId);

  const roleUpper =
    activeRole === 'management'
      ? t('roleManagement').toUpperCase()
      : activeRole === 'doctor'
        ? t('roleDoctor').toUpperCase()
        : t('rolePatient').toUpperCase();

  const roleLabel =
    activeRole === 'management'
      ? t('roleManagement')
      : activeRole === 'doctor'
        ? t('roleDoctor')
        : t('rolePatient');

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

  return (
    <div className="sv-module-shell">
      {panelOpen && (
        <aside className="sv-left-panel" aria-label="SwasthyaVaani Navigation">
          <div className="sv-left-top-actions">
            <Link to={ROLE_META[activeRole]?.defaultRoute || '/'} className="sv-back-home-btn">
              <span aria-hidden="true">←</span> {t('backToDashboard')}
            </Link>
            <button
              type="button"
              className="sv-close-nav-btn"
              onClick={() => setPanelOpen(false)}
              title={t('closeNav')}
            >
              <span aria-hidden="true">✕</span> {t('closeNav')}
            </button>
          </div>

          <div className="sv-session-card">
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#d98617', letterSpacing: '0.07em', marginBottom: '4px' }}>
              {roleUpper}
            </div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#004540' }}>
              {currentUser.name}
            </div>
            {activeRole === 'management' && currentUser.hospitalName && (
              <div style={{ fontSize: '12px', color: '#4c7068', marginTop: '2px' }}>
                {currentUser.hospitalName}
              </div>
            )}
            {activeRole === 'doctor' && currentUser.department && (
              <div style={{ fontSize: '12px', color: '#4c7068', marginTop: '2px' }}>
                {currentUser.department}
              </div>
            )}
            {activeRole === 'patient' && (
              <div style={{ fontSize: '12px', color: '#4c7068', marginTop: '2px' }}>
                {patient.department}
              </div>
            )}
          </div>

          <nav className="sv-module-nav-list" aria-label="Role Navigation Features">
            {allowedModules.map((m) => {
              const loc = MODULES_I18N[m.id]?.[language] || MODULES_I18N[m.id]?.['en-IN'];
              return (
                <Link
                  key={m.id}
                  to={m.path}
                  className={`sv-module-nav-item ${m.id === activeModuleId ? 'active' : ''}`}
                >
                  <span>
                    {activeRole === 'management' && m.id === 'navigation'
                      ? t('hospitalMapStudioShort')
                      : loc?.shortTitle || m.shortTitle}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="sv-voice-desk-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#0c4a3e', letterSpacing: '0.06em' }}>
                {t('voiceDeskLabel').toUpperCase()}
              </span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#004540' }}>1800-204-8226</span>
            </div>
          </div>
        </aside>
      )}

      <div className={`sv-module-main ${hideVoiceDock ? 'sv-module-main--no-dock' : ''}`}>
        <header className="sv-breadcrumb-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {!panelOpen && (
              <button
                type="button"
                className="sv-open-nav-btn"
                onClick={() => setPanelOpen(true)}
                title={t('openNav')}
              >
                <span aria-hidden="true">☰</span> {t('openNav')}
              </button>
            )}
            <div style={{ fontSize: '14px', color: '#4c7068', fontWeight: 700 }}>
              <Link to="/" style={{ color: '#0c4a3e', textDecoration: 'none' }}>
                {t('homeLabel')}
              </Link>{' '}
              <span style={{ opacity: 0.45 }}>/</span>{' '}
              <Link to={ROLE_META[activeRole]?.defaultRoute || '/'} style={{ color: '#0c4a3e', textDecoration: 'none' }}>
                {roleLabel} {t('dashboardWord')}
              </Link>{' '}
              <span style={{ opacity: 0.45 }}>/</span>{' '}
              <span style={{ color: '#004540' }}>
                {activeLoc?.title || activeModule.title}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 700, flexWrap: 'wrap' }}>
            <div className="sv-topbar-lang" role="group" aria-label={t('preferredLanguage')}>
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`sv-topbar-lang__btn ${language === l.code ? 'active' : ''}`}
                  onClick={() => setLanguage(l.code)}
                  title={l.name}
                >
                  {l.short}
                </button>
              ))}
            </div>

            <span className="sv-session-pill">{currentUser.name}</span>

            {isSpeaking && (
              <button type="button" onClick={stopSpeaking} className="sv-stop-audio-btn">
                ■ {t('stopAudio')}
              </button>
            )}

            <SettingsMenu />
          </div>
        </header>

        <main className="sv-workspace">
          {isAllowed ? (
            <motion.div
              key={activeModuleId}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          ) : (
            <section className="sv-card" style={{ maxWidth: '640px', margin: '36px auto', textAlign: 'center' }}>
              <h1 className="sv-page-title" style={{ marginBottom: '10px' }}>
                {t('restrictedHeading')} {roleLabel}
              </h1>
              <p style={{ fontSize: '15px', color: '#4c7068', lineHeight: 1.5, marginBottom: '22px' }}>
                {activeRole === 'management' ? t('restrictedMgmtCard') : t('restrictedOtherCard')}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <Link to={ROLE_META[activeRole]?.defaultRoute || '/'} className="sv-btn-primary">
                  {t('goToDashboard')}
                </Link>
              </div>
            </section>
          )}
        </main>
      </div>

      {!hideVoiceDock && isAllowed && (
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
                disabled={isTranscribing}
              >
                {isTranscribing ? (
                  <>Converting audio...</>
                ) : isListening ? (
                  <>
                    <span className="sv-wave-bars" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                    {t('listening')} ({language})...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🎙</span> {t('tapAndSpeak')} ({language})
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={triggerRetryHint}
                className="sv-dock-retry-btn"
                title={t('retryHelper')}
              >
                {t('retryHelper')}
              </button>

              {(interimTranscript || transcript || didNotCatch || error) && (
                <div style={{ fontSize: '12.5px', maxWidth: '340px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {didNotCatch ? (
                    <span style={{ color: '#ffa737', fontWeight: 700 }}>
                      {error || t('didNotCatchMsg')}
                    </span>
                  ) : (
                    <span>
                      <strong style={{ color: '#c9e4bf' }}>{t('heardLabel')}</strong> “{interimTranscript || transcript}”
                    </span>
                  )}
                </div>
              )}
            </div>

            {simulatedChips.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11.5px', color: '#c9e4bf', fontWeight: 700, marginRight: '2px' }}>
                  {t('tryVoice')}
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
