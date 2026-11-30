import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';

export default function AnnouncementStrip() {
  const { activeRole, currentUser, openAuthModal } = usePatient();
  const targetPath = ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient';

  return (
    <div className="sv-announcement-strip">
      <div className="sv-announcement-strip__inner">
        <span className="sv-announcement-strip__badge">Zero-Friction Voice</span>
        <span>Speak freely in Hindi, Telugu, Tamil, Kannada, Hinglish &amp; English — no forms to read.</span>
        {currentUser ? (
          <Link to={targetPath} className="sv-announcement-strip__btn">
            {activeRole === 'management'
              ? 'Open Map Studio →'
              : activeRole === 'doctor'
                ? 'Open Doctor Dashboard →'
                : 'Open Patient Dashboard →'}
          </Link>
        ) : (
          <button
            type="button"
            className="sv-announcement-strip__btn"
            style={{ border: 0 }}
            onClick={() => openAuthModal('signup', 'Please sign up or log in first to try the live voice features.')}
          >
            Sign up &amp; Try Voice Companion →
          </button>
        )}
      </div>
    </div>
  );
}
