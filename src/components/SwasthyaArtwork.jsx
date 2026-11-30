import React from 'react';

export function HeroHospitalVisual() {
  return (
    <svg
      viewBox="0 0 920 616"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Multilingual patient speaking to SwasthyaVaani hospital voice kiosk with live queue token OP-204"
      style={{ width: '100%', height: 'auto', display: 'block', background: '#004540' }}
    >
      <defs>
        <linearGradient id="svHeroBg" x1="0" y1="0" x2="920" y2="616" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#093B36" />
          <stop offset="100%" stopColor="#0E5A4E" />
        </linearGradient>
        <linearGradient id="svGlow" x1="200" y1="120" x2="720" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffa737" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#c9e4bf" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      <rect width="920" height="616" fill="url(#svHeroBg)" />
      <circle cx="710" cy="145" r="220" fill="url(#svGlow)" />
      <circle cx="210" cy="490" r="190" fill="#c9e4bf" fillOpacity="0.08" />

      {/* Hospital Building / Atrium Arch */}
      <rect x="74" y="88" width="440" height="400" rx="22" fill="#fcf9f1" fillOpacity="0.07" stroke="#c9e4bf" strokeOpacity="0.25" strokeWidth="2" />
      <rect x="108" y="122" width="120" height="36" rx="18" fill="#ffa737" />
      <text x="168" y="145" textAnchor="middle" fill="#004540" fontFamily="FSAlbert Bold, sans-serif" fontSize="15" fontWeight="700">
        OPD ATRIUM
      </text>

      {/* Multilingual Voice Waveform Rings */}
      <circle cx="290" cy="300" r="96" stroke="#c9e4bf" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="6 6" />
      <circle cx="290" cy="300" r="68" stroke="#ffa737" strokeOpacity="0.6" strokeWidth="2.5" />
      <circle cx="290" cy="300" r="44" fill="#ffa737" />
      <rect x="281" y="279" width="18" height="30" rx="9" fill="#004540" />
      <path d="M273 301a17 17 0 0 0 34 0M290 318v10M280 328h20" stroke="#004540" strokeWidth="3" strokeLinecap="round" />

      {/* Floating Regional Script Pills */}
      <g transform="translate(115, 200)">
        <rect width="114" height="36" rx="18" fill="#fcf9f1" />
        <text x="57" y="23" textAnchor="middle" fill="#004540" fontSize="15" fontWeight="700">हिन्दी • Hinglish</text>
      </g>
      <g transform="translate(362, 185)">
        <rect width="108" height="36" rx="18" fill="#c9e4bf" />
        <text x="54" y="23" textAnchor="middle" fill="#004540" fontSize="15" fontWeight="700">తెలుగు • தமிழ்</text>
      </g>
      <g transform="translate(370, 368)">
        <rect width="104" height="36" rx="18" fill="#fcf9f1" />
        <text x="52" y="23" textAnchor="middle" fill="#004540" fontSize="15" fontWeight="700">ಕನ್ನಡ • EN</text>
      </g>

      {/* Right Live Token Card Preview */}
      <g transform="translate(550, 108)">
        <rect width="300" height="340" rx="18" fill="#fcf9f1" />
        <rect width="300" height="68" rx="18" fill="#c9e4bf" />
        <rect y="48" width="300" height="20" fill="#c9e4bf" />
        <text x="24" y="32" fill="#004540" fontSize="13" fontWeight="700">VOICE TOKEN ISSUED</text>
        <text x="24" y="56" fill="#004540" fontSize="22" fontWeight="700">Token OP-204</text>

        <text x="24" y="106" fill="#004540" fontSize="18" fontWeight="700">Ramesh Kumar (54)</text>
        <text x="24" y="132" fill="#2a5c53" fontSize="14">General Medicine • Room 204</text>
        <text x="24" y="156" fill="#2a5c53" fontSize="14">Dr. Ananya Rao • 2nd Floor</text>

        <rect x="24" y="178" width="252" height="58" rx="10" fill="#f2efe9" />
        <text x="40" y="203" fill="#004540" fontSize="13" fontWeight="700">QUEUE STATUS</text>
        <text x="40" y="224" fill="#d34c4a" fontSize="16" fontWeight="700">3 patients ahead (~12 mins)</text>

        <rect x="24" y="256" width="252" height="44" rx="10" fill="#004540" />
        <text x="150" y="283" textAnchor="middle" fill="#fcf9f1" fontSize="14" fontWeight="700">
          Spoken Wayfinding Ready →
        </text>
      </g>
    </svg>
  );
}

export function WhoWeHelpVisual() {
  return (
    <svg
      viewBox="0 0 640 560"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of regional-language patient, family caregiver, and doctor assisted by SwasthyaVaani"
      style={{ width: '100%', height: 'auto', display: 'block', background: '#004540' }}
    >
      <rect width="640" height="560" fill="#004540" />
      <circle cx="130" cy="120" r="140" fill="#c9e4bf" fillOpacity="0.12" />
      <circle cx="520" cy="440" r="160" fill="#ffa737" fillOpacity="0.14" />

      {/* Patient Bubble */}
      <rect x="52" y="72" width="350" height="122" rx="18" fill="#fcf9f1" />
      <text x="78" y="108" fill="#ffa737" fontSize="13" fontWeight="700">PATIENT VOICE (HINGLISH)</text>
      <text x="78" y="138" fill="#004540" fontSize="18" fontWeight="700">
        “Mujhe 3 din se bukhar aur
      </text>
      <text x="78" y="164" fill="#004540" fontSize="18" fontWeight="700">
        sookhi khansi ho rahi hai...”
      </text>

      {/* Translation Connector */}
      <path d="M320 202v52" stroke="#ffa737" strokeWidth="4" strokeDasharray="6 6" />
      <circle cx="320" cy="228" r="16" fill="#ffa737" />
      <path d="M313 228h14M320 221v14" stroke="#004540" strokeWidth="2.5" strokeLinecap="round" />

      {/* Doctor Clinical Brief Card */}
      <rect x="130" y="258" width="456" height="236" rx="18" fill="#c9e4bf" />
      <text x="160" y="298" fill="#004540" fontSize="14" fontWeight="700">STRUCTURED DOCTOR BRIEF • OP-204</text>
      <line x1="160" y1="314" x2="554" y2="314" stroke="#004540" strokeOpacity="0.2" strokeWidth="2" />

      <circle cx="170" cy="348" r="6" fill="#004540" />
      <text x="188" y="353" fill="#004540" fontSize="16" fontWeight="700">Chief Complaint: Mild fever + dry cough</text>

      <circle cx="170" cy="390" r="6" fill="#004540" />
      <text x="188" y="395" fill="#004540" fontSize="16" fontWeight="700">Duration: 3 days (evening spikes)</text>

      <circle cx="170" cy="432" r="6" fill="#d34c4a" />
      <text x="188" y="437" fill="#004540" fontSize="16" fontWeight="700">History: Type 2 Diabetes, Mild HTN</text>

      <rect x="160" y="454" width="190" height="26" rx="13" fill="#004540" />
      <text x="255" y="472" textAnchor="middle" fill="#fcf9f1" fontSize="12" fontWeight="700">
        89% Non-English Speakers Aided
      </text>
    </svg>
  );
}

export function VoiceSpotlightVisual() {
  return (
    <svg
      viewBox="0 0 430 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SwasthyaVaani mobile voice screen showing zero-login access code SWASTHYA24"
      style={{ width: '100%', height: 'auto', display: 'block', background: '#c9e4bf' }}
    >
      <rect width="430" height="460" fill="#c9e4bf" />
      <rect x="55" y="34" width="320" height="392" rx="28" fill="#fcf9f1" stroke="#004540" strokeWidth="6" />
      <rect x="165" y="50" width="100" height="8" rx="4" fill="#004540" fillOpacity="0.25" />

      <text x="215" y="96" textAnchor="middle" fill="#004540" fontSize="16" fontWeight="700">
        SWASTHYAVAANI VOICE APP
      </text>
      <rect x="92" y="114" width="246" height="66" rx="14" fill="#004540" />
      <text x="215" y="140" textAnchor="middle" fill="#c9e4bf" fontSize="12" fontWeight="700">
        HOSPITAL ACCESS CODE
      </text>
      <text x="215" y="166" textAnchor="middle" fill="#ffa737" fontSize="22" fontWeight="700">
        SWASTHYA24
      </text>

      {/* Sound Bars */}
      <g transform="translate(115, 208)">
        <rect x="0" y="24" width="14" height="42" rx="7" fill="#004540" />
        <rect x="26" y="10" width="14" height="70" rx="7" fill="#ffa737" />
        <rect x="52" y="0" width="14" height="90" rx="7" fill="#004540" />
        <rect x="78" y="16" width="14" height="58" rx="7" fill="#f15858" />
        <rect x="104" y="4" width="14" height="82" rx="7" fill="#004540" />
        <rect x="130" y="14" width="14" height="62" rx="7" fill="#ffa737" />
        <rect x="156" y="22" width="14" height="46" rx="7" fill="#004540" />
        <rect x="182" y="28" width="14" height="34" rx="7" fill="#c9e4bf" />
      </g>

      <rect x="85" y="324" width="260" height="72" rx="12" fill="#f2efe9" />
      <text x="215" y="352" textAnchor="middle" fill="#004540" fontSize="14" fontWeight="700">
        Zero Login • Instant Voice Start
      </text>
      <text x="215" y="376" textAnchor="middle" fill="#2a5c53" fontSize="13">
        EN • हि • తె • த • ಕ Ready
      </text>
    </svg>
  );
}

export function RameshStoryVisual() {
  return (
    <svg
      viewBox="0 0 780 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ramesh Kumar's voice-guided hospital journey story card"
      style={{ width: '100%', height: '100%', display: 'block', background: '#004540' }}
    >
      <rect width="780" height="500" fill="#004540" />
      <circle cx="590" cy="110" r="180" fill="#ffa737" fillOpacity="0.16" />
      <circle cx="170" cy="400" r="140" fill="#c9e4bf" fillOpacity="0.14" />

      {/* Patient Portrait Card */}
      <circle cx="210" cy="210" r="78" fill="#c9e4bf" />
      <circle cx="210" cy="192" r="28" fill="#004540" />
      <path d="M158 264c6-28 28-44 52-44s46 16 52 44" fill="#004540" />

      <rect x="118" y="318" width="184" height="42" rx="21" fill="#ffa737" />
      <text x="210" y="344" textAnchor="middle" fill="#004540" fontSize="16" fontWeight="700">
        Ramesh Kumar, 54
      </text>

      {/* Journey Timeline */}
      <g transform="translate(350, 95)">
        <rect width="340" height="310" rx="18" fill="#fcf9f1" fillOpacity="0.1" stroke="#c9e4bf" strokeOpacity="0.35" strokeWidth="2" />
        <text x="28" y="46" fill="#ffa737" fontSize="14" fontWeight="700">VOICE JOURNEY • OP-204</text>

        <text x="28" y="92" fill="#fcf9f1" fontSize="16" fontWeight="700">1. Spoke Hindi at Entrance Desk</text>
        <text x="28" y="116" fill="#c9e4bf" fontSize="13">Issued Token OP-204 in 18 seconds</text>

        <text x="28" y="164" fill="#fcf9f1" fontSize="16" fontWeight="700">2. Guided to Room 204 (2nd Floor)</text>
        <text x="28" y="188" fill="#c9e4bf" fontSize="13">Audio directions via Central Lift B</text>

        <text x="28" y="236" fill="#fcf9f1" fontSize="16" fontWeight="700">3. Heard Rx in Native Voice</text>
        <text x="28" y="260" fill="#c9e4bf" fontSize="13">Morning &amp; Night meal reminders set</text>
      </g>
    </svg>
  );
}
