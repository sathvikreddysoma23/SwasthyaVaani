import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';
import { ArrowCircleRightIcon } from './Icons';
import { VoiceSpotlightVisual } from './SwasthyaArtwork';

export default function VoiceSpotlight() {
  const [copied, setCopied] = useState(false);
  const { currentUser, activeRole, openAuthModal } = usePatient();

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
            <h2 className="financial-guidance__title">Zero-Friction Hospital Voice Companion</h2>

            <div className="financial-guidance__content">
              <p>Sign up once as a Patient, Doctor, or Hospital Management team to unlock your tailored workspace.</p>
              <ul>
                <li><strong>Voice-Guided Navigation:</strong> Hear turn-by-turn floor directions straight to Room 204, Cardiology Lab, Billing, or Pharmacy.</li>
                <li><strong>Pre-Visit Doctor Briefs:</strong> Turn regional voice symptoms into a crisp 3-bullet English summary before consultation.</li>
                <li><strong>Live Translation &amp; Native Rx Audio:</strong> Communicate clearly in the cabin and understand every Morning/Afternoon/Night dose.</li>
              </ul>
            </div>

            <div className="sv-access-code-box">
              <div>
                <div style={{ fontSize: '11px', color: '#c9e4bf', fontWeight: 700, letterSpacing: '0.08em' }}>
                  HOSPITAL ACCESS CODE
                </div>
                <code>SWASTHYA24</code>
              </div>
              <button type="button" className="sv-copy-btn" onClick={handleCopyCode}>
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
            </div>

            <div className="financial-guidance__links">
              {currentUser ? (
                <Link
                  className="outlined-button outlined-button--white"
                  to={ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient'}
                >
                  <span>Open Your Dashboard</span>
                  <ArrowCircleRightIcon circleFill="#fff" arrowFill="#004540" />
                </Link>
              ) : (
                <button
                  type="button"
                  className="outlined-button outlined-button--white"
                  onClick={() => openAuthModal('signup', 'Create an account or log in to open SwasthyaVaani features.')}
                >
                  <span>Sign up to Open Companion</span>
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
