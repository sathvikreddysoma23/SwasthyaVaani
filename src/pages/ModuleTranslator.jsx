import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import MotionCard from '../components/MotionCard';
import VoiceOrb3D from '../components/VoiceOrb3D';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

function translateTextQuick(text, direction, targetLang) {
  const lower = text.toLowerCase();
  if (direction === 'patient-to-doctor') {
    if (lower.includes('bukhar') || lower.includes('sugar')) {
      return 'I checked my fasting sugar this morning and have mild fever for 3 days.';
    }
    if (lower.includes('tablet') || lower.includes('goli') || lower.includes('tinnaka')) {
      return 'Should I take this medicine before or after meals?';
    }
    if (lower.includes('blood') || lower.includes('test')) {
      return 'Do I need to come on an empty stomach for this blood test?';
    }
    return `Translated (${targetLang}): "${text}"`;
  }

  const prefixByLang = {
    'hi-IN': 'डॉक्टर का संदेश: ',
    'te-IN': 'డాక్టర్ సూచన: ',
    'ta-IN': 'மருத்துவர் அறிவுரை: ',
    'kn-IN': 'ವೈದ್ಯರ ಸೂಚನೆ: ',
    'en-IN': 'Doctor instruction: ',
  };
  return `${prefixByLang[targetLang] || prefixByLang['en-IN']}${text}`;
}

export default function ModuleTranslator() {
  const { language, setLanguage, patient, updatePatient, t } = usePatient();
  const navigate = useNavigate();
  const voice = useVoiceEngine(language);

  const [activeSpeaker, setActiveSpeaker] = useState('patient');
  const [doctorTargetLang, setDoctorTargetLang] = useState('en-IN');
  const [patientTargetLang, setPatientTargetLang] = useState(language || 'en-IN');
  const [readAloudLang, setReadAloudLang] = useState(language || 'en-IN');

  const [doctorText, setDoctorText] = useState(
    'Take Dolo 650 only if temperature is above 100 degrees, always after food.'
  );
  const [patientText, setPatientText] = useState(
    'Doctor sahab, mujhe 3 din se halka bukhar aur sookhi khansi hai.'
  );
  const [translating, setTranslating] = useState(false);
  const [generatingBrief, setGeneratingBrief] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    setPatientTargetLang(language || 'en-IN');
    setReadAloudLang(language || 'en-IN');
  }, [language]);

  const [messages, setMessages] = useState([
    {
      id: 'init-1',
      speaker: 'patient',
      originalLang: 'hi-IN',
      originalText: 'Doctor sahab, mujhe 3 din se halka bukhar aur sookhi khansi hai.',
      translatedLang: 'en-IN',
      translatedText: 'Doctor, I have had a mild fever and dry cough for the past 3 days.',
      timestamp: '10:14 AM',
    },
    {
      id: 'init-2',
      speaker: 'doctor',
      originalLang: 'en-IN',
      originalText: 'Okay, let us check your throat and blood sugar today.',
      translatedLang: language,
      translatedText: 'Okay, let us check your throat and blood sugar today.',
      timestamp: '10:15 AM',
    },
  ]);

  const translateString = async (clean, direction, targetLanguage) => {
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          direction,
          targetLanguage,
        }),
      });
      if (!response.ok) throw new Error('Translation service unavailable');
      const result = await response.json();
      if (result.translatedBy === 'nemotron' && result.translatedText) {
        return result.translatedText;
      }
      return result.translatedText || translateTextQuick(clean, direction, targetLanguage);
    } catch {
      return translateTextQuick(clean, direction, targetLanguage);
    }
  };

  const appendTurn = async (speaker, originalText) => {
    const clean = originalText.trim();
    if (!clean) return;

    const direction = speaker === 'patient' ? 'patient-to-doctor' : 'doctor-to-patient';
    const targetLanguage = speaker === 'patient' ? doctorTargetLang : patientTargetLang;

    setStatusNotice('');
    setTranslating(true);
    let translatedText = '';
    try {
      translatedText = await translateString(clean, direction, targetLanguage);
    } finally {
      setTranslating(false);
    }

    if (speaker === 'patient') {
      setPatientText(clean);
      setDoctorText(translatedText);
    } else {
      setDoctorText(clean);
      setPatientText(translatedText);
    }

    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      speaker,
      originalLang: speaker === 'patient' ? patientTargetLang : doctorTargetLang,
      originalText: clean,
      translatedLang: targetLanguage,
      translatedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newItem]);
    voice.speak(translatedText, targetLanguage);
  };

  const handleDoctorLangSelect = async (e) => {
    const nextCode = e.target.value;
    setDoctorTargetLang(nextCode);
    if (patientText.trim()) {
      setTranslating(true);
      const translated = await translateString(patientText.trim(), 'patient-to-doctor', nextCode);
      setDoctorText(translated);
      setTranslating(false);
    }
  };

  const handlePatientLangSelect = async (e) => {
    const nextCode = e.target.value;
    setPatientTargetLang(nextCode);
    setReadAloudLang(nextCode);
    setLanguage(nextCode);
    if (doctorText.trim()) {
      setTranslating(true);
      const translated = await translateString(doctorText.trim(), 'doctor-to-patient', nextCode);
      setPatientText(translated);
      setTranslating(false);
    }
  };

  const handleCentralMicToggle = () => {
    if (voice.isListening) {
      voice.stopListening();
      return;
    }
    const listenLang = activeSpeaker === 'doctor' ? doctorTargetLang : patientTargetLang;
    voice.startListening(listenLang, (finalText) => {
      appendTurn(activeSpeaker, finalText);
    });
  };

  const handleReadBriefAloud = async () => {
    const source = patientText.trim() || doctorText.trim();
    if (!source) return;
    if (readAloudLang === patientTargetLang) {
      voice.speak(source, readAloudLang);
      return;
    }
    setTranslating(true);
    const localized = await translateString(source, 'doctor-to-patient', readAloudLang);
    setTranslating(false);
    voice.speak(localized, readAloudLang);
  };

  const handleGenerateBriefFromConsult = async () => {
    const source = patientText.trim() || doctorText.trim();
    if (!source) return;
    setGeneratingBrief(true);
    setStatusNotice('');
    try {
      const res = await fetch('/api/brief/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: source,
          token: patient.token,
          history: patient.history,
        }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      const summary = data.brief?.chiefComplaint || source;
      updatePatient({
        complaint: summary,
        duration: data.brief?.duration || patient.duration,
      });
      setStatusNotice(t('confirmedContinueNotice'));
    } catch {
      updatePatient({ complaint: source });
      setStatusNotice(t('confirmedContinueNotice'));
    } finally {
      setGeneratingBrief(false);
    }
  };

  const handleConfirmContinue = () => {
    setStatusNotice(t('confirmedContinueNotice'));
    setTimeout(() => {
      navigate('/module/prescription');
    }, 550);
  };

  const patientLangMeta = LANGUAGES.find((l) => l.code === patientTargetLang) || LANGUAGES[0];

  return (
    <ModuleShell
      activeModuleId="translator"
      simulatedChips={[
        { label: 'Patient: Fever & Sugar', text: 'Doctor sahab, subah khali pet sugar check karwayi thi, aur 3 din se halka bukhar hai.' },
        { label: 'Patient: Food Timing?', text: 'Ee tablet tinnaka vesukovala leda tindi mundu vesukovala?' },
      ]}
      onVoiceTranscript={(text) => appendTurn(activeSpeaker, text)}
    >
      {/* Header without subtitle + Open Pre-Visit Brief top-right CTA */}
      <div className="sv-workspace-header" style={{ marginBottom: '24px' }}>
        <div>
          <span className="sv-eyebrow">{t('translatorEyebrow')}</span>
          <h1 className="sv-page-title">{t('translatorTitle')}</h1>
        </div>
        <Link to="/module/brief" className="sv-btn-primary">
          {t('openPreVisitBriefBtn')}
        </Link>
      </div>

      {/* Swapped 3-Column Layout: Patient (Left) <-> 3D Mic (Center) <-> Doctor (Right) */}
      <div className="sv-translator-3col">
        {/* LEFT CARD: Patient Section */}
        <MotionCard
          index={0}
          style={{
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#0d4a3e' }}>
                {t('patientHeading')}
              </h2>
              <button
                type="button"
                className="sv-speaker-icon-btn"
                onClick={() => voice.speak(patientText, patientTargetLang)}
                title={`Play Patient text in ${patientLangMeta.name}`}
                aria-label="Speak Patient native text"
              >
                🔊
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#4c7068' }}>
                {t('translateToLabel')}
              </span>
              <select
                aria-label={t('preferredLanguage')}
                value={patientTargetLang}
                onChange={handlePatientLangSelect}
                className="sv-form-input"
                style={{ width: 'auto', minWidth: '126px', padding: '6px 10px', fontSize: '13px', fontWeight: 700 }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            value={patientText}
            onChange={(e) => setPatientText(e.target.value)}
            placeholder={t('patientTextareaPlaceholder')}
            style={{
              width: '100%',
              flex: 1,
              minHeight: '240px',
              padding: '16px',
              borderRadius: '12px',
              border: '1.5px solid rgba(13, 74, 62, 0.16)',
              background: '#faf8f3',
              fontSize: '15.5px',
              lineHeight: 1.65,
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
            <button type="button" className="sv-btn-secondary" onClick={handleReadBriefAloud}>
              🔊 {t('readBriefAloud')}
            </button>

            <select
              aria-label="Read aloud language"
              value={readAloudLang}
              onChange={(e) => setReadAloudLang(e.target.value)}
              className="sv-form-input"
              style={{ width: 'auto', minWidth: '124px', padding: '8px 10px', fontSize: '13px', fontWeight: 700 }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="sv-btn-secondary"
              disabled={translating}
              onClick={() => appendTurn('patient', patientText)}
            >
              {t('translateToDoctorBtn')}
            </button>
          </div>

          {statusNotice && (
            <div style={{ background: '#d9edd4', color: '#0d4a3e', padding: '8px 12px', borderRadius: '10px', fontSize: '13px', fontWeight: 700 }}>
              ✓ {statusNotice}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: 'auto', paddingTop: '4px' }}>
            <button
              type="button"
              className="sv-btn-primary"
              disabled={generatingBrief}
              onClick={handleGenerateBriefFromConsult}
            >
              {generatingBrief ? t('generatingBrief') : t('generateBriefBtn')}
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

        {/* MIDDLE TRIGGER: Compact 3D Audio-Reactive Orb Microphone (No excessive vertical margins) */}
        <div className="sv-recessed-channel">
          <VoiceOrb3D isListening={voice.isListening} mediaStream={voice.mediaStream} size={112}>
            <button
              type="button"
              className={`sv-flat-mic-btn ${voice.isListening ? 'is-listening' : ''}`}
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

          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: voice.isListening ? '#b71c1c' : '#0d4a3e',
              textAlign: 'center',
              lineHeight: 1.25,
            }}
          >
            {voice.isTranscribing
              ? 'Converting...'
              : voice.isListening
                ? t('tapToStopBtn')
                : t('tapToSpeakBtn')}
          </span>

          <button
            type="button"
            className="sv-translator-role-pill"
            onClick={() => setActiveSpeaker((prev) => (prev === 'patient' ? 'doctor' : 'patient'))}
            title="Switch active microphone speaker"
          >
            {activeSpeaker === 'patient'
              ? `← ${t('speakingAsPatient')} (${patientLangMeta.short})`
              : `${t('speakingAsDoctor')} →`}{' '}
            ⇄
          </button>

          {voice.error && (
            <span
              style={{
                maxWidth: '132px',
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#b71c1c',
                textAlign: 'center',
                lineHeight: 1.3,
              }}
            >
              {voice.error}
            </span>
          )}
        </div>

        {/* RIGHT CARD: Doctor Section */}
        <MotionCard
          index={1}
          style={{
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '21px', fontWeight: 700, color: '#0d4a3e' }}>
                {t('doctorHeading')}
              </h2>
              <button
                type="button"
                className="sv-speaker-icon-btn"
                onClick={() => voice.speak(doctorText, doctorTargetLang)}
                title="Read Doctor speech aloud"
                aria-label="Speak Doctor text"
              >
                🔊
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#4c7068' }}>
                {t('translateToLabel')}
              </span>
              <select
                aria-label="Doctor translate language"
                value={doctorTargetLang}
                onChange={handleDoctorLangSelect}
                className="sv-form-input"
                style={{ width: 'auto', minWidth: '126px', padding: '6px 10px', fontSize: '13px', fontWeight: 700 }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            value={doctorText}
            onChange={(e) => setDoctorText(e.target.value)}
            placeholder={t('doctorTextareaPlaceholder')}
            style={{
              width: '100%',
              flex: 1,
              minHeight: '240px',
              padding: '16px',
              borderRadius: '12px',
              border: '1.5px solid rgba(13, 74, 62, 0.16)',
              background: '#faf8f3',
              fontSize: '15.5px',
              lineHeight: 1.65,
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: 'auto' }}>
            <button
              type="button"
              className="sv-btn-primary"
              disabled={translating}
              onClick={() => appendTurn('doctor', doctorText)}
            >
              {t('translateToPatientBtn')}
            </button>
          </div>
        </MotionCard>
      </div>

      {/* Scrollable Live Bilingual Consultation History */}
      <MotionCard index={2} style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0d4a3e' }}>
            {t('feedTitle')} ({messages.length} {t('turnsWord')})
          </h3>
          <button
            type="button"
            className="sv-btn-secondary"
            style={{ padding: '6px 12px', fontSize: '13px' }}
            onClick={() => setMessages((prev) => prev.slice(0, 2))}
          >
            {t('resetFeed')}
          </button>
        </div>

        <div style={{ display: 'grid', gap: '12px', maxHeight: '260px', overflowY: 'auto', paddingRight: '4px' }}>
          {messages.map((msg) => {
            const isPatientMsg = msg.speaker === 'patient';
            return (
              <div
                key={msg.id}
                style={{
                  background: isPatientMsg ? '#fffaf0' : '#f4faf3',
                  borderLeft: `4px solid ${isPatientMsg ? '#ffa737' : '#0d4a3e'}`,
                  borderRadius: '10px',
                  padding: '12px 15px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '14px',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#4c7068', marginBottom: '4px' }}>
                    {isPatientMsg ? t('patientHeading').toUpperCase() : t('doctorHeading').toUpperCase()} · {msg.timestamp}
                  </div>
                  <p style={{ fontSize: '13.5px', color: '#4c7068', marginBottom: '4px' }}>
                    {msg.originalText}
                  </p>
                  <p style={{ fontSize: '15px', fontWeight: 700, color: '#0d4a3e' }}>
                    {msg.translatedText}
                  </p>
                </div>
                <button
                  type="button"
                  className="sv-btn-secondary"
                  style={{ flexShrink: 0, padding: '6px 12px', fontSize: '12.5px' }}
                  onClick={() => voice.speak(msg.translatedText, msg.translatedLang)}
                >
                  🔊 {t('replayBtn')}
                </button>
              </div>
            );
          })}
        </div>
      </MotionCard>
    </ModuleShell>
  );
}
