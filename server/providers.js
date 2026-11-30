const SARVAM_URL = 'https://api.sarvam.ai';
const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

function normalizeKey(raw = '') {
  return String(raw || '').trim();
}

function normalizeBearerToken(raw = '') {
  return normalizeKey(raw).replace(/^bearer\s+/i, '');
}

export function providerStatus() {
  return {
    sarvamSpeech: Boolean(normalizeKey(process.env.SARVAM_API_KEY)),
    nemotron: Boolean(normalizeBearerToken(process.env.NVIDIA_API_KEY)),
  };
}

async function providerError(response, provider) {
  const detail = await response.text().catch(() => '');
  const error = new Error(`${provider} request failed (${response.status})`);
  error.status = response.status;
  error.detail = detail.slice(0, 500);
  return error;
}

function sanitizeAudioMime(mimeType = '') {
  const base = String(mimeType || '').split(';')[0].trim().toLowerCase();
  if (!base || base === 'application/octet-stream') return 'audio/webm';
  if (base === 'audio/x-wav' || base === 'audio/wave') return 'audio/wav';
  if (base === 'audio/x-m4a') return 'audio/mp4';
  if (base === 'audio/x-aac') return 'audio/aac';
  if (base === 'audio/x-flac') return 'audio/flac';
  if (base === 'audio/x-mpeg-3' || base === 'audio/x-mp3' || base === 'audio/mpeg3') return 'audio/mpeg';
  return base;
}

function extensionForMime(baseMime) {
  if (baseMime.includes('wav')) return 'wav';
  if (baseMime.includes('ogg') || baseMime.includes('opus')) return 'ogg';
  if (baseMime.includes('mp4') || baseMime.includes('m4a')) return 'mp4';
  if (baseMime.includes('mpeg') || baseMime.includes('mp3')) return 'mp3';
  if (baseMime.includes('flac')) return 'flac';
  if (baseMime.includes('aac')) return 'aac';
  return 'webm';
}

export async function transcribeAudio(audio, mimeType, language) {
  const key = normalizeKey(process.env.SARVAM_API_KEY);
  if (!key) return { configured: false, transcript: '' };
  const cleanMime = sanitizeAudioMime(mimeType);
  const ext = extensionForMime(cleanMime);
  const form = new FormData();
  form.append('file', new Blob([audio], { type: cleanMime }), `recording.${ext}`);
  form.append('model', process.env.SARVAM_STT_MODEL || 'saaras:v4');
  form.append('language_code', language || 'unknown');
  form.append('mode', 'transcribe');
  const response = await fetch(`${SARVAM_URL}/speech-to-text`, {
    method: 'POST',
    headers: { 'api-subscription-key': key },
    body: form,
    signal: AbortSignal.timeout(35000),
  });
  if (!response.ok) throw await providerError(response, 'Sarvam speech-to-text');
  const result = await response.json();
  return { configured: true, transcript: result.transcript || '', language: result.language_code || language };
}

export async function synthesizeSpeech(text, language) {
  const key = normalizeKey(process.env.SARVAM_API_KEY);
  if (!key) return null;
  const response = await fetch(`${SARVAM_URL}/text-to-speech`, {
    method: 'POST',
    headers: { 'api-subscription-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: String(text).slice(0, 2500),
      target_language_code: language || 'en-IN',
      language_code: language || 'en-IN',
      model: process.env.SARVAM_TTS_MODEL || 'bulbul:v3',
      speaker: process.env.SARVAM_TTS_SPEAKER || 'shubh',
      output_audio_codec: 'wav',
    }),
    signal: AbortSignal.timeout(35000),
  });
  if (!response.ok) throw await providerError(response, 'Sarvam text-to-speech');
  const result = await response.json();
  if (!result.audios?.[0]) throw new Error('Sarvam returned no speech audio');
  return result.audios[0];
}

export async function askNemotron(system, prompt, maxTokens = 500) {
  const key = normalizeBearerToken(process.env.NVIDIA_API_KEY);
  if (!key) return null;
  const response = await fetch(process.env.NVIDIA_API_URL || NVIDIA_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-bolt-e4b',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
      max_tokens: maxTokens,
      stream: false,
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw await providerError(response, 'Nemotron');
  const result = await response.json();
  return result.choices?.[0]?.message?.content?.trim() || null;
}

export function jsonFromModel(text) {
  if (!text) return null;
  const clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  try { return JSON.parse(clean); } catch { /* tolerate a short preamble */ }
  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try { return JSON.parse(clean.slice(start, end + 1)); } catch { return null; }
}
