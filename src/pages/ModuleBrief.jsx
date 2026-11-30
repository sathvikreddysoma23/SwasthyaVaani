import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import MotionCard from '../components/MotionCard';
import VoiceOrb3D from '../components/VoiceOrb3D';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

function buildFallbackBrief(transcript, patient) {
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
    medicalHistory: patient.history,
    rawTranscript: transcript,
    generatedAt: new Date().toISOString(),
  };
}

export default function ModuleBrief() {
  const { language, patient, updatePatient, activeRole, currentUser, t } = usePatient();
  const isDoctor = activeRole === 'doctor';
  const navigate = useNavigate();
  const voice = useVoiceEngine(language);

  const [intakeText, setIntakeText] = useState(
    'Mujhe 3 din se bukhar aur khansi hai, shaam ko thakan lagti hai.'
  );
  const [readLang, setReadLang] = useState(language || 'en-IN');
  const [explanationText, setExplanationText] = useState(patient.complaint);
  const [loading, setLoading] = useState(false);
  const [translatingOutput, setTranslatingOutput] = useState(false);
  const [confirmedMsg, setConfirmedMsg] = useState('');

  const displayName = currentUser && !isDoctor ? currentUser.name : patient.patientName;
  const displayAge = currentUser && !isDoctor && currentUser.age ? currentUser.age : patient.age;

  useEffect(() => {
    setReadLang(language || 'en-IN');
  }, [language]);

  const translateExplanation = async (englishText, targetCode) => {
    if (!englishText) return '';
    if (targetCode === 'en-IN') {
      setExplanationText(englishText);
      return englishText;
    }
    setTranslatingOutput(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: englishText,
          direction: 'doctor-to-patient',
          targetLanguage: targetCode,
        }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      const translated = data.translatedText || englishText;
      setExplanationText(translated);
      return translated;
    } catch {
      setExplanationText(englishText);
      return englishText;
    } finally {
      setTranslatingOutput(false);
    }
  };

  const handleGenerateBrief = async (spokenText = intakeText) => {
    setIntakeText(spokenText);
    setConfirmedMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/brief/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: spokenText,
          token: patient.token,
          history: patient.history,
        }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      const summary = data.brief?.chiefComplaint || spokenText;
      updatePatient({
        complaint: summary,
        duration: data.brief?.duration || patient.duration,
      });
      await translateExplanation(summary, readLang);
    } catch {
      const fallback = buildFallbackBrief(spokenText, patient);
      updatePatient({
        complaint: fallback.chiefComplaint,
        duration: fallback.duration,
      });
      await translateExplanation(fallback.chiefComplaint, readLang);
    } finally {
      setLoading(false);
    }
  };

  const handleCentralMicToggle = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening(language, (finalText) => {
        handleGenerateBrief(finalText);
      });
    }
  };

  const handleReadAloud = async () => {
    const baseSource = patient.complaint || explanationText;
    const textToSpeak = readLang === 'en-IN'
      ? baseSource
      : await translateExplanation(baseSource, readLang);
    voice.speak(textToSpeak, readLang);
  };

  const handleLanguageDropdownChange = async (e) => {
    const nextCode = e.target.value;
    setReadLang(nextCode);
    await translateExplanation(patient.complaint || explanationText, nextCode);
  };

  const handleConfirmContinue = () => {
    setConfirmedMsg(t('confirmedContinueNotice'));
    voice.speak(explanationText, readLang);
    setTimeout(() => {
      navigate('/module/translator');
    }, 650);
  };

  return (
    <ModuleShell
      activeModuleId="brief"
      simulatedChips={[
        { label: 'Fever & Cough', text: 'Mujhe 3 din se bukhar aur khansi hai, shaam ko thakan lagti hai.' },
        { label: 'Stomach Pain', text: 'Naku 2 rojulu ga kadupu noppi mariyu acidity ga undi after lunch.' },
      ]}
      onVoiceTranscript={(text) => handleGenerateBrief(text)}
    >
      {/* Header & Navigation (No descriptive subtitle under heading) */}
      <div className="sv-workspace-header" style={{ marginBottom: '24px' }}>
        <div>
          <span className="sv-eyebrow">
            {isDoctor ? t('briefEyebrowDoctor') : t('briefEyebrowPatient')}
          </span>
          <h1 className="sv-page-title">
            {isDoctor ? t('briefTitleDoctor') : t('briefTitlePatient')}
          </h1>
        </div>
        <Link to="/module/translator" className="sv-btn-primary">
          {isDoctor ? t('startConsultTranslatorBtn') : t('openTranslatorBtn')}
        </Link>
      </div>

      <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        {/* LEFT CARD: Patient Voice Intake */}
        <MotionCard index={0} style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#0d4a3e' }}>
              {t('patientVoiceIntake')}
            </h2>
            <span
              aria-hidden="true"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '999px',
                background: '#e5f2ea',
                color: '#0d4a3e',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="2.2" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </span>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <label
              htmlFor="brief-captured-speech"
              style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#4c7068', letterSpacing: '0.06em', marginBottom: '10px' }}
            >
              {t('capturedSpeechLabel')}
            </label>
            <textarea
              id="brief-captured-speech"
              rows={7}
              value={intakeText}
              onChange={(e) => setIntakeText(e.target.value)}
              style={{
                width: '100%',
                flex: 1,
                minHeight: '220px',
                padding: '16px',
                borderRadius: '12px',
                border: '1.5px solid rgba(13, 74, 62, 0.18)',
                background: '#faf8f3',
                fontSize: '15px',
                lineHeight: 1.65,
                resize: 'vertical',
              }}
            />
          </div>

          {/* Bottom center 3D audio-reactive deep-green mic with compact margin */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
            <VoiceOrb3D isListening={voice.isListening} mediaStream={voice.mediaStream} size={116}>
              <button
                type="button"
                className={`sv-flat-mic-btn ${voice.isListening ? 'is-listening' : ''}`}
                style={{ width: '58px', height: '58px', boxShadow: '0 4px 12px rgba(13, 74, 62, 0.22)' }}
                onClick={handleCentralMicToggle}
                disabled={voice.isTranscribing}
                aria-label={voice.isListening ? t('tapToStopBtn') : t('tapToSpeakBtn')}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="9" y="3" width="6" height="11" rx="3" fill="#ffffff" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            </VoiceOrb3D>
            <span style={{ fontSize: '13.5px', fontWeight: 700, color: voice.isListening ? '#b71c1c' : '#0d4a3e' }}>
              {voice.isTranscribing
                ? 'Converting audio to text...'
                : voice.isListening
                  ? t('tapToStopBtn')
                  : t('tapToSpeakBtn')}
            </span>
            {voice.error && (
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#b71c1c', textAlign: 'center' }}>
                {voice.error}
              </span>
            )}
          </div>
        </MotionCard>

        {/* RIGHT CARD: Translated Speech & Clinical Notes */}
        <MotionCard index={1} style={{ padding: '28px', background: 'rgba(247, 245, 238, 0.94)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <span className="sv-eyebrow">{t('translatedNotesEyebrow')}</span>
              <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#0d4a3e' }}>
                {displayName} ({displayAge} {t('yearsWord')})
              </h2>
            </div>
            <span style={{ background: '#d9edd4', color: '#0d4a3e', fontWeight: 700, padding: '5px 12px', borderRadius: '999px', fontSize: '12px' }}>
              {briefDoctorBadge(patient.doctor)}
            </span>
          </div>

          {/* Single large EXPLANATION output container */}
          <div
            style={{
              background: '#fff',
              borderRadius: '14px',
              border: '1.5px solid rgba(13, 74, 62, 0.14)',
              borderLeft: '5px solid #0d4a3e',
              padding: '16px',
              flex: 1,
              minHeight: '220px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#d98617', letterSpacing: '0.07em' }}>
              {t('explanationLabel')}
            </div>
            <p style={{ fontSize: '16.5px', fontWeight: 600, color: '#0d4a3e', lineHeight: 1.65, margin: 0 }}>
              {translatingOutput ? '...' : explanationText}
            </p>
          </div>

          {/* Read Brief Aloud with interactive language dropdown */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginTop: '16px' }}>
            <button type="button" className="sv-btn-secondary" onClick={handleReadAloud}>
              🔊 {t('readBriefAloud')}
            </button>

            <select
              aria-label={t('preferredLanguage')}
              value={readLang}
              onChange={handleLanguageDropdownChange}
              className="sv-form-input"
              style={{ width: 'auto', minWidth: '140px', padding: '8px 12px', fontWeight: 700 }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {confirmedMsg && (
            <div style={{ background: '#d9edd4', color: '#0d4a3e', padding: '9px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 700 }}>
              ✓ {confirmedMsg}
            </div>
          )}

          {/* Action buttons at bottom */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: 'auto', paddingTop: '6px' }}>
            <button
              type="button"
              className="sv-btn-primary"
              disabled={loading}
              onClick={() => handleGenerateBrief(intakeText)}
            >
              {loading ? t('generatingBrief') : t('generateBriefBtn')}
            </button>

            <button
              type="button"
              className="sv-btn-secondary"
              style={{ borderColor: '#0d4a3e', background: '#fff' }}
              onClick={handleConfirmContinue}
            >
              ✓ {t('confirmContinueBtn')}
            </button>
          </div>
        </MotionCard>
      </div>
    </ModuleShell>
  );
}

function briefDoctorBadge(doctor) {
  return doctor || 'Dr. Ananya Rao';
}
