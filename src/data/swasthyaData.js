export const LANGUAGES = [
  { code: 'en-IN', short: 'EN', name: 'English', greeting: 'Welcome to SwasthyaVaani. Speak freely in your own voice.' },
  { code: 'hi-IN', short: 'हि', name: 'हिन्दी', greeting: 'स्वास्थ्यवाणी में आपका स्वागत है। अपनी भाषा में खुलकर बोलें।' },
  { code: 'te-IN', short: 'తె', name: 'తెలుగు', greeting: 'స్వాస్థ్యవాణికి స్వాగతం. మీ సొంత భాషలో స్వేచ్ఛగా మాట్లాడండి.' },
  { code: 'ta-IN', short: 'த', name: 'தமிழ்', greeting: 'ஸ்வாஸ்த்யவாணிக்கு வரவேற்கிறோம். உங்கள் மொழியில் இயல்பாகப் பேசுங்கள்.' },
  { code: 'kn-IN', short: 'ಕ', name: 'ಕನ್ನಡ', greeting: 'ಸ್ವಾಸ್ಥ್ಯವಾಣಿಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿ.' },
];

export const MODULES = [
  {
    id: 'navigation',
    path: '/module/navigation',
    title: 'Voice-Guided Indoor Navigation',
    shortTitle: 'Indoor Navigation',
    summary:
      'Step-by-step spoken directions and an interactive multi-wing hospital floor map from Reception and lifts straight to Room 204, Cardiology Lab, Billing, or Pharmacy.',
    cta: 'Open Navigation',
    tone: '#145A4D',
  },
  {
    id: 'triage',
    path: '/module/triage',
    title: 'Preliminary Voice Triage & Red-Flag Escalation',
    shortTitle: 'Triage & Red-Flag SOS',
    summary:
      'Safe guidance for minor ailments alongside a deterministic Red-Flag Emergency Guard that instantly spots chest pain or breathing distress and routes to Wing A.',
    cta: 'Open Voice Triage',
    tone: '#1A6858',
  },
  {
    id: 'brief',
    path: '/module/brief',
    title: 'Pre-Visit Symptom Intake & Doctor Brief',
    shortTitle: 'Pre-Visit Doctor Brief',
    summary:
      'Converts regional or code-switched voice symptom descriptions into a crisp, 3-bullet English clinical brief synced directly to your visit before cabin entry.',
    cta: 'Open Doctor Brief',
    tone: '#0C4A3E',
  },
  {
    id: 'translator',
    path: '/module/translator',
    title: 'Real-Time Two-Way Clinical Translator',
    shortTitle: 'Two-Way Translator',
    summary:
      'Split-screen consultation desk translating regional patient speech into English for the doctor and clinical advice back into natural spoken regional audio.',
    cta: 'Open Live Translator',
    tone: '#145A4D',
  },
  {
    id: 'prescription',
    path: '/module/prescription',
    title: 'Voice Prescription Explainer & Dosage Reminders',
    shortTitle: 'Rx Explainer & Reminders',
    summary:
      'Turns complex handwritten prescriptions into clear Morning, Afternoon, and Night meal cards with native-language audio explanations and one-tap voice reminders.',
    cta: 'Open Rx Explainer',
    tone: '#1A6858',
  },
];

export const IMPACT_STATS = [
  {
    value: 89,
    suffix: '%',
    label: 'Non-English speakers empowered across multi-specialty OPDs',
    cardVariant: 'amber',
  },
  {
    value: 40,
    suffix: '%',
    label: 'Faster entry-to-doctor flow with voice OP tokens & pre-visit briefs',
    cardVariant: 'teal',
  },
  {
    value: 100,
    suffix: '%',
    label: 'Deterministic red-flag emergency detection before queue wait',
    cardVariant: 'red',
  },
  {
    value: 85,
    suffix: '%+',
    label: '48-hour dosage recall with spoken native-language Rx reminders',
    cardVariant: 'teal',
  },
];

export const INSIGHTS_ARTICLES = [
  {
    id: 'language-gap',
    tag: 'OPD Accessibility',
    title: 'Closing the 89% Language Gap Across India’s 4B+ Annual OPD Visits',
    excerpt:
      'Why regional-language, rural, and elderly patients rely on relatives or guesswork at English hospital desks—and how voice-first triage restores independence.',
    readTime: '4 min read',
    body: [
      'Over 89% of Indians prefer communicating in regional languages rather than English, yet hospital intake desks, directional signage, and outpatient forms across major multi-specialty hospitals remain overwhelmingly English-first.',
      'For first-time visitors, senior citizens, and daily-wage families travelling from district towns, a routine 15-minute consultation often turns into hours of confusion between registration counters, billing desks, and diagnostic wings.',
      'SwasthyaVaani removes every reading barrier at the hospital entrance: patients speak naturally in Hindi, Telugu, Tamil, Kannada, Hinglish, or English while the system generates structured tokens, spoken wayfinding, and doctor-ready English briefs.',
    ],
  },
  {
    id: 'red-flag-safety',
    tag: 'Patient Safety',
    title: 'Why Deterministic Red-Flag Guards Must Preceded Generative AI in Hospital Triage',
    excerpt:
      'Preventing dangerous delays when chest pain or acute breathlessness appears in Hinglish, Tenglish, Tamil, or Kannada speech.',
    readTime: '3 min read',
    body: [
      'Waiting in a 45-minute OP queue with acute chest pain or respiratory distress is a preventable safety risk. Language barriers often mask urgency when patients describe symptoms using colloquial phrases such as "seene mein dard", "gunde noppi", or "nenju vali".',
      'SwasthyaVaani executes a deterministic multilingual Red-Flag Guard before any AI reasoning step. High-risk phrases immediately bypass routine OP advice, trigger an unmistakable high-contrast Emergency Desk alert, and play spoken Wing A navigation instructions.',
      'For mild symptoms like low-grade fever or seasonal cold, the module clearly states "Not a medical diagnosis" and shares supportive home-care guidance while preserving the scheduled OP consultation.',
    ],
  },
  {
    id: 'dosage-adherence',
    tag: 'Post-Visit Care',
    title: 'Raising 48-Hour Prescription Recall Above 85% With Meal-Anchored Voice Explanations',
    excerpt:
      'Handwritten abbreviations like OD, BD, and HS cause avoidable medication errors after discharge—voice playback fixes comprehension.',
    readTime: '5 min read',
    body: [
      'Even when a consultation succeeds, patients frequently leave the pharmacy holding strips marked "1-0-1", "BD", or "HS" in cramped handwriting—leading to skipped doses or double-dosing within 48 hours.',
      'SwasthyaVaani pairs visual Morning / Afternoon / Night meal icons with warm, slow-paced native-language audio explanations and one-tap voice reminder switches so patients and caregivers stay confident at home.',
    ],
  },
];

export const RAMESH_STORY_NARRATION = {
  'en-IN':
    'Hello, I am Ramesh Kumar, 54 years old. Earlier, entering a big multi-specialty hospital felt overwhelming because every form and signboard was in English. With SwasthyaVaani, I simply spoke in Hindi at the entrance, received token O P 204, followed the spoken directions straight to Room 204, and Dr. Ananya Rao already had my symptom brief ready. Before I left, SwasthyaVaani explained every tablet in my own voice.',
  'hi-IN':
    'नमस्ते, मैं 54 वर्षीय रमेश कुमार हूँ। पहले बड़े अस्पताल के अंग्रेज़ी फॉर्म और साइनबोर्ड देखकर घबराहट होती थी। स्वास्थ्यवाणी के साथ मैंने प्रवेश द्वार पर हिंदी में बात की, मुझे टोकन ओपी 204 मिला, आवाज़ के निर्देशों से मैं सीधे कमरा 204 पहुँचा, और डॉ. अनन्या राव के पास मेरा पूरा विवरण पहले से तैयार था।',
  'te-IN':
    'నమస్కారం, నా పేరు రమేష్ కుమార్, వయసు 54. ఇంతకు ముందు పెద్ద ఆసుపత్రిలో ఇంగ్లీష్ ఫారాలు చూసి భయమేసేది. స్వాస్థ్యవాణితో తెలుగులో మాట్లాడగానే నాకు ఓపీ 204 టోకెన్ వచ్చింది, వాయిస్ గైడ్‌తో రూమ్ 204కి సులభంగా చేరుకున్నాను.',
  'ta-IN':
    'வணக்கம், என் பெயர் ரமேஷ் குமார், வயது 54. முன்பு பெரிய மருத்துவமனையில் ஆங்கில படிவங்களைப் பார்த்து குழப்பம் ஏற்படும். ஸ்வாஸ்த்யவாணி மூலம் தமிழில் பேசியவுடன் ஓபி 204 டோக்கன் கிடைத்தது, குரல் வழிகாட்டியுடன் அறை 204க்குச் சென்றேன்.',
  'kn-IN':
    'ನಮಸ್ಕಾರ, ನನ್ನ ಹೆಸರು ರಮೇಶ್ ಕುಮಾರ್, ವಯಸ್ಸು 54. ಮೊದಲು ದೊಡ್ಡ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಇಂಗ್ಲಿಷ್ ಫಾರ್ಮ್‌ಗಳನ್ನು ನೋಡಿ ಗೊಂದಲವಾಗುತ್ತಿತ್ತು. ಸ್ವಾಸ್ಥ್ಯವಾಣಿಯಲ್ಲಿ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿದ ತಕ್ಷಣ ಓಪಿ 204 ಟೋಕನ್ ಸಿಕ್ಕಿತು, ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನದೊಂದಿಗೆ ರೂಮ್ 204ಕ್ಕೆ ಸುಲಭವಾಗಿ ತಲುಪಿದೆ.',
};

export const FLOOR_MAP_NODES = {
  reception: { id: 'reception', label: 'Reception Atrium', floor: 'Ground', x: 110, y: 270 },
  pharmacy: { id: 'pharmacy', label: '24/7 Pharmacy', floor: 'Ground', x: 255, y: 270 },
  billing: { id: 'billing', label: 'OP Billing Desk', floor: 'Ground', x: 400, y: 270 },
  emergency: { id: 'emergency', label: 'Wing A Emergency', floor: 'Ground (Wing A)', x: 110, y: 110 },
  'cardiology-lab': { id: 'cardiology-lab', label: 'Cardiology & ECG Lab', floor: '1st Floor', x: 295, y: 135 },
  lift: { id: 'lift', label: 'Central Lift B', floor: 'Core', x: 460, y: 185 },
  'room-204': { id: 'room-204', label: 'Room 204 (Gen. Medicine)', floor: '2nd Floor', x: 590, y: 80 },
};

export const FLOOR_MAP_PATHS = {
  'room-204': 'M 110 270 L 255 270 L 460 270 L 460 185 L 590 185 L 590 80',
  'cardiology-lab': 'M 110 270 L 110 190 L 295 190 L 295 135',
  billing: 'M 110 270 L 400 270',
  pharmacy: 'M 110 270 L 255 270',
  emergency: 'M 110 270 L 110 110',
};

export const LOCAL_NAV_FALLBACK = {
  'room-204': {
    id: 'room-204',
    label: 'Room 204 — General Medicine',
    floor: '2nd Floor, Wing B',
    estimatedWalk: '3 mins walk',
    steps: [
      'Start at Reception Desk (Ground Floor Atrium).',
      'Walk straight 20 metres past Pharmacy Counter toward Central Lift Lobby.',
      'Take Lift B up to the 2nd Floor.',
      'Turn right out of the lift — Room 204 (Dr. Ananya Rao) is the second door on your left.',
    ],
  },
  'cardiology-lab': {
    id: 'cardiology-lab',
    label: 'Cardiology & ECG Lab',
    floor: '1st Floor, Wing A',
    estimatedWalk: '2.5 mins walk',
    steps: [
      'Start at Reception Desk (Ground Floor Atrium).',
      'Turn left toward Wing A Corridor past the Blood Collection Desk.',
      'Take Staircase A or Lift A up to the 1st Floor.',
      'Cardiology & ECG Lab is straight ahead through the double glass doors.',
    ],
  },
  billing: {
    id: 'billing',
    label: 'OP Billing & Insurance Desk',
    floor: 'Ground Floor, East Hall',
    estimatedWalk: '1 min walk',
    steps: [
      'Start at Reception Desk (Ground Floor Atrium).',
      'Turn right along the main waiting hall.',
      'Counters 4 to 7 (Aarogyasri, CGHS & Cashless Billing) are directly in front of you.',
    ],
  },
  pharmacy: {
    id: 'pharmacy',
    label: '24/7 Hospital Pharmacy',
    floor: 'Ground Floor, Main Lobby',
    estimatedWalk: '45 secs walk',
    steps: [
      'Start at Reception Desk (Ground Floor Atrium).',
      'Walk forward 15 metres toward the East Exit.',
      'The 24/7 Pharmacy window is on your right beside the seating zone.',
    ],
  },
  emergency: {
    id: 'emergency',
    label: 'Wing A Emergency & Casualty',
    floor: 'Ground Floor, Wing A',
    estimatedWalk: '1.5 mins walk (Priority)',
    steps: [
      'Leave the OP waiting area immediately via the red floor strip.',
      'Follow the red Emergency directional arrows straight to Wing A.',
      'Enter Bay 1 — Triage Nurse and Casualty Doctor are on immediate standby.',
    ],
  },
};

export const LOCAL_RX_PRESETS = {
  viral: {
    id: 'viral',
    title: 'Viral Fever & Cough Rx',
    doctor: 'Dr. Ananya Rao (General Medicine)',
    date: 'Issued for Token OP-204',
    medicines: [
      {
        name: 'Paracetamol 650 mg (Dolo 650)',
        dosage: '1 tablet',
        frequency: 'Morning & Night',
        timing: { morning: true, afternoon: false, night: true, meal: 'After food' },
        duration: '3 days',
        purpose: 'Controls fever and body aches safely.',
        spoken: {
          'en-IN': 'Take one Paracetamol 650 tablet in the morning and one at night after eating food for three days.',
          'hi-IN': 'पैरासिटामोल 650 की एक गोली सुबह और एक गोली रात को खाना खाने के बाद तीन दिन तक लें।',
          'te-IN': 'పారాసెటమాల్ 650 ఒక టాబ్లెట్ ఉదయం మరియు రాత్రి భోజనం తర్వాత మూడు రోజుల పాటు వేసుకోండి.',
          'ta-IN': 'பாராசிட்டமால் 650 ஒரு மாத்திரை காலை மற்றும் இரவு உணவுக்குப் பிறகு மூன்று நாட்கள் எடுத்துக்கொள்ளுங்கள்.',
          'kn-IN': 'ಪ್ಯಾರಸಿಟಮಾಲ್ 650 ಒಂದು ಮಾತ್ರೆಯನ್ನು ಬೆಳಿಗ್ಗೆ ಮತ್ತು ರಾತ್ರಿ ಊಟದ ನಂತರ ಮೂರು ದಿನಗಳ ಕಾಲ ತೆಗೆದುಕೊಳ್ಳಿ.',
        },
      },
      {
        name: 'Cetirizine 10 mg',
        dosage: '1 tablet',
        frequency: 'Night only',
        timing: { morning: false, afternoon: false, night: true, meal: 'After dinner' },
        duration: '5 days',
        purpose: 'Relieves runny nose, sneezing, and throat irritation.',
        spoken: {
          'en-IN': 'Take one Cetirizine tablet at bedtime after dinner for five days.',
          'hi-IN': 'सिटिरीज़ीन की एक गोली रात को सोने से पहले खाना खाकर पाँच दिन तक लें।',
          'te-IN': 'సెటిరిజైన్ ఒక టాబ్లెట్ రాత్రి భోజనం తర్వాత నిద్రపోయే ముందు ఐదు రోజులు వేసుకోండి.',
          'ta-IN': 'செட்டிரிசைன் ஒரு மாத்திரை இரவு உணவுக்குப் பிறகு தூங்கும் முன் ஐந்து நாட்கள் எடுத்துக்கொள்ளுங்கள்.',
          'kn-IN': 'ಸೆಟಿರಿಜಿನ್ ಒಂದು ಮಾತ್ರೆಯನ್ನು ರಾತ್ರಿ ಊಟದ ನಂತರ ಮಲಗುವ ಮುನ್ನ ಐದು ದಿನ ತೆಗೆದುಕೊಳ್ಳಿ.',
        },
      },
      {
        name: 'Ambroxol + Guaifenesin Syrup',
        dosage: '10 ml (2 teaspoons)',
        frequency: 'Morning, Afternoon & Night',
        timing: { morning: true, afternoon: true, night: true, meal: 'After food' },
        duration: '5 days',
        purpose: 'Loosens chest phlegm and eases dry cough.',
        spoken: {
          'en-IN': 'Take 10 ml of cough syrup three times a day after meals for five days.',
          'hi-IN': 'खांसी की सिरप 10 एमएल दिन में तीन बार खाना खाने के बाद पाँच दिन तक लें।',
          'te-IN': 'దగ్గు సిరప్ 10 ఎంఎల్ రోజుకు మూడు సార్లు భోజనం తర్వాత ఐదు రోజులు తాగండి.',
          'ta-IN': 'இருமல் சிரப் 10 மிலி தினமும் மூன்று வேளை உணவுக்குப் பிறகு ஐந்து நாட்கள் குடிக்கவும்.',
          'kn-IN': 'ಕೆಮ್ಮಿನ ಸಿರಪ್ 10 ಎಂಎಲ್ ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ ಊಟದ ನಂತರ ಐದು ದಿನ ಕುಡಿಯಿರಿ.',
        },
      },
    ],
  },
  chronic: {
    id: 'chronic',
    title: 'BP & Diabetes Maintenance Rx',
    doctor: 'Dr. Ananya Rao (General Medicine)',
    date: 'Issued for Token OP-204',
    medicines: [
      {
        name: 'Metformin 500 mg SR',
        dosage: '1 tablet',
        frequency: 'Morning & Night',
        timing: { morning: true, afternoon: false, night: true, meal: 'With / After food' },
        duration: '30 days (Ongoing)',
        purpose: 'Keeps daily fasting and post-meal blood sugar steady.',
        spoken: {
          'en-IN': 'Take one Metformin 500 mg tablet after breakfast and one after dinner daily without skipping.',
          'hi-IN': 'मेटफॉर्मिन 500 की एक गोली रोज़ सुबह नाश्ते के बाद और एक रात को खाने के बाद नियमित रूप से लें।',
          'te-IN': 'మెట్‌ఫార్మిన్ 500 టాబ్లెట్ ప్రతిరోజూ ఉదయం అల్పాహారం తర్వాత మరియు రాత్రి భోజనం తర్వాత వేసుకోండి.',
          'ta-IN': 'மெட்ஃபார்மின் 500 மாத்திரையை தினமும் காலை மற்றும் இரவு உணவுக்குப் பிறகு தவறாமல் எடுத்துக்கொள்ளுங்கள்.',
          'kn-IN': 'ಮೆಟ್‌ಫಾರ್ಮಿನ್ 500 ಮಾತ್ರೆಯನ್ನು ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ಮತ್ತು ರಾತ್ರಿ ಊಟದ ನಂತರ ತಪ್ಪದೇ ತೆಗೆದುಕೊಳ್ಳಿ.',
        },
      },
      {
        name: 'Amlodipine 5 mg',
        dosage: '1 tablet',
        frequency: 'Morning only',
        timing: { morning: true, afternoon: false, night: false, meal: 'Before/After breakfast' },
        duration: '30 days (Ongoing)',
        purpose: 'Maintains healthy blood pressure throughout the day.',
        spoken: {
          'en-IN': 'Take one Amlodipine 5 mg tablet every morning at the same time to control blood pressure.',
          'hi-IN': 'बीपी नियंत्रित रखने के लिए एम्लोडिपिन 5 एमजी की एक गोली रोज़ सुबह एक ही समय पर लें।',
          'te-IN': 'బీపీ నియంత్రణ కోసం అమ్లోడిపైన్ 5 ఎంజీ టాబ్లెట్ ప్రతిరోజూ ఉదయం ఒకే సమయానికి వేసుకోండి.',
          'ta-IN': 'ரத்த அழுத்தத்தை கட்டுப்படுத்த ஆம்லோடிபைன் 5 மிகி மாத்திரையை தினமும் காலை ஒரே நேரத்தில் எடுத்துக்கொள்ளுங்கள்.',
          'kn-IN': 'ರಕ್ತದೊತ್ತಡ ನಿಯಂತ್ರಣಕ್ಕಾಗಿ ಆಮ್ಲೋಡಿಪಿನ್ 5 ಎಂಜಿ ಮಾತ್ರೆಯನ್ನು ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ಒಂದೇ ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಿ.',
        },
      },
      {
        name: 'Pantoprazole 40 mg',
        dosage: '1 tablet',
        frequency: 'Morning (Empty stomach)',
        timing: { morning: true, afternoon: false, night: false, meal: 'Before breakfast' },
        duration: '14 days',
        purpose: 'Protects stomach lining from acidity.',
        spoken: {
          'en-IN': 'Take one Pantoprazole 40 mg tablet early in the morning on an empty stomach, 30 minutes before breakfast.',
          'hi-IN': 'पैंटोप्राज़ोल 40 एमजी की एक गोली सुबह खाली पेट नाश्ते से 30 मिनट पहले लें।',
          'te-IN': 'పాంటోప్రజోల్ 40 ఎంజీ టాబ్లెట్ ఉదయం ఖాళీ కడుపుతో అల్పాహారానికి 30 నిమిషాల ముందు వేసుకోండి.',
          'ta-IN': 'பான்டோபிரசோல் 40 மிகி மாத்திரையை காலை வெறும் வயிற்றில் உணவுக்கு 30 நிமிடம் முன் எடுத்துக்கொள்ளுங்கள்.',
          'kn-IN': 'ಪ್ಯಾಂಟೊಪ್ರಜೋಲ್ 40 ಎಂಜಿ ಮಾತ್ರೆಯನ್ನು ಬೆಳಿಗ್ಗೆ ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ ತಿಂಡಿಗೆ 30 ನಿಮಿಷ ಮುನ್ನ ತೆಗೆದುಕೊಳ್ಳಿ.',
        },
      },
    ],
  },
};

export function clientRedFlagCheck(text = '') {
  return /chest\s*pain|can'?t\s*breathe|cannot\s*breathe|difficulty\s*breathing|shortness\s*of\s*breath|seene\s*(mein|me)\s*dard|chhati\s*(mein|me)\s*dard|saans\s*(nahi|lene)|gunde\s*noppi|oopiri|nenju\s*vali|moochu|ede\s*novu|severe\s*dizziness|unconscious|fainted|heart\s*attack|sos/i.test(
    text
  );
}

export const SEARCH_INDEX = [
  ...MODULES.map((m) => ({ title: m.title, section: 'Voice Feature', to: m.path })),
  { title: 'Red-Flag Emergency Guard (Chest Pain / SOS)', section: 'Safety Triage', to: '/module/triage' },
  { title: 'Hospital Floor Map & Directions to Room 204', section: 'Navigation', to: '/module/navigation' },
  { title: 'Hospital Access Code SWASTHYA24', section: 'Voice App', to: '/#voice-app' },
  ...INSIGHTS_ARTICLES.map((a) => ({ title: a.title, section: 'Insights', to: '/#insights' })),
];
