import React from 'react';

export const CampusLogo = ({ size = 36 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shieldNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d2040" />
          <stop offset="100%" stopColor="#1e3a6a" />
        </linearGradient>
        <linearGradient id="voiceGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Collegiate Academic Shield */}
      <path
        d="M24 3.5L6.5 10.5V23C6.5 33.5 14 42.5 24 44.5C34 42.5 41.5 33.5 41.5 23V10.5L24 3.5Z"
        fill="url(#shieldNavyGrad)"
        stroke="#b45309"
        strokeWidth="1.75"
      />

      {/* Inner Architectural Inlay Line */}
      <path
        d="M24 7L10 12.5V23C10 31.5 16 39 24 41C32 39 38 31.5 38 23V12.5L24 7Z"
        stroke="rgba(251, 191, 36, 0.35)"
        strokeWidth="1"
        fill="none"
      />

      {/* Acoustic Voice Equalizer Bars (The "Voice" inside Campus) */}
      <path d="M24 16V33" stroke="url(#voiceGoldGrad)" strokeWidth="3" strokeLinecap="round" />
      <path d="M18.5 20V29" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.95" />
      <path d="M29.5 20V29" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.95" />
      <path d="M13.5 22.5V26.5" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M34.5 22.5V26.5" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />

      {/* Academic Beacon Star of Justice */}
      <circle cx="24" cy="11.5" r="2.2" fill="#fbbf24" />
    </svg>
  );
};
