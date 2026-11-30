import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import { usePatient } from '../context/PatientContext';
import { FLOOR_MAP_NODES, FLOOR_MAP_PATHS, LOCAL_NAV_FALLBACK } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

const DESTINATIONS = [
  { id: 'room-204', label: 'Room 204 (Gen. Medicine)' },
  { id: 'cardiology-lab', label: 'Cardiology Lab' },
  { id: 'billing', label: 'OP Billing' },
  { id: 'pharmacy', label: '24/7 Pharmacy' },
  { id: 'emergency', label: 'Wing A Emergency' },
];

export default function ModuleNavigation() {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('to') || 'room-204';
  const [destination, setDestination] = useState(
    LOCAL_NAV_FALLBACK[initialDest] ? initialDest : 'room-204'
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
  } = usePatient();
  const { speak } = useVoiceEngine(language);

  const isManagement = activeRole === 'management';
  const customRouteOverride = hospitalMapConfig?.customRoutes?.[destination];
  const routeData = customRouteOverride ? { ...baseRouteData, ...customRouteOverride } : baseRouteData;

  // Management editor local draft state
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
    const merged = customRouteOverride ? { ...baseRouteData, ...customRouteOverride } : baseRouteData;
    setDraftLabel(merged.label || '');
    setDraftFloor(merged.floor || '');
    setDraftWalk(merged.estimatedWalk || '');
    setDraftStepsText((merged.steps || []).join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination, baseRouteData, hospitalMapConfig.appliedAt]);

  const handleVoiceMatch = (spokenText) => {
    const lower = spokenText.toLowerCase();
    if (/pharmacy|dawai|medical|medicine|tablet/.test(lower)) setDestination('pharmacy');
    else if (/bill|counter|payment|cash|insurance/.test(lower)) setDestination('billing');
    else if (/cardio|ecg|heart/.test(lower)) setDestination('cardiology-lab');
    else if (/emergency|casualty|wing a|urgent/.test(lower)) setDestination('emergency');
    else setDestination('room-204');
  };

  const speakDirections = () => {
    const text = `Directions to ${routeData.label}, ${routeData.floor}. ${routeData.steps.join(' ')}`;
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
      setSaveBanner(`Applied floor map "${file.name}" for patients across all kiosks.`);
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
    setSaveBanner(`Saved & applied "${draftLabel || routeData.label}" directions to Hospital Map.`);
  };

  const activePath = FLOOR_MAP_PATHS[destination] || FLOOR_MAP_PATHS['room-204'];
  const destNode = FLOOR_MAP_NODES[destination] || FLOOR_MAP_NODES['room-204'];

  return (
    <ModuleShell
      activeModuleId="navigation"
      simulatedChips={[
        { label: 'Where is Room 204?', text: 'Guide me to Room 204 General Medicine' },
        { label: 'Go to Pharmacy', text: 'Where is the 24/7 Pharmacy?' },
        { label: 'Cardiology Lab', text: 'Take me to Cardiology ECG Lab' },
      ]}
      onVoiceTranscript={handleVoiceMatch}
    >
      <div className="sv-workspace-header">
        <div>
          <span className="sv-eyebrow">
            {isManagement
              ? 'Hospital Management Map Studio'
              : 'Spoken Hospital Wayfinding'}
          </span>
          <h1 className="sv-page-title">
            {isManagement ? 'Apply & Configure Hospital Floor Map' : 'Voice-Guided Indoor Navigation'}
          </h1>
          <p className="sv-page-subtitle">
            {isManagement
              ? `Signed in as ${currentUser?.name || 'Hospital Management'} · Upload your campus floor plan & update wing directions.`
              : `Turn-by-turn floor map & voice route for ${currentUser?.name || patient.patientName} · ${hospitalMapConfig.hospitalName}`}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {DESTINATIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`sv-workspace-chip ${destination === d.id ? 'active' : ''}`}
              style={
                d.id === 'emergency' && destination === d.id
                  ? { background: '#d34c4a', borderColor: '#d34c4a', color: '#fff' }
                  : undefined
              }
              onClick={() => setDestination(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hospital Management exclusive studio panel */}
      {isManagement && (
        <section className="sv-card" style={{ marginBottom: '24px', background: '#faf8f3', borderColor: 'rgba(12,74,62,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <span className="sv-eyebrow">Map Deployment Controls</span>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#004540' }}>
                Upload Your Hospital Floor Map &amp; Edit Route ({routeData.label})
              </h2>
            </div>
            <button
              type="button"
              className="sv-btn-secondary"
              onClick={() => {
                resetHospitalMap();
                setSaveBanner('Restored default SwasthyaVaani multi-wing hospital map.');
              }}
            >
              Reset Default Map
            </button>
          </div>

          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
            <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid rgba(12,74,62,0.12)' }}>
              <label className="sv-form-label">Hospital / Campus Name</label>
              <input
                type="text"
                value={draftHospitalName}
                onChange={(e) => setDraftHospitalName(e.target.value)}
                className="sv-form-input"
                style={{ marginBottom: '12px' }}
              />

              <label className="sv-form-label">Upload Floor Map Image / SVG Blueprint</label>
              <input
                type="file"
                accept="image/*,.svg"
                onChange={handleCustomMapUpload}
                style={{ fontSize: '13px', maxWidth: '100%' }}
              />
              {hospitalMapConfig.customMapFileName && (
                <div style={{ marginTop: '10px', fontSize: '12.5px', fontWeight: 700, color: '#0c4a3e' }}>
                  Active Uploaded Map: {hospitalMapConfig.customMapFileName}
                  {hospitalMapConfig.appliedAt ? ` (Applied at ${hospitalMapConfig.appliedAt})` : ''}
                </div>
              )}
            </div>

            <form
              onSubmit={handleApplyRouteEdits}
              style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid rgba(12,74,62,0.12)', display: 'grid', gap: '10px' }}
            >
              <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr' }}>
                <div>
                  <label className="sv-form-label">Wing / Room Label</label>
                  <input type="text" value={draftLabel} onChange={(e) => setDraftLabel(e.target.value)} className="sv-form-input" />
                </div>
                <div>
                  <label className="sv-form-label">Floor &amp; Walk Time</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input type="text" value={draftFloor} onChange={(e) => setDraftFloor(e.target.value)} className="sv-form-input" />
                    <input type="text" value={draftWalk} onChange={(e) => setDraftWalk(e.target.value)} className="sv-form-input" style={{ maxWidth: '95px' }} />
                  </div>
                </div>
              </div>

              <div>
                <label className="sv-form-label">Spoken Turn-by-Turn Steps (1 line per step)</label>
                <textarea
                  rows={3}
                  value={draftStepsText}
                  onChange={(e) => setDraftStepsText(e.target.value)}
                  className="sv-form-input"
                />
              </div>

              <button type="submit" className="sv-btn-primary" style={{ width: 'max-content' }}>
                Apply Map Changes Live →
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
        {/* Custom Applied Map OR Default Multi-Wing SVG Floor Map */}
        <section className="sv-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '16px', color: '#004540' }}>
              {hospitalMapConfig.customMapImage
                ? `Applied Hospital Map (${hospitalMapConfig.hospitalName})`
                : 'Multi-Wing Hospital Floor Map'}
            </strong>
            <span style={{ fontSize: '12.5px', background: '#f5f2ea', padding: '5px 12px', borderRadius: '999px', fontWeight: 700, color: '#004540' }}>
              {routeData.floor} · {routeData.estimatedWalk}
            </span>
          </div>

          {hospitalMapConfig.customMapImage && (
            <div style={{ marginBottom: '14px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(12,74,62,0.16)', background: '#faf8f3' }}>
              <img
                src={hospitalMapConfig.customMapImage}
                alt="Hospital uploaded floor map"
                style={{ width: '100%', maxHeight: '260px', objectFit: 'contain', display: 'block' }}
              />
            </div>
          )}

          <svg viewBox="0 0 700 340" style={{ width: '100%', height: 'auto', background: '#faf8f3', borderRadius: '12px', border: '1px solid rgba(12, 74, 62, 0.12)' }}>
            <rect x="28" y="30" width="175" height="145" rx="12" fill="#fdeaea" stroke="#d34c4a" strokeWidth="1.5" />
            <text x="42" y="54" fill="#d34c4a" fontSize="12" fontWeight="700">WING A · EMERGENCY</text>

            <rect x="225" y="30" width="175" height="145" rx="12" fill="#eef5ee" stroke="#0c4a3e" strokeOpacity="0.25" />
            <text x="240" y="54" fill="#0c4a3e" fontSize="12" fontWeight="700">1ST FLOOR · LABS</text>

            <rect x="425" y="30" width="248" height="180" rx="12" fill="#e6f2e4" stroke="#0c4a3e" strokeOpacity="0.3" />
            <text x="442" y="54" fill="#0c4a3e" fontSize="12" fontWeight="700">2ND FLOOR · WING B OPDs</text>

            <rect x="28" y="218" width="645" height="96" rx="12" fill="#f2efe9" stroke="#0c4a3e" strokeOpacity="0.2" />
            <text x="42" y="242" fill="#0c4a3e" fontSize="12" fontWeight="700">GROUND FLOOR ATRIUM</text>

            <path
              d={activePath}
              fill="none"
              stroke={destination === 'emergency' ? '#d34c4a' : '#ffa737'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="sv-dash-anim"
            />

            {Object.values(FLOOR_MAP_NODES).map((node) => {
              const isSelected = node.id === destination;
              const isStart = node.id === 'reception';
              return (
                <g key={node.id} style={{ cursor: 'pointer' }} onClick={() => FLOOR_MAP_PATHS[node.id] && setDestination(node.id)}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected || isStart ? 13 : 9}
                    fill={isStart ? '#004540' : isSelected ? (destination === 'emergency' ? '#d34c4a' : '#ffa737') : '#fff'}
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
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        {/* Turn-by-Turn Spoken Directions */}
        <section className="sv-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <span className="sv-eyebrow">Turn-by-Turn Route</span>
            <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#004540' }}>{routeData.label}</h2>
            <p style={{ fontSize: '14px', color: '#4c7068', marginTop: '2px' }}>
              From Reception Atrium → {routeData.floor} ({routeData.estimatedWalk})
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
                  borderLeft: `4px solid ${destNode.id === 'emergency' ? '#d34c4a' : '#0c4a3e'}`,
                }}
              >
                <span
                  style={{
                    background: destNode.id === 'emergency' ? '#d34c4a' : '#0c4a3e',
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
            🔊 Speak Directions Aloud
          </button>
        </section>
      </div>
    </ModuleShell>
  );
}
