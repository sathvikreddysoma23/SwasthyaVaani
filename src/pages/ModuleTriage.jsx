import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ModuleShell from '../components/ModuleShell';
import { usePatient } from '../context/PatientContext';
import { clientRedFlagCheck } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

const MINOR_CHIPS = [
  { label: 'Mild Fever (99.8°F)', text: 'I have mild fever and tiredness since yesterday' },
  { label: 'Cold & Sore Throat', text: 'I have a runny nose, cold and mild throat irritation' },
  { label: 'Dry Cough (3 days)', text: 'Mujhe 3 din se halki sookhi khansi hai' },
];

const RED_FLAG_CHIPS = [
  { label: '🚨 Chest Pain', text: 'I have severe chest pain' },
  { label: '🚨 Seene Mein Dard', text: 'Mujhe seene mein dard aur ghabrahat ho rahi hai' },
  { label: '🚨 Gunde Noppi', text: 'Naku gunde noppi ga undi' },
  { label: "🚨 Can't Breathe", text: "I can't breathe properly and feel severe dizziness" },
];

export default function ModuleTriage() {
  const { language, emergencyTrigger, setEmergencyTrigger } = usePatient();
  const { speak } = useVoiceEngine(language);
  const [symptomInput, setSymptomInput] = useState('');
  const [assessment, setAssessment] = useState(null);

  const runAssessment = async (text) => {
    setSymptomInput(text);
    const localFlag = clientRedFlagCheck(text);

    try {
      const res = await fetch('/api/triage/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptomText: text, language }),
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      setAssessment(data);
      if (data.emergency) {
        speak(data.localizedMessage, language);
      } else {
        speak(`${data.category}. ${data.guidance[0]}`, language);
      }
      return;
    } catch {
      if (localFlag) {
        const emergencyPayload = {
          disclaimer: 'Not a medical diagnosis',
          emergency: true,
          matchedFlags: ['Red-Flag Symptom Detected'],
          destination: { wing: 'Wing A — Ground Floor', room: 'Emergency & Casualty Desk (Bay 1)' },
          localizedMessage:
            'EMERGENCY ALERT: Possible red-flag symptoms detected. Do NOT wait in the OP queue. Proceed immediately to Wing A Ground Floor Emergency Desk.',
        };
        setAssessment(emergencyPayload);
        speak(emergencyPayload.localizedMessage, language);
      } else {
        const safePayload = {
          disclaimer: 'Not a medical diagnosis',
          emergency: false,
          category: 'Mild Non-Emergency Symptoms',
          guidance: [
            'Rest in a comfortable place and drink warm fluids or ORS regularly.',
            'Monitor temperature every 4 hours; seek urgent care if fever crosses 102°F.',
            'Keep your scheduled OP-204 visit with Dr. Ananya Rao for full evaluation.',
          ],
          otcNote: 'Common OTC option: Paracetamol 500–650 mg after food if temperature > 100°F.',
        };
        setAssessment(safePayload);
        speak(safePayload.guidance[0], language);
      }
    }
  };

  useEffect(() => {
    if (emergencyTrigger?.phrase) {
      runAssessment(emergencyTrigger.phrase);
      setEmergencyTrigger(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emergencyTrigger]);

  const isEmergency = Boolean(assessment?.emergency);

  return (
    <ModuleShell
      activeModuleId="triage"
      simulatedChips={[...MINOR_CHIPS.slice(0, 2), ...RED_FLAG_CHIPS.slice(0, 2)]}
      onVoiceTranscript={runAssessment}
    >
      <div className="sv-workspace-header" style={{ marginBottom: '16px' }}>
        <div>
          <span className="sv-eyebrow">Safety-First Screening</span>
          <h1 className="sv-page-title">Preliminary Voice Triage &amp; Red-Flag Override</h1>
        </div>
        <span
          style={{
            background: '#fff3cd',
            border: '1px solid #f2a93b',
            borderRadius: '999px',
            color: '#5c3c00',
            padding: '7px 14px',
            fontSize: '12.5px',
            fontWeight: 700,
          }}
        >
          ⚠ Not a medical diagnosis · Red-Flag Guard Active
        </span>
      </div>

      {isEmergency ? (
        <div
          data-testid="emergency-override-screen"
          style={{
            background: '#b71c1c',
            color: '#fff',
            borderRadius: '16px',
            padding: '28px',
            boxShadow: '0 20px 50px rgba(183, 28, 28, 0.3)',
            border: '3px solid #ff8a80',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
            <span style={{ background: '#fff', color: '#b71c1c', padding: '5px 12px', borderRadius: '999px', fontWeight: 700, fontSize: '12.5px' }}>
              🚨 EMERGENCY OVERRIDE TRIGGERED
            </span>
            <span style={{ fontSize: '13.5px', fontWeight: 700 }}>
              Trigger: {assessment.matchedFlags?.join(', ') || 'Red-Flag Keyword'}
            </span>
          </div>

          <h2 style={{ fontSize: '30px', fontWeight: 700, marginBottom: '10px', lineHeight: 1.2 }}>
            DO NOT WAIT IN THE OP QUEUE — PROCEED TO WING A EMERGENCY
          </h2>
          <p style={{ fontSize: '17px', lineHeight: 1.45, marginBottom: '20px' }}>
            {assessment.localizedMessage}
          </p>

          <div style={{ background: 'rgba(0,0,0,0.22)', padding: '16px', borderRadius: '12px', marginBottom: '20px' }}>
            <div style={{ fontSize: '12px', color: '#ffd180', fontWeight: 700 }}>PRIORITY ROUTING</div>
            <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px' }}>
              {assessment.destination?.wing || 'Wing A — Ground Floor'} · {assessment.destination?.room || 'Emergency & Casualty Desk (Bay 1)'}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <Link
              to="/module/navigation?to=emergency"
              style={{
                background: '#fff',
                color: '#b71c1c',
                padding: '12px 20px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '15px',
              }}
            >
              Navigate to Wing A Emergency →
            </Link>
            <button
              type="button"
              onClick={() => speak(assessment.localizedMessage, language)}
              style={{
                background: '#ffa737',
                color: '#004540',
                border: 0,
                padding: '12px 18px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '15px',
              }}
            >
              🔊 Replay Emergency Warning
            </button>
            <button
              type="button"
              onClick={() => setAssessment(null)}
              style={{
                background: 'transparent',
                color: '#fff',
                border: '1.5px solid rgba(255,255,255,0.6)',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '14px',
              }}
            >
              Clear Alert &amp; Re-test
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
          <section className="sv-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '14.5px', color: '#4c7068', lineHeight: 1.45 }}>
              Describe how you feel in any language. Minor issues get safe self-care guidance; red-flag phrases
              immediately escalate to Wing A Emergency.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (symptomInput.trim()) runAssessment(symptomInput.trim());
              }}
              style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}
            >
              <input
                type="text"
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
                placeholder="Speak or enter symptom (e.g. mild fever, seene mein dard)..."
                style={{
                  flex: 1,
                  minWidth: '210px',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid rgba(12, 74, 62, 0.18)',
                  fontSize: '14.5px',
                }}
              />
              <button type="submit" className="sv-btn-primary">
                Assess
              </button>
            </form>

            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0c4a3e', marginBottom: '8px', letterSpacing: '0.05em' }}>
                MINOR SYMPTOMS (SAFE GUIDANCE)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {MINOR_CHIPS.map((c) => (
                  <button key={c.label} type="button" className="sv-workspace-chip" onClick={() => runAssessment(c.text)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#b71c1c', marginBottom: '8px', letterSpacing: '0.05em' }}>
                RED-FLAG PHRASES (EMERGENCY OVERRIDE)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {RED_FLAG_CHIPS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => runAssessment(c.text)}
                    style={{
                      background: '#fdeaea',
                      border: '1px solid #d34c4a',
                      color: '#b71c1c',
                      borderRadius: '999px',
                      fontSize: '13px',
                      fontWeight: 700,
                      padding: '7px 13px',
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="sv-card" style={{ background: '#faf8f3' }}>
            <span className="sv-eyebrow">Screening Output</span>
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '14px', color: '#004540' }}>
              Triage Guidance
            </h2>
            {assessment ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#d98617', textTransform: 'uppercase' }}>
                  {assessment.category} · {assessment.disclaimer}
                </div>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {assessment.guidance?.map((g, idx) => (
                    <li
                      key={idx}
                      style={{
                        background: '#fff',
                        padding: '12px 14px',
                        borderRadius: '10px',
                        borderLeft: '4px solid #0c4a3e',
                        fontSize: '14.5px',
                        lineHeight: 1.4,
                      }}
                    >
                      {g}
                    </li>
                  ))}
                </ul>
                <div style={{ background: '#d9edd4', padding: '12px 14px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 700, color: '#004540' }}>
                  {assessment.otcNote}
                </div>
              </div>
            ) : (
              <p style={{ color: '#4c7068', fontSize: '14.5px', lineHeight: 1.5 }}>
                Select a symptom chip or speak into the Voice Dock below to test home-care guidance or instant red-flag escalation.
              </p>
            )}
          </section>
        </div>
      )}
    </ModuleShell>
  );
}
