import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';

const ROLE_OPTIONS = [
  { id: 'patient', title: 'Patient' },
  { id: 'doctor', title: 'Doctor' },
  { id: 'management', title: 'Hospital Management' },
];

export default function AuthModal() {
  const { authModal, closeAuthModal, signUpUser, loginUser } = usePatient();
  const navigate = useNavigate();

  const [mode, setMode] = useState(authModal.mode || 'login');
  const [role, setRole] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [hospitalName, setHospitalName] = useState('Swasthya Multi-Specialty Hospital');
  const [age, setAge] = useState('54');
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(authModal.mode || 'login');
    setError('');
  }, [authModal.open, authModal.mode]);

  if (!authModal.open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result =
      mode === 'signup'
        ? signUpUser({ role, name, email, password, department, hospitalName, age })
        : loginUser({ email, password, role });

    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.redirectTo) {
      navigate(result.redirectTo);
    }
  };

  return (
    <div
      className="sv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sv-auth-modal-title"
      onClick={closeAuthModal}
    >
      <div className="sv-modal-card sv-auth-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="sv-auth-close"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
        >
          ✕
        </button>

        {/* Tabs */}
        <div className="sv-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`sv-auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`sv-auth-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Sign up (3 Roles)
          </button>
        </div>

        <h2 id="sv-auth-modal-title" style={{ fontSize: '26px', fontWeight: 700, color: '#004540', marginBottom: '6px' }}>
          {mode === 'signup' ? 'Create Your SwasthyaVaani Account' : 'Log in to SwasthyaVaani'}
        </h2>
        <p style={{ fontSize: '14.5px', color: '#4c7068', marginBottom: '14px' }}>
          {mode === 'signup'
            ? 'Choose your account type below.'
            : 'Sign in with your registered email, password, and account type.'}
        </p>

        {authModal.notice && (
          <div
            style={{
              background: '#fff3cd',
              border: '1px solid #f2a93b',
              borderRadius: '10px',
              color: '#5c3c00',
              fontSize: '13.5px',
              fontWeight: 700,
              marginBottom: '16px',
              padding: '10px 14px',
            }}
          >
            {authModal.notice}
          </div>
        )}

        {/* Role Selection Cards */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#d98617', letterSpacing: '0.06em', marginBottom: '8px' }}>
            SELECT ACCOUNT TYPE
          </div>
          <div className="sv-role-grid">
            {ROLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`sv-role-option ${role === opt.id ? 'active' : ''}`}
                style={{ textAlign: 'center' }}
                onClick={() => setRole(opt.id)}
              >
                <span style={{ fontWeight: 700, fontSize: '15px' }}>{opt.title}</span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
          {mode === 'signup' && (
            <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
              <div>
                <label className="sv-form-label">
                  {role === 'doctor' ? 'Doctor Full Name' : role === 'management' ? 'Admin Name' : 'Patient Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'doctor' ? 'Dr. Ananya Rao' : role === 'management' ? 'Vikram Deshmukh' : 'Ramesh Kumar'}
                  className="sv-form-input"
                />
              </div>

              {role === 'patient' && (
                <div>
                  <label className="sv-form-label">Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="sv-form-input"
                  />
                </div>
              )}

              {role === 'doctor' && (
                <div>
                  <label className="sv-form-label">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="sv-form-input"
                  >
                    <option value="General Medicine">General Medicine</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Orthopaedics">Orthopaedics</option>
                    <option value="Paediatrics">Paediatrics</option>
                  </select>
                </div>
              )}

              {role === 'management' && (
                <div>
                  <label className="sv-form-label">Hospital / Facility Name</label>
                  <input
                    type="text"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    placeholder="City Care Multi-Specialty"
                    className="sv-form-input"
                  />
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
            <div>
              <label className="sv-form-label">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hospital.in"
                className="sv-form-input"
              />
            </div>

            <div>
              <label className="sv-form-label">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="sv-form-input"
              />
            </div>
          </div>

          {error && (
            <div style={{ background: '#fdeaea', color: '#b71c1c', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 700 }}>
              {error}
            </div>
          )}

          <button type="submit" className="sv-btn-primary" style={{ justifyContent: 'center', padding: '12px 18px', fontSize: '15px' }}>
            {mode === 'signup'
              ? `Sign up as ${ROLE_OPTIONS.find((r) => r.id === role)?.title}`
              : `Log in as ${ROLE_OPTIONS.find((r) => r.id === role)?.title}`}
          </button>
        </form>
      </div>
    </div>
  );
}
