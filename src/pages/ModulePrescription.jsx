import React, { useEffect, useState } from 'react';
import ModuleShell from '../components/ModuleShell';
import MotionCard from '../components/MotionCard';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES, LOCAL_RX_PRESETS } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';
import { RX_MEAL_I18N } from '../i18n/translations';

export default function ModulePrescription() {
  const { language, activeRole, t } = usePatient();
  const isDoctor = activeRole === 'doctor';
  const { speak } = useVoiceEngine(language);
  const langMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const mealDict = RX_MEAL_I18N[language] || RX_MEAL_I18N['en-IN'];

  const [presetKey, setPresetKey] = useState('viral');
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [prescription, setPrescription] = useState(LOCAL_RX_PRESETS.viral);
  const [reminders, setReminders] = useState({
    0: true,
    1: true,
    2: false,
  });

  const loadPrescription = async (nextPreset = presetKey, fileName = uploadedFileName) => {
    setPresetKey(nextPreset);
    try {
      const res = await fetch('/api/rx/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preset: nextPreset, language, uploadedFileName: fileName }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      setPrescription(data.prescription);
    } catch {
      const local = LOCAL_RX_PRESETS[nextPreset] || LOCAL_RX_PRESETS.viral;
      setPrescription({
        ...local,
        medicines: local.medicines.map((med) => ({
          ...med,
          localizedExplanation: med.spoken[language] || med.spoken['en-IN'],
        })),
      });
    }
  };

  useEffect(() => {
    loadPrescription(presetKey, uploadedFileName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setUploadedPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setUploadedPreview(null);
    }
    const inferredPreset = /bp|sugar|chronic|heart/i.test(file.name) ? 'chronic' : 'viral';
    loadPrescription(inferredPreset, file.name);
  };

  const toggleReminder = (idx, med) => {
    setReminders((prev) => {
      const nextVal = !prev[idx];
      if (nextVal) {
        const msg = med.localizedExplanation || med.spoken?.[language] || med.spoken?.['en-IN'];
        speak(msg, language);
      }
      return { ...prev, [idx]: nextVal };
    });
  };

  const speakFullSchedule = () => {
    const combined = prescription.medicines
      .map((m) => m.localizedExplanation || m.spoken?.[language] || m.spoken?.['en-IN'])
      .join(' ');
    speak(combined, language);
  };

  return (
    <ModuleShell
      activeModuleId="prescription"
      simulatedChips={[
        { label: t('sampleViral'), text: 'Explain my fever medicines in simple words' },
        { label: t('sampleChronic'), text: 'Switch to blood pressure and diabetes prescription' },
      ]}
      onVoiceTranscript={(text) => {
        if (/bp|sugar|diabetes|chronic/i.test(text)) {
          loadPrescription('chronic', uploadedFileName);
          speak('BP and Diabetes prescription explanation.', language);
        } else {
          speakFullSchedule();
        }
      }}
    >
      <div className="sv-workspace-header">
        <div>
          <span className="sv-eyebrow">
            {isDoctor ? t('rxEyebrowDoctor') : t('rxEyebrowPatient')}
          </span>
          <h1 className="sv-page-title">
            {isDoctor ? t('rxTitleDoctor') : t('rxTitlePatient')}
          </h1>
        </div>
        <button type="button" className="sv-btn-primary" onClick={speakFullSchedule}>
          🔊 {isDoctor ? t('previewPatientAudio') : t('speakAllMeds')} ({langMeta.short})
        </button>
      </div>

      <MotionCard index={0} style={{ marginBottom: '22px' }}>
        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4c7068', marginBottom: '10px', letterSpacing: '0.05em' }}>
              {t('samplePrescriptions')}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                className={`sv-workspace-chip ${presetKey === 'viral' ? 'active' : ''}`}
                onClick={() => loadPrescription('viral', '')}
              >
                {t('sampleViral')}
              </button>
              <button
                type="button"
                className={`sv-workspace-chip ${presetKey === 'chronic' ? 'active' : ''}`}
                onClick={() => loadPrescription('chronic', '')}
              >
                {t('sampleChronic')}
              </button>
            </div>
            <p style={{ fontSize: '13.5px', color: '#4c7068', marginTop: '10px' }}>
              {t('activeWord')} <strong style={{ color: '#004540' }}>{presetKey === 'chronic' ? t('sampleChronic') : t('sampleViral')}</strong> · {t('prescribedBy')} {prescription.doctor}
            </p>
          </div>

          <div style={{ background: '#faf8f3', padding: '14px 16px', borderRadius: '12px', border: '1.5px dashed rgba(12, 74, 62, 0.25)' }}>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#004540', marginBottom: '6px' }}>
              {t('uploadRxPhoto')}
            </label>
            <input type="file" accept="image/*" onChange={handleFileUpload} style={{ fontSize: '13px', maxWidth: '100%' }} />
            {uploadedFileName && (
              <div style={{ marginTop: '8px', fontSize: '12.5px', color: '#0c4a3e', fontWeight: 700 }}>
                {uploadedFileName}
              </div>
            )}
            {uploadedPreview && (
              <img
                src={uploadedPreview}
                alt="Uploaded prescription preview"
                style={{ marginTop: '8px', maxHeight: '96px', borderRadius: '8px', border: '1px solid rgba(12, 74, 62, 0.15)' }}
              />
            )}
          </div>
        </div>
      </MotionCard>

      <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))' }}>
        {prescription.medicines.map((med, idx) => {
          const spokenText = med.localizedExplanation || med.spoken?.[language] || med.spoken?.['en-IN'];
          const reminderOn = Boolean(reminders[idx]);
          const mealText = mealDict[med.timing.meal] || med.timing.meal;

          return (
            <MotionCard key={med.name} index={idx + 1} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                <div>
                  <span className="sv-eyebrow">{t('medicineWord')} {idx + 1} · {med.duration}</span>
                  <h2 style={{ fontSize: '19px', fontWeight: 700, color: '#004540' }}>{med.name}</h2>
                  <p style={{ fontSize: '13px', color: '#4c7068' }}>{med.purpose}</p>
                </div>
                <span style={{ background: '#d9edd4', color: '#004540', padding: '5px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 700 }}>
                  {med.dosage}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                <div
                  style={{
                    background: med.timing.morning ? '#fff8e6' : '#f5f2ea',
                    border: `1px solid ${med.timing.morning ? '#f2a93b' : 'rgba(12,74,62,0.08)'}`,
                    borderRadius: '10px',
                    padding: '9px 6px',
                    textAlign: 'center',
                    opacity: med.timing.morning ? 1 : 0.55,
                  }}
                >
                  <div style={{ fontSize: '17px' }}>☀️</div>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#004540' }}>{t('morningWord')}</div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>{med.timing.morning ? t('oneTab') : '—'}</div>
                </div>
                <div
                  style={{
                    background: med.timing.afternoon ? '#fff8e6' : '#f5f2ea',
                    border: `1px solid ${med.timing.afternoon ? '#f2a93b' : 'rgba(12,74,62,0.08)'}`,
                    borderRadius: '10px',
                    padding: '9px 6px',
                    textAlign: 'center',
                    opacity: med.timing.afternoon ? 1 : 0.55,
                  }}
                >
                  <div style={{ fontSize: '17px' }}>🌤️</div>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#004540' }}>{t('afternoonWord')}</div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>{med.timing.afternoon ? t('oneTab') : '—'}</div>
                </div>
                <div
                  style={{
                    background: med.timing.night ? '#eef6f8' : '#f5f2ea',
                    border: `1px solid ${med.timing.night ? '#0c4a3e' : 'rgba(12,74,62,0.08)'}`,
                    borderRadius: '10px',
                    padding: '9px 6px',
                    textAlign: 'center',
                    opacity: med.timing.night ? 1 : 0.55,
                  }}
                >
                  <div style={{ fontSize: '17px' }}>🌙</div>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#004540' }}>{t('nightWord')}</div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>{med.timing.night ? t('oneTab') : '—'}</div>
                </div>
              </div>

              <div style={{ background: '#faf8f3', padding: '9px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 700, color: '#0c4a3e' }}>
                🍽️ {mealText}
              </div>

              <p style={{ fontSize: '14px', color: '#004540', lineHeight: 1.45, flex: 1 }}>
                {spokenText}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(12,74,62,0.08)', gap: '10px' }}>
                <button
                  type="button"
                  className="sv-btn-secondary"
                  style={{ padding: '7px 12px', fontSize: '12.5px' }}
                  onClick={() => speak(spokenText, language)}
                >
                  🔊 {t('listenBtn')} ({langMeta.short})
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderOn}
                  onClick={() => toggleReminder(idx, med)}
                  style={{
                    background: reminderOn ? '#0c4a3e' : '#f5f2ea',
                    color: reminderOn ? '#fff' : '#004540',
                    border: 0,
                    borderRadius: '999px',
                    padding: '7px 13px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{reminderOn ? `🔔 ${t('reminderOn')}` : `🔕 ${t('reminderOff')}`}</span>
                </button>
              </div>
            </MotionCard>
          );
        })}
      </div>
    </ModuleShell>
  );
}
