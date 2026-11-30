import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { MODULES } from '../data/swasthyaData';
import { ArrowCircleDownIcon } from './Icons';
import { WhoWeHelpVisual } from './SwasthyaArtwork';

const DOCTOR_CARD_OVERRIDES = {
  triage: {
    title: 'Red-Flag Emergency Escalations',
    summary: 'Monitor deterministic emergency triggers and Wing A Casualty priority flags ahead of cabin entry.',
    cta: 'Open Alert Monitor',
  },
  brief: {
    title: 'Pre-Visit Clinical Patient Briefs',
    summary: 'Read crisp 3-bullet English intake summaries (Complaint, Duration, History) synced to each visit.',
    cta: 'Review Briefs',
  },
  translator: {
    title: 'Doctor ↔ Patient Live Translator',
    summary: 'Speak clinical instructions in English and deliver instant native-language voice replies to patients.',
    cta: 'Open Translator',
  },
  prescription: {
    title: 'Prescribe & Send Voice Rx Guide',
    summary: 'Issue structured prescriptions that automatically generate native-language Morning/Afternoon/Night audio.',
    cta: 'Open Rx Console',
  },
};

export default function ModulesGrid() {
  const { activeRole, currentUser, canAccessModule, openAuthModal } = usePatient();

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
              <h2 className="title__heading">Built for Patients, Doctors &amp; Hospital Teams</h2>
              <div className="subtitle">
                <p>
                  Three tailored portals — voice guidance for Patients, clinical workflows for Doctors, and dedicated map
                  management for Hospital Teams.
                </p>
              </div>
              <div className="subtitle_second">
                <p>
                  Whether you are a <strong>Patient</strong> needing indoor wayfinding and native medicine instructions, a{' '}
                  <strong>Doctor</strong> reviewing pre-visit briefs and translating consults, or{' '}
                  <strong>Hospital Management</strong> applying custom wing floor maps, sign up to enter your role workspace.
                </p>
              </div>

              <div className="text_right_image_left__buttons">
                <a href="#how-we-help" onClick={scrollToModules} className="outlined-button">
                  Preview Product Features
                  <ArrowCircleDownIcon />
                </a>
                {currentUser ? (
                  <Link
                    to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                    className="outlined-button"
                  >
                    Open {ROLE_META[activeRole]?.label} Dashboard
                    <ArrowCircleDownIcon />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="outlined-button"
                    onClick={() => openAuthModal('signup', 'Create your Patient, Doctor, or Hospital Management account to start.')}
                  >
                    Sign up to Get Started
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
                      ? 'Hospital Management · Map Access'
                      : currentUser && activeRole === 'doctor'
                        ? 'Doctor Clinical Tools'
                        : 'Core Voice Features'}
                  </b>
                </p>
              </div>
              <div className="how__paragraph">
                {!currentUser
                  ? 'Explore what SwasthyaVaani offers across Patient, Doctor, and Hospital Management roles. Sign up or log in to unlock interactive access.'
                  : activeRole === 'management'
                    ? 'Hospital Management accounts have exclusive access to Indoor Navigation so you can upload and apply your campus floor map.'
                    : activeRole === 'doctor'
                      ? 'Clinical tools tailored for doctors: red-flag escalations, English briefs, live translation, and Rx delivery.'
                      : 'End-to-end multilingual support inside the hospital — click any feature card below to open it.'}
              </div>
            </div>

            <div className="sv-modules-grid">
              {MODULES.map((mod) => {
                // When NOT signed in, display all features as showcase cards that prompt Sign up / Log in when clicked
                if (!currentUser) {
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className="sv-module-card"
                      style={{ textAlign: 'left', border: 0 }}
                      onClick={() =>
                        openAuthModal('signup', `Please sign up or log in first to open "${mod.title}".`)
                      }
                    >
                      <div className="sv-module-card__overlay" />
                      <h3 className="sv-module-card__title">{mod.title}</h3>
                      <p className="sv-module-card__desc">{mod.summary}</p>
                      <span className="sv-module-card__button">
                        Sign up to Use
                        <span aria-hidden="true">→</span>
                      </span>
                    </button>
                  );
                }

                const allowed = canAccessModule(mod.id);
                const docOverride = activeRole === 'doctor' ? DOCTOR_CARD_OVERRIDES[mod.id] : null;
                const mgmtTitle =
                  activeRole === 'management' && mod.id === 'navigation'
                    ? 'Indoor Navigation & Hospital Map Studio'
                    : null;
                const mgmtDesc =
                  activeRole === 'management' && mod.id === 'navigation'
                    ? 'Upload your hospital floor layout, edit wing directions & walk times, and apply the live map for patients.'
                    : null;

                if (!allowed) {
                  return (
                    <div
                      key={mod.id}
                      className="sv-module-card sv-module-card--locked"
                      aria-disabled="true"
                    >
                      <h3 className="sv-module-card__title">{mod.title}</h3>
                      <p className="sv-module-card__desc">
                        {activeRole === 'management'
                          ? 'Restricted: Hospital Management accounts only access Indoor Navigation (Map Studio).'
                          : 'Not included in your active role view.'}
                      </p>
                      <span className="sv-module-card__button">
                        Role Restricted
                      </span>
                    </div>
                  );
                }

                return (
                  <Link key={mod.id} to={mod.path} className="sv-module-card">
                    <div className="sv-module-card__overlay" />
                    <h3 className="sv-module-card__title">
                      {mgmtTitle || docOverride?.title || mod.title}
                    </h3>
                    <p className="sv-module-card__desc">
                      {mgmtDesc || docOverride?.summary || mod.summary}
                    </p>
                    <span className="sv-module-card__button">
                      {activeRole === 'management' ? 'Apply Hospital Map' : docOverride?.cta || mod.cta}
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
