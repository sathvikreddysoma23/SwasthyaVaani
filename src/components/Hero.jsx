import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { ArrowCircleDownIcon } from './Icons';
import { HeroHospitalVisual } from './SwasthyaArtwork';

export default function Hero() {
  const { activeRole, currentUser, openAuthModal } = usePatient();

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

  const primaryCta = currentUser
    ? {
        label: `Open ${ROLE_META[activeRole]?.label} Dashboard`,
        to: ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient',
      }
    : null;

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
                  {ROLE_META[activeRole]?.badge} · {currentUser.name}
                </div>
              )}

              <h1 className="title__heading">Your Hospital Journey, Guided in Your Own Voice</h1>
              <div className="subtitle">
                <p>
                  Over 89% of Indians do not speak English, yet India sees 4B+ outpatient (OPD) visits every year filled
                  with English forms, complex wings, and rushed consultations.
                </p>
                <p style={{ marginTop: '14px' }}>
                  SwasthyaVaani guides rural, elderly, and first-time patients through indoor wayfinding, pre-visit briefs,
                  live doctor translation, and prescription clarity in Hindi, Telugu, Tamil, Kannada, Hinglish, and English.
                </p>
              </div>
              <div className="home-hero__buttons" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {currentUser ? (
                  <Link to={primaryCta.to} className="outlined-button">
                    {primaryCta.label}
                    <ArrowCircleDownIcon />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      className="outlined-button"
                      onClick={() =>
                        openAuthModal('signup', 'Please sign up or log in first to unlock SwasthyaVaani features.')
                      }
                    >
                      Sign up to Start
                      <ArrowCircleDownIcon />
                    </button>
                    <a href="#how-we-help" onClick={scrollToFeatures} className="outlined-button">
                      Explore Product Overview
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
                    ? 'Doctor OPD Console'
                    : currentUser && activeRole === 'management'
                      ? 'Apply Hospital Floor Map'
                      : 'Need Help at a Hospital?'}
                </h3>
                <div className="home-hero__card__paragraph">
                  {currentUser && activeRole === 'doctor'
                    ? 'Review structured 3-bullet English briefs, translate live consults, and send native voice Rx instructions.'
                    : currentUser && activeRole === 'management'
                      ? 'Hospital Management has dedicated access to Indoor Navigation to upload floor layouts and configure wing directions.'
                      : 'Spoken indoor hospital wayfinding, pre-visit symptom briefs, doctor translation, and native prescription explanations.'}
                </div>
                {currentUser ? (
                  <Link
                    to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                    className="home-hero__card__button"
                  >
                    {activeRole === 'management'
                      ? 'Open Navigation Map Studio'
                      : activeRole === 'doctor'
                        ? 'Open Doctor Dashboard'
                        : 'Open Patient Dashboard'}
                    <ArrowCircleDownIcon />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="home-hero__card__button"
                    style={{ background: 'transparent', border: 0, textAlign: 'left', padding: 0 }}
                    onClick={() =>
                      openAuthModal('signup', 'Sign up as Patient, Doctor, or Hospital Management to get started.')
                    }
                  >
                    Sign up to Get Started
                    <ArrowCircleDownIcon />
                  </button>
                )}
              </div>

              <div className="home-hero__card">
                <h3 className="home-hero__card__heading">Deploy in Your Hospital?</h3>
                <div className="home-hero__card__paragraph">
                  Cut front-desk bottlenecks by 40%, detect 100% of red-flag emergencies early, and equip doctors with
                  instant English briefs.
                </div>
                <a href="#support-in-numbers" onClick={scrollToImpact} className="home-hero__card__button">
                  View Impact &amp; Pilot Data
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
