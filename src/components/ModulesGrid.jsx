import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { MODULES } from '../data/swasthyaData';
import { MODULES_I18N } from '../i18n/translations';
import { ArrowCircleDownIcon } from './Icons';
import { WhoWeHelpVisual } from './SwasthyaArtwork';

export default function ModulesGrid() {
  const { activeRole, currentUser, canAccessModule, openAuthModal, language, t } = usePatient();

  const scrollToModules = (e) => {
    e.preventDefault();
    const el = document.getElementById('how-we-help');
    if (el) {
      const headerH = document.getElementById('header')?.offsetHeight || 0;
      window.scrollTo({ top: el.offsetTop - headerH, behavior: 'smooth' });
    }
  };

  return (
    <>
      <section id="who" data-aos="fade-up">
        <div className="container">
          <div className="text_right_image_left">
            <div className="image_block">
              <div className="image_block__content">
                <div className="sv-tilted-frame">
                  <WhoWeHelpVisual />
                </div>
              </div>
            </div>

            <div className="text_block">
              <h2 className="title__heading">{t('whoHeading')}</h2>
              <div className="subtitle">
                <p>{t('whoSub1')}</p>
              </div>
              <div className="subtitle_second">
                <p>{t('whoSub2')}</p>
              </div>

              <div className="text_right_image_left__buttons">
                <a href="#how-we-help" onClick={scrollToModules} className="outlined-button">
                  {t('whoBtnPreview')}
                  <ArrowCircleDownIcon />
                </a>
                {currentUser ? (
                  <Link
                    to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                    className="outlined-button"
                  >
                    {t('openYourDashboard')}
                    <ArrowCircleDownIcon />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="outlined-button"
                    onClick={() => openAuthModal('signup', t('authSubSignup'))}
                  >
                    {t('whoBtnSignup')}
                    <ArrowCircleDownIcon />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-we-help" data-aos="fade-up" className="how">
        <div className="container">
          <div className="how__inner">
            <div className="how__row-top">
              <div className="how__heading">
                <p>
                  <b>
                    {currentUser && activeRole === 'management'
                      ? t('featuresHeadingMgmt')
                      : currentUser && activeRole === 'doctor'
                        ? t('featuresHeadingDoctor')
                        : t('featuresHeadingPatient')}
                  </b>
                </p>
              </div>
              <div className="how__paragraph">
                {!currentUser
                  ? t('featuresDescGuest')
                  : activeRole === 'management'
                    ? t('featuresDescMgmt')
                    : activeRole === 'doctor'
                      ? t('featuresDescDoctor')
                      : t('featuresDescPatient')}
              </div>
            </div>

            <div className="sv-modules-grid">
              {MODULES.map((mod) => {
                const loc = MODULES_I18N[mod.id]?.[language] || MODULES_I18N[mod.id]?.['en-IN'];

                if (!currentUser) {
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className="sv-module-card"
                      style={{ textAlign: 'left', border: 0 }}
                      onClick={() => openAuthModal('signup', t('authSubSignup'))}
                    >
                      <div className="sv-module-card__overlay" />
                      <h3 className="sv-module-card__title">{loc?.title || mod.title}</h3>
                      <p className="sv-module-card__desc">{loc?.summary || mod.summary}</p>
                      <span className="sv-module-card__button">
                        {t('signUpToUse')}
                        <span aria-hidden="true">→</span>
                      </span>
                    </button>
                  );
                }

                const allowed = canAccessModule(mod.id);
                if (!allowed) {
                  return (
                    <div
                      key={mod.id}
                      className="sv-module-card sv-module-card--locked"
                      aria-disabled="true"
                    >
                      <h3 className="sv-module-card__title">{loc?.title || mod.title}</h3>
                      <p className="sv-module-card__desc">
                        {activeRole === 'management' ? t('restrictedMgmtCard') : t('restrictedOtherCard')}
                      </p>
                      <span className="sv-module-card__button">{t('roleRestricted')}</span>
                    </div>
                  );
                }

                const cardTitle =
                  activeRole === 'management' && loc?.mgmtTitle
                    ? loc.mgmtTitle
                    : activeRole === 'doctor' && loc?.docTitle
                      ? loc.docTitle
                      : loc?.title || mod.title;
                const cardSummary =
                  activeRole === 'management' && loc?.mgmtSummary
                    ? loc.mgmtSummary
                    : activeRole === 'doctor' && loc?.docSummary
                      ? loc.docSummary
                      : loc?.summary || mod.summary;
                const cardCta =
                  activeRole === 'management' && loc?.mgmtCta
                    ? loc.mgmtCta
                    : activeRole === 'doctor' && loc?.docCta
                      ? loc.docCta
                      : loc?.cta || mod.cta;

                return (
                  <Link key={mod.id} to={mod.path} className="sv-module-card">
                    <div className="sv-module-card__overlay" />
                    <h3 className="sv-module-card__title">{cardTitle}</h3>
                    <p className="sv-module-card__desc">{cardSummary}</p>
                    <span className="sv-module-card__button">
                      {cardCta}
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
