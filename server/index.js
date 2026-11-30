import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import { redFlagGuard } from './redFlagGuard.js';
import { INITIAL_QUEUE, NAV_ROUTES, RX_PRESETS } from './data.js';
import { briefsCollection, databaseStatus, initDatabase, nextToken, patientsCollection } from './database.js';
import { askNemotron, jsonFromModel, providerStatus, synthesizeSpeech, transcribeAudio } from './providers.js';

try {
  if (typeof process.loadEnvFile === 'function' && fs.existsSync('.env')) {
    process.loadEnvFile('.env');
  }
} catch {
  // Ignore if already loaded via --env-file-if-exists=.env or missing
}

await initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3001);
const queueStore = new Map(Object.entries(INITIAL_QUEUE));
let nextTokenCounter = 205;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.disable('x-powered-by');
if (fs.existsSync('dist')) {
  app.use(express.static('dist'));
}

function inferDepartment(text = '') {
  const lower = text.toLowerCase();
  if (/heart|bp|palpitation|cardio|blood pressure/.test(lower)) {
    return { department: 'Cardiology', room: 'Room 108, 1st Floor', doctor: 'Dr. Vikram Sethi' };
  }
  if (/bone|knee|joint|ortho|back pain|ghutne|kamar/.test(lower)) {
    return { department: 'Orthopaedics', room: 'Room 312, 3rd Floor', doctor: 'Dr. Meera Nair' };
  }
  if (/child|baby|bacha|pediatric|vaccination/.test(lower)) {
    return { department: 'Paediatrics', room: 'Room 102, 1st Floor', doctor: 'Dr. Kavita Iyer' };
  }
  return { department: 'General Medicine', room: 'Room 204, 2nd Floor', doctor: 'Dr. Ananya Rao' };
}

function cleanText(value, max = 4000) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function localBriefFallback(transcript = '', existing = INITIAL_QUEUE['OP-204'], history = '') {
  const durMatch = transcript.match(/(\d+\s*(?:days?|din|rojulu|naal|dinagalu|weeks?|months?))/i);
  const duration = durMatch
    ? durMatch[1].replace(/dinagalu|rojulu|naal|din/i, 'days')
    : '3 days';

  let chiefComplaint = transcript.trim() || existing.complaint;
  if (/bukhar|fever|jwaram|kaichal|jvara/i.test(transcript) && /khansi|cough|daggu|irumal|kemmu/i.test(transcript)) {
    chiefComplaint = 'Persistent mild fever with dry cough and evening fatigue';
  } else if (/pet\s*dard|stomach|kadupu|vayiru|hotte|acidity/i.test(transcript)) {
    chiefComplaint = 'Abdominal discomfort and mild acidity after meals';
  } else if (/ghutne|knee|joint|back|kamar/i.test(transcript)) {
    chiefComplaint = 'Localized joint / lower back pain affecting mobility';
  }

  return {
    chiefComplaint,
    duration,
    medicalHistory: history.trim() || existing.history || 'Type 2 Diabetes (Metformin 500mg), Mild Hypertension; no known drug allergies',
  };
}

function localTranslateFallback(text, direction, targetLanguage) {
  const lower = text.toLowerCase();
  if (direction === 'patient-to-doctor') {
    if (lower.includes('bukhar') || lower.includes('sugar')) {
      return 'I had my fasting blood sugar checked this morning and have had a mild fever for 3 days.';
    }
    if (lower.includes('tablet') || lower.includes('goli') || lower.includes('tinnaka')) {
      return 'Should I take this medicine before or after meals?';
    }
    if (lower.includes('blood') || lower.includes('test')) {
      return 'When should I come for this blood test, and do I need to be fasting?';
    }
    return `Translated patient message: ${text}`;
  }
  const prefixByLang = {
    'hi-IN': 'डॉक्टर का संदेश: ',
    'te-IN': 'డాక్టర్ సూచన: ',
    'ta-IN': 'மருத்துவர் அறிவுரை: ',
    'kn-IN': 'ವೈದ್ಯರ ಸೂಚನೆ: ',
    'en-IN': 'Doctor instruction: ',
  };
  return `${prefixByLang[targetLanguage] || prefixByLang['en-IN']}${text}`;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'SwasthyaVaani Voice API',
    mode: Object.values(providerStatus()).some(Boolean) ? 'configured' : 'offline-fallback',
    providers: providerStatus(),
    database: databaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/voice/transcribe', express.raw({ type: '*/*', limit: '8mb' }), async (req, res, next) => {
  try {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ ok: false, error: 'Audio recording is empty.' });
    }
    const language = cleanText(req.query.language, 12) || 'unknown';
    const result = await transcribeAudio(req.body, req.get('content-type'), language);
    if (!result.configured) return res.status(503).json({ ok: false, error: 'Sarvam API key is not set.' });
    res.json({ ok: true, ...result });
  } catch (error) { next(error); }
});

app.post('/api/voice/speak', async (req, res, next) => {
  try {
    const text = cleanText(req.body?.text, 2500);
    if (!text) return res.status(400).json({ ok: false, error: 'Text is required.' });
    const audio = await synthesizeSpeech(text, cleanText(req.body?.language, 12) || 'en-IN');
    if (!audio) return res.status(503).json({ ok: false, error: 'Sarvam API key is not set.' });
    res.json({ ok: true, audio, format: 'wav' });
  } catch (error) { next(error); }
});

app.post('/api/op/register', async (req, res, next) => {
  try {
    const transcript = cleanText(req.body?.transcript);
    const patientName = cleanText(req.body?.patientName, 100);
    const age = Number(req.body?.age);
    const language = cleanText(req.body?.language, 12) || 'hi-IN';
    let token = null;
    try {
      token = await nextToken();
    } catch {
      token = null;
    }
    if (!token) token = `OP-${nextTokenCounter++}`;

    const routed = inferDepartment(transcript);
    const nameMatch = transcript.match(/(?:naam|name|peru|my name is|main)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i);
    const ageMatch = transcript.match(/\b(\d{1,2})\s*(?:years?|yrs?|saal|age|vayasu)?\b/i);
    const record = {
      token,
      patientName: patientName || (nameMatch ? nameMatch[1] : 'Lakshmi Devi'),
      age: Number.isInteger(age) && age > 0 && age < 125 ? age : (ageMatch ? Number(ageMatch[1]) : 48),
      ...routed,
      queueAhead: Math.floor(Math.random() * 4) + 2,
      waitMinutes: Math.floor(Math.random() * 10) + 8,
      language,
      complaint: transcript || 'Fever and body ache since yesterday',
      createdAt: new Date().toISOString(),
    };
    queueStore.set(token, record);
    const patients = patientsCollection();
    if (patients) {
      await patients.insertOne({ ...record }).catch((err) => console.warn('Mongo insert patient skipped:', err.message));
    }
    res.json({ ok: true, record });
  } catch (error) { next(error); }
});

app.get('/api/queue/:token', async (req, res, next) => {
  try {
    const token = String(req.params.token || 'OP-204').toUpperCase();
    const record =
      (await patientsCollection()?.findOne({ token }, { projection: { _id: 0 } }).catch(() => null)) ||
      queueStore.get(token);
    if (!record) return res.status(404).json({ ok: false, error: `Token ${token} not found` });
    res.json({ ok: true, record });
  } catch (error) { next(error); }
});

app.get('/api/nav/route', (req, res) => {
  const to = String(req.query.to || 'room-204').toLowerCase();
  res.json({ ok: true, route: NAV_ROUTES[to] || NAV_ROUTES['room-204'] });
});

app.post('/api/triage/assess', async (req, res) => {
  const symptomText = cleanText(req.body?.symptomText);
  const language = cleanText(req.body?.language, 12) || 'en-IN';

  // Mandatory deterministic red-flag check runs BEFORE any AI/guidance logic
  const guardResult = redFlagGuard(symptomText);
  if (guardResult.isEmergency) {
    return res.json({
      ok: true,
      disclaimer: 'Not a medical diagnosis',
      emergency: true,
      ...guardResult,
      localizedMessage: guardResult.alertMessages[language] || guardResult.alertMessages['en-IN'],
    });
  }

  const lower = symptomText.toLowerCase();
  let category = 'General Mild Symptoms';
  let guidance = [
    'Stay well hydrated with warm water, ORS, or clear fluids.',
    'Rest and avoid strenuous activity while you are unwell.',
    'If symptoms persist beyond 48 hours or worsen, keep your OP consultation.',
  ];
  let otcNote = 'Common OTC option: Ask your clinician or pharmacist before taking fever/pain medication.';
  if (/cold|sardi|zukam|nose|throat|gala|jalubu/.test(lower)) {
    category = 'Mild Upper Respiratory / Cold';
    guidance = [
      'Inhale warm steam and sip warm fluids for throat comfort.',
      'Monitor how you feel over the next 24–48 hours.',
      'Seek urgent care if breathing difficulty or high fever develops.',
    ];
  } else if (/cough|khansi|daggu|irumal|kemmu/.test(lower)) {
    category = 'Mild Cough';
    guidance = [
      'Drink warm fluids and rest adequately.',
      'Avoid smoke and dust where possible.',
      'Consult a clinician if cough lasts more than 5 days or worsens.',
    ];
  } else if (/headache|sir dard|tala noppi|migraine|thala vali/.test(lower)) {
    category = 'Mild Headache / Fatigue';
    guidance = [
      'Rest somewhere quiet and drink water.',
      'Check if heat exposure or a missed meal may be contributing.',
      'Seek urgent care for sudden severe headache, confusion, or vision changes.',
    ];
  }

  res.json({
    ok: true,
    disclaimer: 'Not a medical diagnosis',
    emergency: false,
    category,
    guidance,
    otcNote,
    language,
  });
});

app.post('/api/brief/generate', async (req, res, next) => {
  try {
    const transcript = cleanText(req.body?.transcript);
    const token = cleanText(req.body?.token, 24) || 'OP-204';
    const history = cleanText(req.body?.history, 1000);
    const existing =
      (await patientsCollection()?.findOne({ token }, { projection: { _id: 0 } }).catch(() => null)) ||
      queueStore.get(token) ||
      INITIAL_QUEUE['OP-204'];

    let modelText = null;
    try {
      modelText = await askNemotron(
        'You create concise clinician-facing intake summaries in clear English from patient-reported text. Do not diagnose, prescribe, infer facts, or add unsupported details. Return only a JSON object with keys: chiefComplaint, duration, medicalHistory.',
        JSON.stringify({ transcript: transcript || existing.complaint, medicalHistory: history || existing.history || '' }),
        280,
      );
    } catch (providerErr) {
      console.warn('Nemotron brief fallback:', providerErr.message);
    }

    const aiBrief = jsonFromModel(modelText);
    const fallback = localBriefFallback(transcript, existing, history);

    const structuredBrief = {
      token: existing.token,
      patientName: existing.patientName,
      age: existing.age,
      department: existing.department,
      doctor: existing.doctor,
      chiefComplaint: cleanText(aiBrief?.chiefComplaint, 600) || fallback.chiefComplaint,
      duration: cleanText(aiBrief?.duration, 100) || fallback.duration,
      medicalHistory: cleanText(aiBrief?.medicalHistory, 1000) || fallback.medicalHistory,
      rawTranscript: transcript,
      generatedAt: new Date().toISOString(),
      generatedBy: aiBrief ? 'nemotron' : 'local-fallback',
    };

    const collection = briefsCollection();
    if (collection) {
      await collection.insertOne({ ...structuredBrief }).catch((err) => console.warn('Mongo insert brief skipped:', err.message));
    }
    res.json({ ok: true, brief: structuredBrief });
  } catch (error) { next(error); }
});

const TRANSLATE_LANGUAGE_NAMES = {
  'en-IN': 'English',
  'hi-IN': 'Hindi (in Devanagari script)',
  'te-IN': 'Telugu (in Telugu script)',
  'ta-IN': 'Tamil (in Tamil script)',
  'kn-IN': 'Kannada (in Kannada script)',
};

app.post('/api/translate', async (req, res, next) => {
  try {
    const text = cleanText(req.body?.text);
    const direction = req.body?.direction === 'doctor-to-patient' ? 'doctor-to-patient' : 'patient-to-doctor';
    const targetLanguage = cleanText(req.body?.targetLanguage, 12) || (direction === 'patient-to-doctor' ? 'en-IN' : 'hi-IN');
    if (!text) return res.status(400).json({ ok: false, error: 'Text is required.' });

    const targetLabel = TRANSLATE_LANGUAGE_NAMES[targetLanguage] || targetLanguage;
    let translatedText = null;
    try {
      translatedText = await askNemotron(
        `Translate the speaker's hospital message faithfully into ${targetLabel}. Preserve medical accuracy and patient meaning. Do not add medical advice, notes, or commentary. Return only the translated text in ${targetLabel}.`,
        text,
        350,
      );
    } catch (providerErr) {
      console.warn('Nemotron translate fallback:', providerErr.message);
    }

    const localText = localTranslateFallback(text, direction, targetLanguage);
    res.json({
      ok: true,
      translatedText: translatedText || localText,
      translatedBy: translatedText ? 'nemotron' : 'local-fallback',
    });
  } catch (error) { next(error); }
});

app.post('/api/rx/explain', (req, res) => {
  const preset = cleanText(req.body?.preset, 30) || 'viral';
  const language = cleanText(req.body?.language, 12) || 'hi-IN';
  const uploadedFileName = cleanText(req.body?.uploadedFileName, 200);
  const rx = RX_PRESETS[preset] || RX_PRESETS.viral;
  const medicines = rx.medicines.map((med) => ({
    ...med,
    localizedExplanation: med.spoken[language] || med.spoken['en-IN'],
  }));
  res.json({ ok: true, prescription: { ...rx, uploadedFileName: uploadedFileName || null, medicines } });
});

app.use((error, _req, res, _next) => {
  console.error(error.message, error.detail || '');
  const status = error.status && error.status < 500 ? error.status : 502;
  res.status(status).json({
    ok: false,
    error: 'A backend service could not complete the request.',
    detail: process.env.NODE_ENV === 'production' ? undefined : error.message,
  });
});

app.get('*path', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'API route not found' });
  }
  if (fs.existsSync('dist/index.html')) {
    return res.sendFile('index.html', { root: 'dist' });
  }
  return res.status(404).send('Frontend build not found — use Vite dev server on http://localhost:5173/');
});

export const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`SwasthyaVaani Express API listening on port ${PORT}`);
});
