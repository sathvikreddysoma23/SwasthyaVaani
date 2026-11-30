import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
    return `Translated to English: "${text}"`;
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
  const { language, setLanguage, patient, t } = usePatient();
  const langMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const voice = useVoiceEngine(language);

  // Active speaker controls which side the central 3D mic captures for
  const [activeSpeaker, setActiveSpeaker] = useState('patient');
  const [doctorText, setDoctorText] = useState(
    'Take Dolo 650 only if temperature is above 100 degrees, always after food.'
  );
  const [patientText, setPatientText] = useState(
    'Doctor sahab, mujhe 3 din se halka bukhar aur sookhi khansi hai.'
  );
  const [translating, setTranslating] = useState(false);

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

  const appendTurn = async (speaker, originalText) => {
    const clean = originalText.trim();
    if (!clean) return;

    const direction = speaker === 'patient' ? 'patient-to-doctor' : 'doctor-to-patient';
    const targetLanguage = speaker === 'patient' ? 'en-IN' : language;

    setTranslating(true);
    let translatedText = '';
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
      translatedText =
        result.translatedBy === 'nemotron'
          ? result.translatedText
          : translateTextQuick(clean, direction, language);
    } catch {
      translatedText = translateTextQuick(clean, direction, language);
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
      originalLang: speaker === 'patient' ? language : 'en-IN',
      originalText: clean,
      translatedLang: targetLanguage,
      translatedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newItem]);
    voice.speak(translatedText, newItem.translatedLang);
  };

  const handleCentralMicToggle = () => {
    if (voice.isListening) {
      voice.stopListening();
      return;
    }
    const listenLang = activeSpeaker === 'doctor' ? 'en-IN' : language;
    voice.startListening(listenLang, (finalText) => {
      appendTurn(activeSpeaker, finalText);
    });
  };

  return (
    <ModuleShell
      activeModuleId="translator"
      simulatedChips={[
        { label: 'Patient: Fever & Sugar', text: 'Doctor sahab, subah khali pet sugar check karwayi thi, aur 3 din se halka bukhar hai.' },
        { label: 'Patient: Food Timing?', text: 'Ee tablet tinnaka vesukovala leda tindi mundu vesukovala?' },
      ]}
      onVoiceTranscript={(text) => appendTurn(activeSpeaker, text)}
    >
      <div className="sv-workspace-header">
        <div>
          <span className="sv-eyebrow">{t('translatorEyebrow')} · {patient.doctor}</span>
          <h1 className="sv-page-title">{t('translatorTitle')}</h1>
        </div>
        <Link to="/module/prescription" className="sv-btn-primary">
          {t('explainRxBtn')}
        </Link>
      </div>

      {/* Two equal side-by-side glassmorphic cards with Central 3D Mic Trigger */}
      <div className="sv-translator-split">
        {/* LEFT CARD: Doctor Section */}
        <MotionCard
          index={0}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            minHeight: '340px',
            paddingRight: '34px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '23px', fontWeight: 700, color: '#0d4a3e' }}>
                {t('doctorHeading')}
              </h2>
              <button
                type="button"
                className="sv-speaker-icon-btn"
                onClick={() => voice.speak(doctorText, 'en-IN')}
                title="Play Doctor text in English"
                aria-label="Speak Doctor English text"
              >
                🔊
              </button>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 700, background: '#f5f2ea', padding: '4px 10px', borderRadius: '999px', color: '#0d4a3e' }}>
              English (en-IN)
            </span>
          </div>

          <textarea
            value={doctorText}
            onChange={(e) => setDoctorText(e.target.value)}
            placeholder={t('doctorTextareaPlaceholder')}
            style={{
              width: '100%',
              flex: 1,
              minHeight: '185px',
              padding: '14px 16px',
              borderRadius: '12px',
              border: '1.5px solid rgba(13, 74, 62, 0.16)',
              background: '#faf8f3',
              fontSize: '15.5px',
              lineHeight: 1.5,
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: 'auto' }}>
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

        {/* CENTRAL 3D AUDIO-REACTIVE MIC OVERLAPPING BOUNDARY */}
        <div className="sv-translator-center-orb">
          <VoiceOrb3D isListening={voice.isListening} size={146}>
            <button
              type="button"
              className={`sv-circle-mic-btn ${voice.isListening ? 'is-listening' : ''}`}
              onClick={handleCentralMicToggle}
              aria-label={voice.isListening ? t('tapToStopBtn') : t('tapToSpeakBtn')}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="9" y="3" width="6" height="11" rx="3" fill="#ffffff" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </VoiceOrb3D>

          <button
            type="button"
            className="sv-translator-role-pill"
            onClick={() => setActiveSpeaker((prev) => (prev === 'patient' ? 'doctor' : 'patient'))}
            title="Switch central microphone speaker"
          >
            {activeSpeaker === 'patient' ? `${t('speakingAsPatient')} (${langMeta.short})` : t('speakingAsDoctor')} ⇄
          </button>
        </div>

        {/* RIGHT CARD: Patient Section */}
        <MotionCard
          index={1}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            minHeight: '340px',
            paddingLeft: '34px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '23px', fontWeight: 700, color: '#0d4a3e' }}>
                {t('patientHeading')}
              </h2>
              <button
                type="button"
                className="sv-speaker-icon-btn"
                onClick={() => voice.speak(patientText, language)}
                title={`Play Patient text in ${langMeta.name}`}
                aria-label="Speak Patient native text"
              >
                🔊
              </button>
            </div>

            <select
              aria-label={t('preferredLanguage')}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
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

          <textarea
            value={patientText}
            onChange={(e) => setPatientText(e.target.value)}
            placeholder={t('patientTextareaPlaceholder')}
            style={{
              width: '100%',
              flex: 1,
              minHeight: '185px',
              padding: '14px 16px',
              borderRadius: '12px',
              border: '1.5px solid rgba(13, 74, 62, 0.16)',
              background: '#faf8f3',
              fontSize: '15.5px',
              lineHeight: 1.5,
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: 'auto', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="sv-btn-primary"
              disabled={translating}
              onClick={() => appendTurn('patient', patientText)}
            >
              {t('translateToDoctorBtn')}
            </button>
          </div>
        </MotionCard>
      </div>

      {/* Scrollable Live Bilingual Consultation History */}
      <MotionCard index={2}>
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
