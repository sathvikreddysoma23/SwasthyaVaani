import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

const INTAKE_CHIPS = [
  {
    label: 'Hinglish: 3-Day Fever & Cough',
    text: 'Mujhe 3 din se bukhar aur khansi hai, shaam ko thakan lagti hai. Sugar ki dawai Metformin leta hoon.',
    history: 'Type 2 Diabetes (Metformin 500mg), Mild Hypertension; no known drug allergies',
  },
  {
    label: 'Tenglish: Stomach Pain',
    text: 'Naku 2 rojulu ga kadupu noppi mariyu acidity ga undi after lunch.',
    history: 'Occasional gastritis; no prior surgeries; no known drug allergies',
  },
  {
    label: 'Kanglish: Knee Pain',
    text: 'Nanage 5 dinagalu inda knee joint pain tumba ide, stairs hatthakke kashta aagutte.',
    history: 'Mild osteoarthritis; on calcium supplements; no drug allergies',
  },
];

function buildFallbackBrief(transcript, patient, history) {
  const durMatch = transcript.match(/(\d+\s*(?:days?|din|rojulu|naal|dinagalu|weeks?|months?))/i);
  const duration = durMatch
    ? durMatch[1].replace(/dinagalu|rojulu|naal|din/i, 'days')
    : patient.duration || '3 days';

  let chiefComplaint = transcript.trim() || patient.complaint;
  if (/bukhar|fever|jwaram|kaichal|jvara/i.test(transcript) && /khansi|cough|daggu|irumal|kemmu/i.test(transcript)) {
    chiefComplaint = 'Persistent mild fever with dry cough and evening fatigue';
  } else if (/pet\s*dard|stomach|kadupu|vayiru|hotte|acidity/i.test(transcript)) {
    chiefComplaint = 'Abdominal discomfort and post-meal acidity';
  } else if (/ghutne|knee|joint|back|kamar/i.test(transcript)) {
    chiefComplaint = 'Localized knee joint pain affecting stair mobility';
  }

  return {
    token: patient.token,
    patientName: patient.patientName,
    age: patient.age,
    department: patient.department,
    doctor: patient.doctor,
    chiefComplaint,
    duration,
    medicalHistory: history.trim() || patient.history,
    rawTranscript: transcript,
    generatedAt: new Date().toISOString(),
  };
}

export default function ModuleBrief() {
  const { language, patient, updatePatient, activeRole } = usePatient();
  const isDoctor = activeRole === 'doctor';
  const { speak } = useVoiceEngine(language);
  const langMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const [intakeText, setIntakeText] = useState(
    'Mujhe 3 din se bukhar aur khansi hai, shaam ko thakan lagti hai.'
  );
  const [historyText, setHistoryText] = useState(patient.history);
  const [loading, setLoading] = useState(false);
  const [brief, setBrief] = useState({
    token: patient.token,
    patientName: patient.patientName,
    age: patient.age,
    department: patient.department,
    doctor: patient.doctor,
    chiefComplaint: patient.complaint,
    duration: patient.duration,
    medicalHistory: patient.history,
    rawTranscript: 'Mujhe 3 din se bukhar aur khansi hai, shaam ko thakan lagti hai.',
    generatedAt: new Date().toISOString(),
  });

  const handleGenerateBrief = async (spokenText = intakeText, customHistory = historyText) => {
    setIntakeText(spokenText);
    if (customHistory !== historyText) {
      setHistoryText(customHistory);
    }
    setLoading(true);
    try {
      const res = await fetch('/api/brief/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: spokenText,
          token: patient.token,
          history: customHistory,
        }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      setBrief(data.brief);
      updatePatient({
        complaint: data.brief.chiefComplaint,
        duration: data.brief.duration,
        history: data.brief.medicalHistory,
      });
      speak(
        `Doctor brief synced for token ${data.brief.token}. Chief complaint: ${data.brief.chiefComplaint}. Duration: ${data.brief.duration}.`,
        'en-IN'
      );
    } catch {
      const fallback = buildFallbackBrief(spokenText, patient, customHistory);
      setBrief(fallback);
      updatePatient({
        complaint: fallback.chiefComplaint,
        duration: fallback.duration,
        history: fallback.medicalHistory,
      });
      speak(
        `Doctor brief synced for token ${fallback.token}. Chief complaint: ${fallback.chiefComplaint}.`,
        'en-IN'
      );
    } finally {
      setLoading(false);
    }
  };

  const speakPatientConfirmation = () => {
    const msgs = {
      'en-IN': `Your 3-point symptom summary is ready for ${patient.doctor}: ${brief.chiefComplaint} for ${brief.duration}.`,
      'hi-IN': `${patient.doctor} के लिए आपका 3-बिंदु सारांश तैयार है: ${brief.chiefComplaint}, अवधि ${brief.duration}।`,
      'te-IN': `${patient.doctor} కోసం మీ 3-పాయింట్ల సారాంశం సిద్ధంగా ఉంది: ${brief.chiefComplaint}.`,
      'ta-IN': `${patient.doctor} அவர்களுக்கான உங்கள் 3-புள்ளி சுருக்கம் தயாராக உள்ளது: ${brief.chiefComplaint}.`,
      'kn-IN': `${patient.doctor} ಅವರಿಗಾಗಿ ನಿಮ್ಮ 3-ಅಂಶಗಳ ಸಾರಾಂಶ ಸಿದ್ಧವಾಗಿದೆ: ${brief.chiefComplaint}.`,
    };
    speak(msgs[language] || msgs['en-IN'], language);
  };

  return (
    <ModuleShell
      activeModuleId="brief"
      simulatedChips={INTAKE_CHIPS.map((c) => ({ label: c.label, text: c.text }))}
      onVoiceTranscript={(text) => handleGenerateBrief(text, historyText)}
    >
      <div className="sv-workspace-header">
        <div>
          <span className="sv-eyebrow">
            {isDoctor ? `Doctor Inbox (${patient.token})` : `Synced to ${patient.token}`}
          </span>
          <h1 className="sv-page-title">
            {isDoctor ? 'Clinician Pre-Visit Briefs' : 'Pre-Visit Symptom Intake & Doctor Brief'}
          </h1>
          <p className="sv-page-subtitle">
            {isDoctor
              ? `Ready for ${patient.doctor} — structured 3-bullet summary translated from ${patient.patientName}'s regional voice intake.`
              : 'Captures regional speech while waiting and converts it into a clean 3-bullet clinical note.'}
          </p>
        </div>
        <Link to="/module/translator" className="sv-btn-primary">
          {isDoctor ? 'Start Consultation Translator →' : 'Open Two-Way Translator →'}
        </Link>
      </div>

      <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        <section className="sv-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#004540' }}>
              Patient Voice Intake ({langMeta.name})
            </h2>
            <span style={{ fontSize: '12px', fontWeight: 700, background: '#f5f2ea', padding: '4px 10px', borderRadius: '999px', color: '#004540' }}>
              Regional / Code-Switched
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {INTAKE_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="sv-workspace-chip"
                onClick={() => handleGenerateBrief(chip.text, chip.history)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#4c7068', marginBottom: '6px' }}>
              CAPTURED PATIENT SPEECH
            </label>
            <textarea
              rows={3}
              value={intakeText}
              onChange={(e) => setIntakeText(e.target.value)}
              style={{
                width: '100%',
                padding: '11px 13px',
                borderRadius: '10px',
                border: '1.5px solid rgba(12, 74, 62, 0.16)',
                fontSize: '14.5px',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#4c7068', marginBottom: '6px' }}>
              EXISTING CONDITIONS / ONGOING MEDICINES
            </label>
            <input
              type="text"
              value={historyText}
              onChange={(e) => setHistoryText(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 13px',
                borderRadius: '10px',
                border: '1.5px solid rgba(12, 74, 62, 0.16)',
                fontSize: '14px',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: 'auto' }}>
            <button
              type="button"
              className="sv-btn-primary"
              disabled={loading}
              onClick={() => handleGenerateBrief(intakeText, historyText)}
            >
              {loading ? 'Generating Brief...' : 'Generate Doctor Brief →'}
            </button>
            <button type="button" className="sv-btn-secondary" onClick={speakPatientConfirmation}>
              🔊 Confirm in {langMeta.short}
            </button>
          </div>
        </section>

        <section className="sv-card" style={{ background: '#faf8f3', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <span className="sv-eyebrow">Clinical Summary (English)</span>
              <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#004540' }}>
                Token {brief.token} · {brief.patientName} ({brief.age} yrs)
              </h2>
            </div>
            <span style={{ background: '#d9edd4', color: '#004540', fontWeight: 700, padding: '5px 12px', borderRadius: '999px', fontSize: '12px' }}>
              Synced for {brief.doctor}
            </span>
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            <div style={{ background: '#fff', padding: '14px 16px', borderRadius: '12px', borderLeft: '4px solid #0c4a3e' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#d98617', letterSpacing: '0.06em' }}>
                1. CHIEF COMPLAINT
              </div>
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#004540', marginTop: '3px' }}>
                {brief.chiefComplaint}
              </p>
            </div>

            <div style={{ background: '#fff', padding: '14px 16px', borderRadius: '12px', borderLeft: '4px solid #ffa737' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0c4a3e', letterSpacing: '0.06em' }}>
                2. DURATION
              </div>
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#004540', marginTop: '3px' }}>
                {brief.duration}
              </p>
            </div>

            <div style={{ background: '#fff', padding: '14px 16px', borderRadius: '12px', borderLeft: '4px solid #0c4a3e' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#d98617', letterSpacing: '0.06em' }}>
                3. MEDICAL HISTORY
              </div>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#004540', marginTop: '3px', lineHeight: 1.45 }}>
                {brief.medicalHistory}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginTop: 'auto' }}>
            <button
              type="button"
              className="sv-btn-secondary"
              onClick={() =>
                speak(
                  `Brief for ${brief.doctor}. Patient ${brief.patientName}, token ${brief.token}. Chief complaint: ${brief.chiefComplaint}. Duration: ${brief.duration}. History: ${brief.medicalHistory}.`,
                  'en-IN'
                )
              }
            >
              🔊 Read Brief Aloud (English)
            </button>
            <span style={{ fontSize: '12px', color: '#4c7068' }}>
              {brief.department} · Auto-attached to OP desk
            </span>
          </div>
        </section>
      </div>
    </ModuleShell>
  );
}
