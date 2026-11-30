/**
 * Deterministic Red-Flag Emergency Guard.
 * Always executes BEFORE any AI / LLM / heuristic logic.
 */
const RED_FLAG_RULES = [
  { pattern: /chest\s*pain|tightness\s*in\s*chest|crushing\s*chest/i, label: 'Chest Pain' },
  { pattern: /can'?t\s*breathe|cannot\s*breathe|unable\s*to\s*breathe|difficulty\s*breathing|shortness\s*of\s*breath|breathless/i, label: 'Severe Breathing Difficulty' },
  { pattern: /seene\s*(mein|me)\s*dard|chhati\s*(mein|me)\s*dard|dil\s*(mein|me)\s*dard|सीने\s*में\s*दर्द/i, label: 'Seene Mein Dard (Chest Pain)' },
  { pattern: /saans\s*(nahi|lene\s*mein\s*dikkat|ruk)|साँस\s*नहीं/i, label: 'Saans Nahi Aa Rahi (Breathing Distress)' },
  { pattern: /gunde\s*noppi|గుండె\s*నొప్పి|oopiri\s*(aag|raad|kashtam)|ఊపిరి/i, label: 'Gunde Noppi / Breathing Emergency' },
  { pattern: /nenju\s*vali|நெஞ்சு\s*வலி|moochu\s*(vida|thinara)|மூச்சு/i, label: 'Nenju Vali / Breathing Emergency' },
  { pattern: /ede\s*novu|ಎದೆ\s*ನೋವು|usiraata|ಉಸಿರಾಟ/i, label: 'Ede Novu / Breathing Emergency' },
  { pattern: /severe\s*dizziness|faint(ing|ed)|unconscious|collapsed|behosh|chakkar\s*gir/i, label: 'Severe Dizziness / Syncope' },
  { pattern: /heavy\s*bleeding|uncontrolled\s*bleeding|stroke|slurred\s*speech|face\s*droop|heart\s*attack|sos/i, label: 'Acute Medical Emergency' },
];

export function redFlagGuard(inputText = '') {
  const normalized = String(inputText || '').trim();
  const matched = [];

  for (const rule of RED_FLAG_RULES) {
    if (rule.pattern.test(normalized)) {
      matched.push(rule.label);
    }
  }

  if (matched.length > 0) {
    return {
      isEmergency: true,
      matchedFlags: matched,
      action: 'IMMEDIATE_EMERGENCY_ESCALATION',
      destination: {
        wing: 'Wing A — Ground Floor',
        room: 'Emergency & Casualty Desk (Bay 1)',
        etaWalk: '2 mins via Main Atrium',
      },
      alertMessages: {
        'en-IN':
          'EMERGENCY ALERT: Possible red-flag symptoms detected. Do NOT wait in the OP queue. Proceed immediately to Wing A Ground Floor Emergency Desk or call 1800-204-8226.',
        'hi-IN':
          'आपातकालीन चेतावनी: गंभीर लक्षण पाए गए हैं। कृपया ओपीडी लाइन में न रुकें। तुरंत विंग A ग्राउंड फ्लोर इमरजेंसी डेस्क पर जाएं।',
        'te-IN':
          'అత్యవసర హెచ్చరిక: ప్రమాదకర లక్షణాలు గుర్తించబడ్డాయి. దయచేసి ఓపీ క్యూలో ఆగవద్దు. వెంటనే వింగ్ A గ్రౌండ్ ఫ్లోర్ ఎమర్జెన్సీ డెస్క్‌కు వెళ్లండి.',
        'ta-IN':
          'அவசர எச்சரிக்கை: தீவிர அறிகுறிகள் கண்டறியப்பட்டுள்ளன. ஓபி வரிசையில் காத்திருக்க வேண்டாம். உடனடியாக விங் A தரைத்தள அவசர பிரிவுக்கு செல்லவும்.',
        'kn-IN':
          'ತುರ್ತು ಎಚ್ಚರಿಕೆ: ಗಂಭೀರ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ. ದಯವಿಟ್ಟು ಓಪಿ ಸಾಲಿನಲ್ಲಿ ಕಾಯಬೇಡಿ. ತಕ್ಷಣ ವಿಂಗ್ A ನೆಲಮಹಡಿ ಎಮರ್ಜೆನ್ಸಿ ಡೆಸ್ಕ್‌ಗೆ ತೆರಳಿ.',
      },
    };
  }

  return {
    isEmergency: false,
    matchedFlags: [],
  };
}
