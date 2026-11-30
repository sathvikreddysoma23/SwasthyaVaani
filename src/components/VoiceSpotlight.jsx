import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { ArrowCircleRightIcon } from './Icons';
import { VoiceSpotlightVisual } from './SwasthyaArtwork';

export default function VoiceSpotlight() {
  const [copied, setCopied] = useState(false);
  const { currentUser, activeRole, openAuthModal, t } = usePatient();

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('SWASTHYA24');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="voice-app" data-aos="fade-up" className="financial-guidance">
      <div className="container">
        <div className="financial-guidance__container">
          <div className="financial-guidance__info">
            <h2 className="financial-guidance__title">{t('spotlightTitle')}</h2>

            <div className="financial-guidance__content">
              <p>{t('spotlightIntro')}</p>
              <ul>
                <li><strong>{t('spotlightB1Title')}</strong> {t('spotlightB1Desc')}</li>
                <li><strong>{t('spotlightB2Title')}</strong> {t('spotlightB2Desc')}</li>
                <li><strong>{t('spotlightB3Title')}</strong> {t('spotlightB3Desc')}</li>
              </ul>
            </div>

            <div className="sv-access-code-box">
              <div>
                <div style={{ fontSize: '11px', color: '#c9e4bf', fontWeight: 700, letterSpacing: '0.08em' }}>
                  {t('hospitalAccessCode')}
                </div>
                <code>SWASTHYA24</code>
              </div>
              <button type="button" className="sv-copy-btn" onClick={handleCopyCode}>
                {copied ? t('copied') : t('copyCode')}
              </button>
            </div>

            <div className="financial-guidance__links">
              {currentUser ? (
                <Link
                  className="outlined-button outlined-button--white"
                  to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                >
                  <span>{t('openYourDashboard')}</span>
                  <ArrowCircleRightIcon circleFill="#fff" arrowFill="#004540" />
                </Link>
              ) : (
                <button
                  type="button"
                  className="outlined-button outlined-button--white"
                  onClick={() => openAuthModal('signup', t('authSubSignup'))}
                >
                  <span>{t('signUpOpenCompanion')}</span>
                  <ArrowCircleRightIcon circleFill="#fff" arrowFill="#004540" />
                </button>
              )}
            </div>
          </div>

          <div className="financial-guidance__image">
            <div className="sv-spotlight-frame">
              <VoiceSpotlightVisual />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
