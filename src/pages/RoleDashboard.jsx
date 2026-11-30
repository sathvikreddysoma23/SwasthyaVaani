import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import SettingsMenu from '../components/SettingsMenu';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { LANGUAGES, MODULES } from '../data/swasthyaData';
import { MODULES_I18N } from '../i18n/translations';

export default function RoleDashboard({ expectedRole }) {
  const {
    patient,
    currentUser,
    activeRole,
    getAllowedModules,
    openAuthModal,
    hospitalMapConfig,
    language,
    setLanguage,
    t,
  } = usePatient();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      openAuthModal('signup', t('authSubSignup'));
      navigate('/', { replace: true });
    }
  }, [currentUser, navigate, openAuthModal, t]);

  if (!currentUser) return null;

  if (expectedRole && currentUser.role !== expectedRole) {
    return <Navigate to={ROLE_META[currentUser.role]?.defaultRoute || '/'} replace />;
  }

  if (!expectedRole) {
    return <Navigate to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'} replace />;
  }

  const effectiveRole = currentUser.role;
  const roleBadge =
    effectiveRole === 'management'
      ? t('mgmtPortal')
      : effectiveRole === 'doctor'
        ? t('doctorWorkspace')
        : t('patientPortal');
  const roleLabel =
    effectiveRole === 'management'
      ? t('roleManagement')
      : effectiveRole === 'doctor'
        ? t('roleDoctor')
        : t('rolePatient');

  const allowedModules =
    effectiveRole === 'management'
      ? MODULES.filter((m) => m.id === 'navigation')
      : effectiveRole === 'doctor'
        ? MODULES.filter((m) => ['brief', 'translator', 'prescription'].includes(m.id))
        : getAllowedModules();

  return (
    <div className="sv-dashboard-page">
      <header className="sv-dash-header">
        <div className="container">
          <div className="sv-dash-header__inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <Link to="/" className="sv-brand" aria-label="SwasthyaVaani">
                <svg className="sv-brand__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <rect width="64" height="64" rx="16" fill="#004540" />
                  <path d="M18 32c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke="#c9e4bf" strokeWidth="3.5" strokeLinecap="round" />
                  <rect x="27" y="21" width="10" height="18" rx="5" fill="#ffa737" />
                  <path d="M22 33a10 10 0 0 0 20 0M32 43v7M25 50h14" stroke="#fcf9f1" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span className="sv-brand__text">
                  <span className="sv-brand__name">SwasthyaVaani</span>
                  <span className="sv-brand__tag">{roleBadge}</span>
                </span>
              </Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="sv-lang-switcher" role="group" aria-label={t('preferredLanguage')}>
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    className={`sv-lang-btn ${language === l.code ? 'active' : ''}`}
                    onClick={() => setLanguage(l.code)}
                    title={l.name}
                  >
                    {l.short}
                  </button>
                ))}
              </div>

              <span className="sv-session-pill" style={{ fontWeight: 700 }}>
                {roleLabel}: {currentUser.name}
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
              <span className="sv-eyebrow">{roleBadge}</span>
              <h1 className="sv-dash-title">
                {effectiveRole === 'management'
                  ? t('navTitleMgmt')
                  : `${t('welcome')}, ${currentUser.name}`}
              </h1>
              <p className="sv-dash-subtitle">
                {effectiveRole === 'management'
                  ? `${hospitalMapConfig.hospitalName} · ${t('dashSubMgmt')}`
                  : effectiveRole === 'doctor'
                    ? `${t('labelDepartment')}: ${currentUser.department || patient.department} · ${t('dashSubDoctor')}`
                    : t('dashSubPatient')}
              </p>
            </div>
          </div>

          <motion.div
            className="sv-modules-grid"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
          >
            {allowedModules.map((mod) => {
              const loc = MODULES_I18N[mod.id]?.[language] || MODULES_I18N[mod.id]?.['en-IN'];
              const cardTitle =
                effectiveRole === 'management' && loc?.mgmtTitle
                  ? loc.mgmtTitle
                  : effectiveRole === 'doctor' && loc?.docTitle
                    ? loc.docTitle
                    : loc?.title || mod.title;
              const cardSummary =
                effectiveRole === 'management' && loc?.mgmtSummary
                  ? loc.mgmtSummary
                  : effectiveRole === 'doctor' && loc?.docSummary
                    ? loc.docSummary
                    : loc?.summary || mod.summary;
              const cardCta =
                effectiveRole === 'management' && loc?.mgmtCta
                  ? loc.mgmtCta
                  : effectiveRole === 'doctor' && loc?.docCta
                    ? loc.docCta
                    : loc?.cta || mod.cta;

              return (
                <motion.div
                  key={mod.id}
                  variants={{
                    hidden: { opacity: 0, y: 20, scale: 0.98 },
                    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: 'easeOut' } },
                  }}
                  whileHover={{ y: -6, rotateX: 2, rotateY: -2, transition: { duration: 0.2 } }}
                  style={{ transformPerspective: 1000 }}
                >
                  <Link to={mod.path} className="sv-module-card" style={{ height: '100%' }}>
                    <div className="sv-module-card__overlay" />
                    <h2 className="sv-module-card__title">{cardTitle}</h2>
                    <p className="sv-module-card__desc">{cardSummary}</p>
                    <span className="sv-module-card__button">
                      {cardCta}
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
