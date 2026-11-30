import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_META, usePatient } from '../context/PatientContext';

export default function AnnouncementStrip() {
  const { activeRole, currentUser, openAuthModal, t } = usePatient();
  const targetPath = ROLE_META[activeRole]?.defaultRoute || '/dashboard/patient';

  const btnText =
    activeRole === 'management'
      ? t('stripBtnManagement')
      : activeRole === 'doctor'
        ? t('stripBtnDoctor')
        : t('stripBtnPatient');

  return (
    <div className="sv-announcement-strip">
      <div className="sv-announcement-strip__inner">
        <span className="sv-announcement-strip__badge">{t('stripBadge')}</span>
        <span>{t('stripText')}</span>
        {currentUser ? (
          <Link to={targetPath} className="sv-announcement-strip__btn">
            {btnText}
          </Link>
        ) : (
          <button
            type="button"
            className="sv-announcement-strip__btn"
            style={{ border: 0 }}
            onClick={() => openAuthModal('signup', t('authSubSignup'))}
          >
            {t('stripBtnDefault')}
          </button>
        )}
      </div>
    </div>
  );
}
