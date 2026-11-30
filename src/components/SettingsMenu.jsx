import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES } from '../data/swasthyaData';

export default function SettingsMenu() {
  const {
    currentUser,
    activeRole,
    language,
    setLanguage,
    updateUserProfile,
    logoutUser,
    t,
  } = usePatient();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.name || '');
  const [extraInput, setExtraInput] = useState(
    currentUser?.role === 'doctor'
      ? currentUser?.department || 'General Medicine'
      : currentUser?.hospitalName || ''
  );
  const [savedFeedback, setSavedFeedback] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setNameInput(currentUser?.name || '');
    setExtraInput(
      currentUser?.role === 'doctor'
        ? currentUser?.department || 'General Medicine'
        : currentUser?.hospitalName || 'Swasthya Multi-Specialty Hospital'
    );
  }, [currentUser, open]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (!currentUser) return null;

  const roleLabel =
    activeRole === 'management'
      ? t('roleManagement')
      : activeRole === 'doctor'
        ? t('roleDoctor')
        : t('rolePatient');

  const handleSave = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    if (activeRole === 'doctor') {
      updateUserProfile({ name: nameInput, department: extraInput });
    } else if (activeRole === 'management') {
      updateUserProfile({ name: nameInput, hospitalName: extraInput });
    } else {
      updateUserProfile({ name: nameInput });
    }
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleLogout = () => {
    setOpen(false);
    logoutUser();
    navigate('/');
  };

  return (
    <div className="sv-settings-wrap" ref={wrapperRef}>
      <button
        type="button"
        className={`sv-settings-trigger ${open ? 'active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span aria-hidden="true">⚙</span>
        <span>{t('settingsTitle')}</span>
      </button>

      {open && (
        <div className="sv-settings-dropdown" role="dialog" aria-label={t('settingsTitle')}>
          <div className="sv-settings-header">
            <span className="sv-settings-role">{roleLabel}</span>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#004540', marginTop: '2px' }}>
              {currentUser.name}
            </div>
            <div style={{ fontSize: '12px', color: '#4c7068' }}>{currentUser.email}</div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'grid', gap: '10px', marginBottom: '14px' }}>
            <div>
              <label className="sv-form-label">{t('changeName')}</label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="sv-form-input"
                placeholder={t('changeName')}
              />
            </div>

            {activeRole === 'doctor' && (
              <div>
                <label className="sv-form-label">{t('labelDepartment')}</label>
                <select
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  className="sv-form-input"
                >
                  <option value="General Medicine">General Medicine</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Orthopaedics">Orthopaedics</option>
                  <option value="Paediatrics">Paediatrics</option>
                </select>
              </div>
            )}

            {activeRole === 'management' && (
              <div>
                <label className="sv-form-label">{t('labelHospitalName')}</label>
                <input
                  type="text"
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  className="sv-form-input"
                />
              </div>
            )}

            <button type="submit" className="sv-btn-primary" style={{ justifyContent: 'center', padding: '9px 14px', fontSize: '13.5px' }}>
              {savedFeedback ? `✓ ${t('savedChanges')}` : t('saveProfile')}
            </button>
          </form>

          <div style={{ marginBottom: '14px' }}>
            <div className="sv-form-label">{t('preferredLanguage')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`sv-lang-btn ${language === l.code ? 'active' : ''}`}
                  style={{ width: '100%', textAlign: 'center' }}
                  onClick={() => setLanguage(l.code)}
                  title={l.name}
                >
                  {l.short}
                </button>
              ))}
            </div>
          </div>

          <div style={{ paddingTop: '12px', borderTop: '1px solid rgba(12, 74, 62, 0.14)' }}>
            <button type="button" className="sv-settings-logout" onClick={handleLogout}>
              {t('logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
