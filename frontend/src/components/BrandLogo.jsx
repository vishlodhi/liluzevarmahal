import React from "react";

export default function BrandLogo({ size = 112, showText = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Lilu Zevar Mahal Emblem"
    >
      <defs>
        <linearGradient id="goldFoil" x1="20" y1="20" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="30%" stopColor="#e6b84c" />
          <stop offset="65%" stopColor="#c58c24" />
          <stop offset="100%" stopColor="#f8df86" />
        </linearGradient>
        <radialGradient id="obsidianBg" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#1b1812" />
          <stop offset="100%" stopColor="#070709" />
        </radialGradient>
      </defs>

      <circle cx="110" cy="110" r="106" fill="url(#obsidianBg)" stroke="url(#goldFoil)" strokeWidth="2.5" />
      <circle cx="110" cy="110" r="98" stroke="url(#goldFoil)" strokeOpacity="0.35" strokeWidth="1" />

      {/* Royal Crown */}
      <path
        d="M66 69L74 44L93 58L110 34L127 58L146 44L154 69H66Z"
        fill="url(#goldFoil)"
        stroke="#fff3b0"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="74" cy="41" r="3.2" fill="#fff3b0" />
      <circle cx="110" cy="31" r="4" fill="#fff3b0" />
      <circle cx="146" cy="41" r="3.2" fill="#fff3b0" />
      <rect x="66" y="72" width="88" height="4" rx="2" fill="url(#goldFoil)" />

      {/* Crest Circle + LM Monogram */}
      <circle cx="110" cy="109" r="31" stroke="url(#goldFoil)" strokeWidth="2.2" fill="#0b0a08" />
      <path
        d="M52 108C58 92 70 84 82 82M168 108C162 92 150 84 138 82"
        stroke="url(#goldFoil)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <text
        x="110"
        y="119"
        textAnchor="middle"
        fill="url(#goldFoil)"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontWeight="700"
        fontSize="31"
        letterSpacing="1"
      >
        LM
      </text>

      {showText && (
        <>
          <line x1="38" y1="150" x2="182" y2="150" stroke="url(#goldFoil)" strokeWidth="1.2" strokeOpacity="0.8" />
          <text
            x="110"
            y="170"
            textAnchor="middle"
            fill="url(#goldFoil)"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontWeight="700"
            fontSize="20"
            letterSpacing="0.5"
          >
            Lilu Zevar Mahal
          </text>
          <line x1="56" y1="178" x2="164" y2="178" stroke="url(#goldFoil)" strokeWidth="0.9" strokeOpacity="0.6" />
        </>
      )}
    </svg>
  );
}
