import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import MotionCard from '../components/MotionCard';
import { usePatient } from '../context/PatientContext';
import { FLOOR_MAP_NODES, FLOOR_MAP_PATHS, LOCAL_NAV_FALLBACK } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';
import { NAV_DESTINATIONS_I18N } from '../i18n/translations';

const DEST_IDS = ['room-204', 'cardiology-lab', 'billing', 'pharmacy'];

export default function ModuleNavigation() {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('to') || 'room-204';
  const [destination, setDestination] = useState(
    DEST_IDS.includes(initialDest) ? initialDest : 'room-204'
  );
  const [baseRouteData, setBaseRouteData] = useState(LOCAL_NAV_FALLBACK[destination]);
  const {
    language,
    patient,
    activeRole,
    currentUser,
    hospitalMapConfig,
    applyHospitalMap,
    resetHospitalMap,
    t,
  } = usePatient();
  const { speak } = useVoiceEngine(language);

  const isManagement = activeRole === 'management';
  const langDestinations = NAV_DESTINATIONS_I18N[language] || NAV_DESTINATIONS_I18N['en-IN'];
  const localizedRoute = langDestinations[destination] || langDestinations['room-204'];
  const customRouteOverride = hospitalMapConfig?.customRoutes?.[destination];
  const routeData = customRouteOverride
    ? { ...baseRouteData, ...localizedRoute, ...customRouteOverride }
    : { ...baseRouteData, ...localizedRoute };

  const [draftHospitalName, setDraftHospitalName] = useState(
    hospitalMapConfig.hospitalName || 'Swasthya Multi-Specialty Hospital'
  );
  const [draftLabel, setDraftLabel] = useState(routeData.label);
  const [draftFloor, setDraftFloor] = useState(routeData.floor);
  const [draftWalk, setDraftWalk] = useState(routeData.estimatedWalk);
  const [draftStepsText, setDraftStepsText] = useState((routeData.steps || []).join('\n'));
  const [saveBanner, setSaveBanner] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/nav/route?to=${encodeURIComponent(destination)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (active && d?.route) setBaseRouteData(d.route);
      })
      .catch(() => {
        if (active) setBaseRouteData(LOCAL_NAV_FALLBACK[destination] || LOCAL_NAV_FALLBACK['room-204']);
      });
    return () => {
      active = false;
    };
  }, [destination]);

  useEffect(() => {
    const merged = customRouteOverride
      ? { ...baseRouteData, ...localizedRoute, ...customRouteOverride }
      : { ...baseRouteData, ...localizedRoute };
    setDraftLabel(merged.label || '');
    setDraftFloor(merged.floor || '');
    setDraftWalk(merged.estimatedWalk || '');
    setDraftStepsText((merged.steps || []).join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination, baseRouteData, hospitalMapConfig.appliedAt, language]);

  const handleVoiceMatch = (spokenText) => {
    const lower = spokenText.toLowerCase();
    if (/pharmacy|dawai|medical|medicine|tablet/.test(lower)) setDestination('pharmacy');
    else if (/bill|counter|payment|cash|insurance/.test(lower)) setDestination('billing');
    else if (/cardio|ecg|heart/.test(lower)) setDestination('cardiology-lab');
    else setDestination('room-204');
  };

  const speakDirections = () => {
    const text = `${routeData.label}, ${routeData.floor}. ${routeData.steps.join(' ')}`;
    speak(text, language);
  };

  const handleCustomMapUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      applyHospitalMap({
        hospitalName: draftHospitalName,
        customMapImage: reader.result,
        customMapFileName: file.name,
      });
      setSaveBanner(`Applied "${file.name}"`);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyRouteEdits = (e) => {
    e.preventDefault();
    const cleanedSteps = draftStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    applyHospitalMap({
      hospitalName: draftHospitalName.trim() || 'Swasthya Multi-Specialty Hospital',
      customRoutes: {
        [destination]: {
          label: draftLabel.trim() || routeData.label,
          floor: draftFloor.trim() || routeData.floor,
          estimatedWalk: draftWalk.trim() || routeData.estimatedWalk,
          steps: cleanedSteps.length > 0 ? cleanedSteps : routeData.steps,
        },
      },
    });
    setSaveBanner(`Saved "${draftLabel || routeData.label}"`);
  };

  const activePath = FLOOR_MAP_PATHS[destination] || FLOOR_MAP_PATHS['room-204'];
  const destNode = FLOOR_MAP_NODES[destination] || FLOOR_MAP_NODES['room-204'];

  return (
    <ModuleShell
      activeModuleId="navigation"
      simulatedChips={[
        { label: langDestinations['room-204'].chip, text: 'Guide me to Room 204 General Medicine' },
        { label: langDestinations.pharmacy.chip, text: 'Where is the 24/7 Pharmacy?' },
        { label: langDestinations['cardiology-lab'].chip, text: 'Take me to Cardiology ECG Lab' },
      ]}
      onVoiceTranscript={handleVoiceMatch}
    >
      <div className="sv-workspace-header">
        <div>
          <span className="sv-eyebrow">
            {isManagement ? t('navEyebrowMgmt') : t('navEyebrowPatient')}
          </span>
          <h1 className="sv-page-title">
            {isManagement ? t('navTitleMgmt') : t('navTitlePatient')}
          </h1>
          <p className="sv-page-subtitle">
            {isManagement
              ? `${currentUser?.name || 'Hospital Management'} · ${t('navSubMgmt')}`
              : `${t('navSubPatient')} · ${currentUser?.name || patient.patientName} · ${hospitalMapConfig.hospitalName}`}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {DEST_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`sv-workspace-chip ${destination === id ? 'active' : ''}`}
              onClick={() => setDestination(id)}
            >
              {langDestinations[id]?.chip || id}
            </button>
          ))}
        </div>
      </div>

      {isManagement && (
        <section className="sv-card" style={{ marginBottom: '24px', background: '#faf8f3', borderColor: 'rgba(12,74,62,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <span className="sv-eyebrow">{t('mapDeploymentControls')}</span>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#004540' }}>
                {t('uploadEditHeading')} ({routeData.label})
              </h2>
            </div>
            <button
              type="button"
              className="sv-btn-secondary"
              onClick={() => {
                resetHospitalMap();
                setSaveBanner(t('resetDefaultMap'));
              }}
            >
              {t('resetDefaultMap')}
            </button>
          </div>

          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
            <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid rgba(12,74,62,0.12)' }}>
              <label className="sv-form-label">{t('labelHospitalName')}</label>
              <input
                type="text"
                value={draftHospitalName}
                onChange={(e) => setDraftHospitalName(e.target.value)}
                className="sv-form-input"
                style={{ marginBottom: '12px' }}
              />

              <label className="sv-form-label">{t('uploadFloorBlueprint')}</label>
              <input
                type="file"
                accept="image/*,.svg"
                onChange={handleCustomMapUpload}
                style={{ fontSize: '13px', maxWidth: '100%' }}
              />
              {hospitalMapConfig.customMapFileName && (
                <div style={{ marginTop: '10px', fontSize: '12.5px', fontWeight: 700, color: '#0c4a3e' }}>
                  {hospitalMapConfig.customMapFileName}
                  {hospitalMapConfig.appliedAt ? ` (${hospitalMapConfig.appliedAt})` : ''}
                </div>
              )}
            </div>

            <form
              onSubmit={handleApplyRouteEdits}
              style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid rgba(12,74,62,0.12)', display: 'grid', gap: '10px' }}
            >
              <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr' }}>
                <div>
                  <label className="sv-form-label">{t('wingRoomLabel')}</label>
                  <input type="text" value={draftLabel} onChange={(e) => setDraftLabel(e.target.value)} className="sv-form-input" />
                </div>
                <div>
                  <label className="sv-form-label">{t('floorWalkTime')}</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input type="text" value={draftFloor} onChange={(e) => setDraftFloor(e.target.value)} className="sv-form-input" />
                    <input type="text" value={draftWalk} onChange={(e) => setDraftWalk(e.target.value)} className="sv-form-input" style={{ maxWidth: '95px' }} />
                  </div>
                </div>
              </div>

              <div>
                <label className="sv-form-label">{t('spokenStepsLabel')}</label>
                <textarea
                  rows={3}
                  value={draftStepsText}
                  onChange={(e) => setDraftStepsText(e.target.value)}
                  className="sv-form-input"
                />
              </div>

              <button type="submit" className="sv-btn-primary" style={{ width: 'max-content' }}>
                {t('applyMapChanges')}
              </button>
            </form>
          </div>

          {saveBanner && (
            <div style={{ marginTop: '14px', background: '#d9edd4', color: '#004540', padding: '10px 14px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 700 }}>
              ✓ {saveBanner}
            </div>
          )}
        </section>
      )}

      <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        <MotionCard index={0}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '16px', color: '#004540' }}>
              {hospitalMapConfig.customMapImage
                ? `${t('appliedMapTitle')} (${hospitalMapConfig.hospitalName})`
                : t('floorMapTitle')}
            </strong>
            <span style={{ fontSize: '12.5px', background: '#f5f2ea', padding: '5px 12px', borderRadius: '999px', fontWeight: 700, color: '#004540' }}>
              {routeData.floor} · {routeData.estimatedWalk}
            </span>
          </div>

          {hospitalMapConfig.customMapImage && (
            <div style={{ marginBottom: '14px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(12,74,62,0.16)', background: '#faf8f3' }}>
              <img
                src={hospitalMapConfig.customMapImage}
                alt="Hospital floor map"
                style={{ width: '100%', maxHeight: '260px', objectFit: 'contain', display: 'block' }}
              />
            </div>
          )}

          <svg viewBox="0 0 700 340" style={{ width: '100%', height: 'auto', background: '#faf8f3', borderRadius: '12px', border: '1px solid rgba(12, 74, 62, 0.12)' }}>
            <rect x="28" y="30" width="175" height="145" rx="12" fill="#fdeaea" stroke="#d34c4a" strokeWidth="1.5" />
            <text x="42" y="54" fill="#d34c4a" fontSize="12" fontWeight="700">WING A · PRIORITY</text>

            <rect x="225" y="30" width="175" height="145" rx="12" fill="#eef5ee" stroke="#0c4a3e" strokeOpacity="0.25" />
            <text x="240" y="54" fill="#0c4a3e" fontSize="12" fontWeight="700">1ST FLOOR · LABS</text>

            <rect x="425" y="30" width="248" height="180" rx="12" fill="#e6f2e4" stroke="#0c4a3e" strokeOpacity="0.3" />
            <text x="442" y="54" fill="#0c4a3e" fontSize="12" fontWeight="700">2ND FLOOR · WING B OPDs</text>

            <rect x="28" y="218" width="645" height="96" rx="12" fill="#f2efe9" stroke="#0c4a3e" strokeOpacity="0.2" />
            <text x="42" y="242" fill="#0c4a3e" fontSize="12" fontWeight="700">GROUND FLOOR ATRIUM</text>

            <path
              d={activePath}
              fill="none"
              stroke="#ffa737"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="sv-dash-anim"
            />

            {Object.values(FLOOR_MAP_NODES)
              .filter((node) => node.id !== 'emergency')
              .map((node) => {
                const isSelected = node.id === destination;
                const isStart = node.id === 'reception';
                return (
                  <g key={node.id} style={{ cursor: 'pointer' }} onClick={() => DEST_IDS.includes(node.id) && setDestination(node.id)}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected || isStart ? 13 : 9}
                      fill={isStart ? '#004540' : isSelected ? '#ffa737' : '#fff'}
                      stroke="#004540"
                      strokeWidth="3"
                    />
                    <text
                      x={node.x}
                      y={node.y + 26}
                      textAnchor="middle"
                      fill="#004540"
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {langDestinations[node.id]?.chip || node.label}
                    </text>
                  </g>
                );
              })}
          </svg>
        </MotionCard>

        <MotionCard index={1} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <span className="sv-eyebrow">{t('turnByTurnRoute')}</span>
            <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#004540' }}>{routeData.label}</h2>
            <p style={{ fontSize: '14px', color: '#4c7068', marginTop: '2px' }}>
              {t('fromReception')} → {routeData.floor} ({routeData.estimatedWalk})
            </p>
          </div>

          <ol style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {routeData.steps.map((step, idx) => (
              <li
                key={idx}
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                  background: '#faf8f3',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  borderLeft: '4px solid #0c4a3e',
                }}
              >
                <span
                  style={{
                    background: '#0c4a3e',
                    color: '#fff',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>
                <span style={{ fontSize: '14.5px', lineHeight: 1.4 }}>{step}</span>
              </li>
            ))}
          </ol>

          <button type="button" className="sv-btn-primary" onClick={speakDirections} style={{ marginTop: 'auto', width: 'max-content' }}>
            🔊 {t('speakDirectionsBtn')}
          </button>
        </MotionCard>
      </div>
    </ModuleShell>
  );
}
