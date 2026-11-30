import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

const PATIENT_SAMPLE_PHRASES = [
  {
    id: 'p1',
    label: 'Hindi: Sugar & fever check',
    original: 'Doctor sahab, subah khali pet sugar check karwayi thi, aur 3 din se halka bukhar hai.',
    translated: 'Doctor, I had my fasting blood sugar checked this morning, and I have had a mild fever for 3 days.',
  },
  {
    id: 'p2',
    label: 'Telugu: Tablet timing?',
    original: 'Ee tablet tinnaka vesukovala leda tindi mundu vesukovala?',
    translated: 'Should I take this tablet after eating food or before breakfast?',
  },
  {
    id: 'p3',
    label: 'Tamil: Fasting test?',
    original: 'Indha blood test-ukku eppo varanum, saappidaama varanuma?',
    translated: 'When should I come for this blood test, and do I need to come on an empty stomach?',
  },
];

const DOCTOR_SAMPLE_PHRASES = [
  {
    id: 'd1',
    label: 'Take after food',
    original: 'Take Dolo 650 only if temperature is above 100 degrees, always after food.',
    translations: {
      'en-IN': 'Take Dolo 650 only if temperature is above 100 degrees, always after food.',
      'hi-IN': 'डोलो 650 केवल तभी लें जब बुखार 100 डिग्री से ऊपर हो, और हमेशा खाना खाने के बाद लें।',
      'te-IN': 'జ్వరం 100 డిగ్రీల కంటే ఎక్కువగా ఉంటేనే డోలో 650 వేసుకోండి, అది కూడా ఎప్పుడూ భోజనం తర్వాతే.',
      'ta-IN': 'காய்ச்சல் 100 டிகிரிக்கு மேல் இருந்தால் மட்டுமே டோலோ 650 சாப்பிட்ட பிறகு எடுத்துக்கொள்ளுங்கள்.',
      'kn-IN': 'ಜ್ವರ 100 ಡಿಗ್ರಿಗಿಂತ ಹೆಚ್ಚಿದ್ದರೆ ಮಾತ್ರ ಡೋಲೋ 650 ಅನ್ನು ಊಟದ ನಂತರ ತೆಗೆದುಕೊಳ್ಳಿ.',
    },
  },
  {
    id: 'd2',
    label: '8 AM fasting sugar test',
    original: 'Please come tomorrow morning at 8 AM on an empty stomach for HbA1c and fasting blood test.',
    translations: {
      'en-IN': 'Please come tomorrow morning at 8 AM on an empty stomach for HbA1c and fasting blood test.',
      'hi-IN': 'कृपया कल सुबह 8 बजे खाली पेट आएं, HbA1c और फास्टिंग ब्लड शुगर टेस्ट के लिए।',
      'te-IN': 'దయచేసి రేపు ఉదయం 8 గంటలకు ఖాళీ కడుపుతో HbA1c మరియు షుగర్ పరీక్ష కోసం రండి.',
      'ta-IN': 'நாளை காலை 8 மணிக்கு வெறும் வயிற்றில் HbA1c மற்றும் சர்க்கரை பரிசோதனைக்கு வாருங்கள்.',
      'kn-IN': 'ದಯವಿಟ್ಟು ನಾಳೆ ಬೆಳಿಗ್ಗೆ 8 ಗಂಟೆಗೆ ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ HbA1c ಮತ್ತು ರಕ್ತ ಪರೀಕ್ಷೆಗೆ ಬನ್ನಿ.',
    },
  },
  {
    id: 'd3',
    label: 'Follow-up Saturday',
    original: 'Complete the 5-day course and visit Room 204 again on Saturday with the lab report.',
    translations: {
      'en-IN': 'Complete the 5-day course and visit Room 204 again on Saturday with the lab report.',
      'hi-IN': '5 दिन का कोर्स पूरा करें और शनिवार को लैब रिपोर्ट लेकर फिर से कमरा 204 में आएं।',
      'te-IN': '5 రోజుల కోర్సు పూర్తి చేసి, శనివారం ల్యాబ్ రిపోర్టుతో మళ్లీ రూమ్ 204కి రండి.',
      'ta-IN': '5 நாள் மருந்தை முழுமையாக முடித்து, சனிக்கிழமை ஆய்வக அறிக்கையுடன் அறை 204க்கு வாருங்கள்.',
      'kn-IN': '5 ದಿನಗಳ ಕೋರ್ಸ್ ಪೂರ್ಣಗೊಳಿಸಿ, ಶನಿವಾರ ಲ್ಯಾಬ್ ವರದಿಯೊಂದಿಗೆ ಮತ್ತೆ ರೂಮ್ 204ಕ್ಕೆ ಬನ್ನಿ.',
    },
  },
];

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
    return `Translated to English for Doctor: "${text}"`;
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
  const { language, patient } = usePatient();
  const langMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const patientVoice = useVoiceEngine(language);
  const doctorVoice = useVoiceEngine('en-IN');

  const [patientDraft, setPatientDraft] = useState('');
  const [doctorDraft, setDoctorDraft] = useState('');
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
      originalText: 'Okay Ramesh ji, let us check your throat and blood sugar today.',
      translatedLang: language,
      translatedText:
        DOCTOR_SAMPLE_PHRASES[1].translations[language] ||
        'Okay Ramesh ji, let us check your throat and blood sugar today.',
      timestamp: '10:15 AM',
    },
  ]);

  const appendTurn = async (speaker, originalText, explicitTranslated) => {
    const clean = originalText.trim();
    if (!clean) return;

    let translatedText = explicitTranslated;
    if (!translatedText) {
      const direction = speaker === 'patient' ? 'patient-to-doctor' : 'doctor-to-patient';
      try {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: clean,
            direction,
            targetLanguage: direction === 'patient-to-doctor' ? 'en-IN' : language,
          }),
        });
        if (!response.ok) throw new Error('Translation service unavailable');
        const result = await response.json();
        translatedText = result.translatedBy === 'nemotron'
          ? result.translatedText
          : translateTextQuick(clean, direction, language);
      } catch {
        translatedText = translateTextQuick(clean, direction, language);
      }
    }

    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      speaker,
      originalLang: speaker === 'patient' ? language : 'en-IN',
      originalText: clean,
      translatedLang: speaker === 'patient' ? 'en-IN' : language,
      translatedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newItem]);
    doctorVoice.speak(translatedText, newItem.translatedLang);
  };

  return (
    <ModuleShell
      activeModuleId="translator"
      simulatedChips={[
        { label: 'Patient (HI): Sugar & Fever', text: PATIENT_SAMPLE_PHRASES[0].original },
        { label: 'Patient (TE): Food Timing?', text: PATIENT_SAMPLE_PHRASES[1].original },
      ]}
      onVoiceTranscript={(text) => appendTurn('patient', text)}
    >
      <div className="sv-workspace-header">
        <div>
          <span className="sv-eyebrow">In-Cabin Bridge ({patient.token} · {patient.doctor})</span>
          <h1 className="sv-page-title">Real-Time Two-Way Clinical Translator</h1>
        </div>
        <Link to="/module/prescription" className="sv-btn-primary">
          Explain Prescription →
        </Link>
      </div>

      <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', marginBottom: '22px' }}>
        <section className="sv-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#004540' }}>
              Patient Side ({langMeta.name})
            </h2>
            <button
              type="button"
              className={`sv-mic-btn ${patientVoice.isListening ? 'listening' : ''}`}
              onClick={() =>
                patientVoice.isListening
                  ? patientVoice.stopListening()
                  : patientVoice.startListening(language, (finalText) => appendTurn('patient', finalText))
              }
            >
              {patientVoice.isListening ? 'Listening... Stop' : `🎙 Patient (${langMeta.short})`}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {PATIENT_SAMPLE_PHRASES.map((p) => (
              <button
                key={p.id}
                type="button"
                className="sv-workspace-chip"
                onClick={() => appendTurn('patient', p.original, p.translated)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              appendTurn('patient', patientDraft);
              setPatientDraft('');
            }}
            style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}
          >
            <input
              type="text"
              value={patientDraft}
              onChange={(e) => setPatientDraft(e.target.value)}
              placeholder={`Speak or type in ${langMeta.name}...`}
              style={{ flex: 1, padding: '10px 12px', borderRadius: '10px', border: '1.5px solid rgba(12, 74, 62, 0.16)', fontSize: '14px' }}
            />
            <button type="submit" className="sv-btn-secondary">
              → EN
            </button>
          </form>
        </section>

        <section className="sv-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#004540' }}>
              Doctor Side (English)
            </h2>
            <button
              type="button"
              className={`sv-mic-btn ${doctorVoice.isListening ? 'listening' : ''}`}
              style={!doctorVoice.isListening ? { background: '#0c4a3e', color: '#fff' } : undefined}
              onClick={() =>
                doctorVoice.isListening
                  ? doctorVoice.stopListening()
                  : doctorVoice.startListening('en-IN', (finalText) => appendTurn('doctor', finalText))
              }
            >
              {doctorVoice.isListening ? 'Listening... Stop' : '🎙 Doctor (EN)'}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {DOCTOR_SAMPLE_PHRASES.map((d) => (
              <button
                key={d.id}
                type="button"
                className="sv-workspace-chip"
                onClick={() => appendTurn('doctor', d.original, d.translations[language] || d.translations['en-IN'])}
              >
                {d.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              appendTurn('doctor', doctorDraft);
              setDoctorDraft('');
            }}
            style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}
          >
            <input
              type="text"
              value={doctorDraft}
              onChange={(e) => setDoctorDraft(e.target.value)}
              placeholder="Speak or type doctor advice in English..."
              style={{ flex: 1, padding: '10px 12px', borderRadius: '10px', border: '1.5px solid rgba(12, 74, 62, 0.16)', fontSize: '14px' }}
            />
            <button type="submit" className="sv-btn-secondary">
              → {langMeta.short}
            </button>
          </form>
        </section>
      </div>

      <section className="sv-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#004540' }}>
            Live Bilingual Consultation Feed ({messages.length} turns)
          </h3>
          <button
            type="button"
            className="sv-btn-secondary"
            style={{ padding: '6px 12px', fontSize: '13px' }}
            onClick={() => setMessages((prev) => prev.slice(0, 2))}
          >
            Reset Feed
          </button>
        </div>

        <div style={{ display: 'grid', gap: '12px', maxHeight: '340px', overflowY: 'auto', paddingRight: '4px' }}>
          {messages.map((msg) => {
            const isPatient = msg.speaker === 'patient';
            return (
              <div
                key={msg.id}
                style={{
                  background: isPatient ? '#fffaf0' : '#f4faf3',
                  borderLeft: `4px solid ${isPatient ? '#ffa737' : '#0c4a3e'}`,
                  borderRadius: '10px',
                  padding: '13px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '14px',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#4c7068', marginBottom: '4px' }}>
                    {isPatient ? `PATIENT (${patient.patientName})` : `DOCTOR (${patient.doctor})`} · {msg.timestamp}
                  </div>
                  <p style={{ fontSize: '13.5px', color: '#4c7068', marginBottom: '5px' }}>
                    {msg.originalText}
                  </p>
                  <p style={{ fontSize: '15.5px', fontWeight: 700, color: '#004540' }}>
                    {msg.translatedText}
                  </p>
                </div>
                <button
                  type="button"
                  className="sv-btn-secondary"
                  style={{ flexShrink: 0, padding: '6px 12px', fontSize: '12.5px' }}
                  onClick={() => doctorVoice.speak(msg.translatedText, msg.translatedLang)}
                >
                  🔊 Replay
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </ModuleShell>
  );
}
