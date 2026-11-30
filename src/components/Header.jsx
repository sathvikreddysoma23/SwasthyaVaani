import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { LANGUAGES, SEARCH_INDEX } from '../data/swasthyaData';
import { MODULES_I18N } from '../i18n/translations';
import AuthModal from './AuthModal';
import SettingsMenu from './SettingsMenu';

export default function Header() {
  const {
    language,
    setLanguage,
    currentUser,
    activeRole,
    openAuthModal,
    getAllowedModules,
    t,
  } = usePatient();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');

  const allowedModules = getAllowedModules();
  const visibleSearchItems = SEARCH_INDEX.filter((item) => {
    if (!item.to.startsWith('/module/')) return true;
    const modId = item.to.replace('/module/', '');
    return allowedModules.some((m) => m.id === modId);
  });

  useEffect(() => {
    document.body.classList.toggle('focus_bg', searchOpen || mobileOpen);
    document.body.classList.toggle('overflow-hidden', mobileOpen);
  }, [searchOpen, mobileOpen]);

  const scrollToSection = (id, e) => {
    e?.preventDefault();
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const headerH = document.getElementById('header')?.offsetHeight || 0;
      window.scrollTo({ top: el.offsetTop - headerH, behavior: 'smooth' });
    }
  };

  const handleProtectedLinkClick = (to, e) => {
    setMobileOpen(false);
    if (!currentUser) {
      e?.preventDefault();
      openAuthModal('signup', t('authSubSignup'));
      return;
    }
    if (to) navigate(to);
  };

  const results =
    query.trim().length >= 1
      ? visibleSearchItems.filter(
          (item) =>
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.section.toLowerCase().includes(query.toLowerCase())
        )
      : visibleSearchItems.slice(0, 6);

  const handleSearchNavigate = (to, e) => {
    e.preventDefault();
    setSearchOpen(false);
    setQuery('');
    if (to.startsWith('/#')) {
      const id = to.slice(2);
      scrollToSection(id);
    } else if (!currentUser) {
      openAuthModal('signup', t('authSubSignup'));
    } else {
      navigate(to);
    }
  };

  return (
    <>
      <header id="header" className="header">
        <div className="header_content">
          <div className="container">
            <div className="header__desktop">
              <div className="header__inner">
                <div className="header__left">
                  <Link to="/" className="sv-brand" aria-label="SwasthyaVaani Home">
                    <svg className="sv-brand__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                      <rect width="64" height="64" rx="16" fill="#004540" />
                      <path d="M18 32c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke="#c9e4bf" strokeWidth="3.5" strokeLinecap="round" />
                      <rect x="27" y="21" width="10" height="18" rx="5" fill="#ffa737" />
                      <path d="M22 33a10 10 0 0 0 20 0M32 43v7M25 50h14" stroke="#fcf9f1" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    <span className="sv-brand__text">
                      <span className="sv-brand__name">SwasthyaVaani</span>
                      <span className="sv-brand__tag">{t('brandTag')}</span>
                    </span>
                  </Link>

                  <div className="header__nav">
                    <nav className="header-menu" aria-label="Primary Navigation">
                      <ul className="menu">
                        <li>
                          <a href="#reach-out-section" onClick={(e) => scrollToSection('reach-out-section', e)}>
                            {t('navGetHelp')}
                          </a>
                        </li>

                        <li>
                          <a href="#how-we-help" onClick={(e) => scrollToSection('how-we-help', e)}>
                            {activeRole === 'management' && currentUser ? t('navHospitalMap') : t('navFeatures')}
                          </a>
                          <div className="sub-menu-wrapper">
                            <ul className="sub-menu">
                              {allowedModules.map((m) => {
                                const loc = MODULES_I18N[m.id]?.[language] || MODULES_I18N[m.id]?.['en-IN'];
                                return (
                                  <li key={m.id}>
                                    <Link to={m.path} onClick={(e) => handleProtectedLinkClick(null, e)}>
                                      {loc?.shortTitle || m.shortTitle}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </li>

                        <li>
                          <a href="#support-in-numbers" onClick={(e) => scrollToSection('support-in-numbers', e)}>
                            {t('navImpact')}
                          </a>
                        </li>

                        <li>
                          <a href="#voice-app" onClick={(e) => scrollToSection('voice-app', e)}>
                            {t('navVoiceApp')}
                          </a>
                        </li>

                        <li>
                          <a href="#insights" onClick={(e) => scrollToSection('insights', e)}>
                            {t('navInsights')}
                          </a>
                        </li>

                        <li className="sv-header-auth-li">
                          {currentUser ? (
                            <div className="sv-auth-nav-actions">
                              <Link
                                to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                                className="sv-nav-signup-btn"
                                style={{ textDecoration: 'none' }}
                              >
                                {t('navDashboard')}
                              </Link>
                              <SettingsMenu />
                            </div>
                          ) : (
                            <div className="sv-auth-nav-actions">
                              <button
                                type="button"
                                className="sv-nav-login-btn"
                                onClick={() => openAuthModal('login')}
                              >
                                {t('navLogin')}
                              </button>
                              <button
                                type="button"
                                className="sv-nav-signup-btn"
                                onClick={() => openAuthModal('signup')}
                              >
                                {t('navSignup')}
                              </button>
                            </div>
                          )}
                        </li>
                      </ul>
                    </nav>
                  </div>
                </div>

                <div className="header__right">
                  <div className="sv-lang-switcher" role="group" aria-label="Language Switcher">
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

                  <button
                    type="button"
                    className="header_search"
                    aria-label="Search"
                    onClick={() => setSearchOpen(true)}
                  >
                    <svg width="24" height="24" viewBox="0 0 32 31" fill="none">
                      <path
                        d="M3.58323 3.48053C5.9701 1.20989 9.10049 0.0742188 12.2309 0.0742188C15.3613 0.0742188 18.4917 1.20989 20.8786 3.48053C23.2676 5.74909 24.4625 8.72431 24.4625 11.6995C24.4625 14.2756 23.5663 16.8489 21.7776 18.9661L31.6056 28.3069C32.1315 28.8067 32.1315 29.6155 31.6056 30.1132C31.0819 30.613 30.231 30.613 29.7052 30.1132L19.8772 20.7724C17.6496 22.4724 14.9413 23.3249 12.2316 23.3249C9.10122 23.3249 5.97083 22.1892 3.58396 19.9186C1.1949 17.65 0 14.6748 0 11.6995C0 8.72431 1.1949 5.74909 3.58396 3.48053H3.58323ZM12.2309 2.63017C9.78997 2.63017 7.34686 3.51593 5.48367 5.28677C3.62048 7.0576 2.68852 9.37753 2.68852 11.6995C2.68852 14.0216 3.62048 16.3415 5.48367 18.1123C7.34686 19.8832 9.78997 20.7689 12.2309 20.7689C14.6718 20.7689 17.1149 19.8832 18.9781 18.1123C20.8413 16.3415 21.7733 14.0216 21.7733 11.6995C21.7733 9.37753 20.8413 7.0576 18.9781 5.28677C17.1149 3.51593 14.674 2.63017 12.2309 2.63017Z"
                        fill="#FAFAF2"
                      />
                    </svg>
                  </button>

                  <a href="tel:18002048226" className="header__phone-info">
                    <span>
                      <span>{t('voiceDeskLabel')}</span>
                      <span className="phone-number">1800-204-8226</span>
                    </span>
                  </a>

                  <button
                    type="button"
                    className="header__mobile__hamburger"
                    aria-label="Toggle Menu"
                    onClick={() => setMobileOpen((v) => !v)}
                  >
                    {mobileOpen ? (
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                        <path d="M5 5l14 14M19 5L5 19" stroke="#004540" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    ) : (
                      <svg width="28" height="24" viewBox="0 0 28 24" fill="none">
                        <path d="M2 4h24M2 12h24M2 20h24" stroke="#004540" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className={`header__mobile__bottom ${mobileOpen ? 'show' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <div className="sv-lang-switcher" role="group" aria-label="Mobile Language Switcher">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    className={`sv-lang-btn ${language === l.code ? 'active' : ''}`}
                    onClick={() => setLanguage(l.code)}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '18px' }}>
              {currentUser ? (
                <>
                  <Link
                    to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                    className="sv-nav-signup-btn"
                    onClick={() => setMobileOpen(false)}
                  >
                    {t('navDashboard')}
                  </Link>
                  <SettingsMenu />
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="sv-nav-login-btn"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal('login');
                    }}
                  >
                    {t('navLogin')}
                  </button>
                  <button
                    type="button"
                    className="sv-nav-signup-btn"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal('signup');
                    }}
                  >
                    {t('navSignup')}
                  </button>
                </>
              )}
            </div>

            <nav className="header-menu">
              <ul className="menu">
                <li><a href="#reach-out-section" onClick={(e) => scrollToSection('reach-out-section', e)}>{t('navGetHelp')}</a></li>
                <li>
                  <a href="#how-we-help" onClick={(e) => scrollToSection('how-we-help', e)}>
                    {activeRole === 'management' && currentUser ? t('navHospitalMap') : t('navFeatures')}
                  </a>
                  <ul className="sub-menu">
                    {allowedModules.map((m) => {
                      const loc = MODULES_I18N[m.id]?.[language] || MODULES_I18N[m.id]?.['en-IN'];
                      return (
                        <li key={m.id}>
                          <Link to={m.path} onClick={(e) => handleProtectedLinkClick(null, e)}>
                            {loc?.shortTitle || m.shortTitle}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
                <li><a href="#support-in-numbers" onClick={(e) => scrollToSection('support-in-numbers', e)}>{t('navImpact')}</a></li>
                <li><a href="#voice-app" onClick={(e) => scrollToSection('voice-app', e)}>{t('navVoiceApp')}</a></li>
                <li><a href="#insights" onClick={(e) => scrollToSection('insights', e)}>{t('navInsights')}</a></li>
              </ul>
            </nav>
          </div>

          <div className={`header_search_block ${searchOpen ? 'active_search' : ''}`}>
            <div className="container">
              <div className="header_search_block__form">
                <form
                  role="search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (results[0]) handleSearchNavigate(results[0].to, e);
                  }}
                >
                  <div className="swp-flex--row">
                    <input
                      type="search"
                      placeholder={t('searchPlaceholder')}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      aria-label="Search SwasthyaVaani"
                      autoFocus={searchOpen}
                    />
                  </div>

                  {searchOpen && (
                    <div className="searchwp-live-search-results">
                      <ul className="searchwp-live-search-results-container">
                        {results.map((item) => (
                          <li key={item.title} className="searchwp-live-search-result">
                            <a href={item.to} onClick={(e) => handleSearchNavigate(item.to, e)}>
                              <strong>{item.section}:</strong> {item.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </form>

                <div className="close_search" onClick={() => setSearchOpen(false)} role="button" tabIndex={0}>
                  {t('close')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={`bg_block ${searchOpen ? 'active' : ''}`} onClick={() => setSearchOpen(false)} />
      <AuthModal />
    </>
  );
}
