import React from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { MODULES } from '../data/swasthyaData';
import { MODULES_I18N } from '../i18n/translations';

export default function Footer() {
  const { currentUser, openAuthModal, language, t } = usePatient();

  const handleFeatureClick = (modTitle, e) => {
    if (!currentUser) {
      e.preventDefault();
      openAuthModal('signup', t('authSubSignup'));
    }
  };

  return (
    <footer className="footer">
      <div className="footer__background">
        <div className="container">
          <div className="footer__inner">
            <div className="footer__top">
              <div className="footer__top__left">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
                  <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                    <rect width="64" height="64" rx="16" fill="#fcf9f1" />
                    <path d="M18 32c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke="#004540" strokeWidth="3.5" strokeLinecap="round" />
                    <rect x="27" y="21" width="10" height="18" rx="5" fill="#ffa737" />
                    <path d="M22 33a10 10 0 0 0 20 0M32 43v7M25 50h14" stroke="#004540" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  <div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>SwasthyaVaani</div>
                    <div style={{ fontSize: '11px', letterSpacing: '0.12em', color: '#ffa737', fontWeight: 700 }}>
                      {t('brandTag')}
                    </div>
                  </div>
                </div>
                <p style={{ color: 'hsla(60, 44%, 96%, 0.78)', fontSize: '15px', lineHeight: 1.5 }}>
                  {t('footerDesc')}
                </p>
              </div>

              <div className="footer__top__right">
                <div className="footer__nav">
                  <div>
                    <h4>{t('footerCol1')}</h4>
                    <ul>
                      {MODULES.slice(0, 2).map((m) => {
                        const loc = MODULES_I18N[m.id]?.[language] || MODULES_I18N[m.id]?.['en-IN'];
                        return (
                          <li key={m.id}>
                            <Link to={m.path} onClick={(e) => handleFeatureClick(loc?.title || m.title, e)}>
                              {loc?.shortTitle || m.shortTitle}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div>
                    <h4>{t('footerCol2')}</h4>
                    <ul>
                      {MODULES.slice(2).map((m) => {
                        const loc = MODULES_I18N[m.id]?.[language] || MODULES_I18N[m.id]?.['en-IN'];
                        return (
                          <li key={m.id}>
                            <Link to={m.path} onClick={(e) => handleFeatureClick(loc?.title || m.title, e)}>
                              {loc?.shortTitle || m.shortTitle}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                <div className="footer__company-info">
                  <div>
                    <div style={{ fontSize: '13px', color: '#c9e4bf', fontWeight: 700 }}>{t('footerDeskTitle')}</div>
                    <a href="tel:18002048226" style={{ fontSize: '24px', fontWeight: 700, color: '#ffa737', display: 'block' }}>
                      1800-204-8226
                    </a>
                    <a
                      href="mailto:support@swasthyavoiceai.gmail.com"
                      style={{ fontSize: '15px', fontWeight: 700, color: '#fcf9f1', textDecoration: 'underline', marginTop: '4px', display: 'inline-block' }}
                    >
                      support@swasthyavoiceai.gmail.com
                    </a>
                  </div>
                  <div style={{ fontSize: '15px', color: 'hsla(60, 44%, 96%, 0.8)' }}>
                    {t('footerLanguages')}
                  </div>
                  <div style={{ fontSize: '14px', color: '#c9e4bf', fontWeight: 700 }}>
                    {t('hospitalAccessCode')}: SWASTHYA24
                  </div>
                </div>
              </div>
            </div>

            <div className="footer__bottom">
              <p>{t('footerCopy')}</p>
              <p style={{ color: '#ffa737', fontWeight: 700 }}>{t('footerNotice')}</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
