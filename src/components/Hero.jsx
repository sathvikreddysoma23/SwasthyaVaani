import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { ArrowCircleDownIcon } from './Icons';
import { HeroHospitalVisual } from './SwasthyaArtwork';

export default function Hero() {
  const { activeRole, currentUser, openAuthModal, t } = usePatient();

  const scrollToImpact = (e) => {
    e.preventDefault();
    const el = document.getElementById('support-in-numbers');
    if (el) {
      const headerH = document.getElementById('header')?.offsetHeight || 0;
      window.scrollTo({ top: el.offsetTop - headerH, behavior: 'smooth' });
    }
  };

  const scrollToFeatures = (e) => {
    e.preventDefault();
    const el = document.getElementById('how-we-help');
    if (el) {
      const headerH = document.getElementById('header')?.offsetHeight || 0;
      window.scrollTo({ top: el.offsetTop - headerH, behavior: 'smooth' });
    }
  };

  const roleBadgeLabel =
    activeRole === 'management'
      ? t('mgmtPortal')
      : activeRole === 'doctor'
        ? t('doctorWorkspace')
        : t('patientPortal');

  return (
    <section id="top" className="home-hero">
      <div className="container">
        <div className="home-hero__row">
          <div className="home-hero__content">
            <div className="dann">
              {currentUser && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: '#d9edd4',
                    color: '#004540',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: 700,
                    marginBottom: '14px',
                  }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ffa737' }} />
                  {roleBadgeLabel} · {currentUser.name}
                </div>
              )}

              <h1 className="title__heading">{t('heroTitle')}</h1>
              <div className="subtitle">
                <p>{t('heroP1')}</p>
                <p style={{ marginTop: '14px' }}>{t('heroP2')}</p>
              </div>
              <div className="home-hero__buttons" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {currentUser ? (
                  <Link
                    to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                    className="outlined-button"
                  >
                    {t('openYourDashboard')}
                    <ArrowCircleDownIcon />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      className="outlined-button"
                      onClick={() => openAuthModal('signup', t('authSubSignup'))}
                    >
                      {t('heroSignupBtn')}
                      <ArrowCircleDownIcon />
                    </button>
                    <a href="#how-we-help" onClick={scrollToFeatures} className="outlined-button">
                      {t('heroExploreBtn')}
                      <ArrowCircleDownIcon />
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="home-hero__image">
            <div className="home-hero__image__content">
              <div className="sv-hero-svg-frame">
                <HeroHospitalVisual />
              </div>
            </div>

            <div className="home-hero__cards">
              <div className="home-hero__card">
                <h3 className="home-hero__card__heading">
                  {currentUser && activeRole === 'doctor'
                    ? t('heroCardHelpDocTitle')
                    : currentUser && activeRole === 'management'
                      ? t('heroCardHelpMgmtTitle')
                      : t('heroCardHelpTitle')}
                </h3>
                <div className="home-hero__card__paragraph">
                  {currentUser && activeRole === 'doctor'
                    ? t('heroCardHelpDocDesc')
                    : currentUser && activeRole === 'management'
                      ? t('heroCardHelpMgmtDesc')
                      : t('heroCardHelpDesc')}
                </div>
                {currentUser ? (
                  <Link
                    to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                    className="home-hero__card__button"
                  >
                    {activeRole === 'management'
                      ? t('heroCardOpenMgmt')
                      : activeRole === 'doctor'
                        ? t('heroCardOpenDoctor')
                        : t('heroCardOpenPatient')}
                    <ArrowCircleDownIcon />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="home-hero__card__button"
                    style={{ background: 'transparent', border: 0, textAlign: 'left', padding: 0 }}
                    onClick={() => openAuthModal('signup', t('authSubSignup'))}
                  >
                    {t('heroCardSignupBtn')}
                    <ArrowCircleDownIcon />
                  </button>
                )}
              </div>

              <div className="home-hero__card">
                <h3 className="home-hero__card__heading">{t('heroCardDeployTitle')}</h3>
                <div className="home-hero__card__paragraph">{t('heroCardDeployDesc')}</div>
                <a href="#support-in-numbers" onClick={scrollToImpact} className="home-hero__card__button">
                  {t('heroCardDeployBtn')}
                  <ArrowCircleDownIcon />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
