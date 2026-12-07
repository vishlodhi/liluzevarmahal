import React from "react";

export default function JewelleryArt({ type = "necklace", imageUrl = "", alt = "Lilu Zevar Mahal Jewellery" }) {
  if (imageUrl) {
    return <img src={imageUrl} alt={alt} className="product-photo" loading="lazy" />;
  }

  const isSilverArt = type === "silver-payal" || type === "silver-kalash";

  return (
    <div className="jewellery-art-stage">
      <svg viewBox="0 0 320 320" className="jewellery-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={alt}>
        <defs>
          <radialGradient id="velvetGlow" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor={isSilverArt ? "#1e293b" : "#35270e"} />
            <stop offset="55%" stopColor={isSilverArt ? "#0f172a" : "#161109"} />
            <stop offset="100%" stopColor="#09090b" />
          </radialGradient>
          <linearGradient id="goldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff4b8" />
            <stop offset="35%" stopColor="#eab308" />
            <stop offset="70%" stopColor="#b47b16" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
          <linearGradient id="silverMetal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#cbd5e1" />
            <stop offset="75%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </linearGradient>
          <linearGradient id="rubyGem" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="50%" stopColor="#be123c" />
            <stop offset="100%" stopColor="#4c0519" />
          </linearGradient>
          <linearGradient id="emeraldGem" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="55%" stopColor="#047857" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>
        </defs>

        <rect width="320" height="320" fill="url(#velvetGlow)" />
        <circle cx="160" cy="145" r="105" fill={isSilverArt ? "#cbd5e1" : "#d4af37"} fillOpacity="0.06" />

        {type === "necklace" && (
          <g>
            <path d="M72 68 Q160 225 248 68" stroke="url(#goldMetal)" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M88 78 Q160 205 232 78" stroke="url(#goldMetal)" strokeWidth="4" fill="none" strokeDasharray="6 6" />
            {[105, 126, 148, 172, 194, 215].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={148 + (idx === 2 || idx === 3 ? 16 : idx === 1 || idx === 4 ? 8 : -5)}
                r="6"
                fill="url(#goldMetal)"
              />
            ))}
            <path d="M160 156 L186 196 L160 236 L134 196 Z" fill="url(#goldMetal)" stroke="#fff4b8" strokeWidth="1.5" />
            <circle cx="160" cy="196" r="12" fill="url(#rubyGem)" stroke="#fde68a" strokeWidth="2" />
            <circle cx="160" cy="248" r="7" fill="url(#emeraldGem)" stroke="url(#goldMetal)" strokeWidth="2" />
            <circle cx="138" cy="236" r="4.5" fill="url(#goldMetal)" />
            <circle cx="182" cy="236" r="4.5" fill="url(#goldMetal)" />
          </g>
        )}

        {type === "kadhe" && (
          <g>
            <ellipse cx="140" cy="168" rx="76" ry="62" transform="rotate(-18 140 168)" fill="none" stroke="url(#goldMetal)" strokeWidth="18" />
            <ellipse cx="140" cy="168" rx="76" ry="62" transform="rotate(-18 140 168)" fill="none" stroke="#422006" strokeWidth="2" strokeDasharray="8 8" />
            <ellipse cx="186" cy="156" rx="74" ry="58" transform="rotate(14 186 156)" fill="none" stroke="url(#goldMetal)" strokeWidth="16" />
            <ellipse cx="186" cy="156" rx="74" ry="58" transform="rotate(14 186 156)" fill="none" stroke="#fff4b8" strokeWidth="1.5" strokeDasharray="4 10" />
            <circle cx="118" cy="112" r="5" fill="url(#rubyGem)" stroke="#fde68a" strokeWidth="1.5" />
            <circle cx="212" cy="108" r="5" fill="url(#emeraldGem)" stroke="#fde68a" strokeWidth="1.5" />
          </g>
        )}

        {type === "earrings" && (
          <g>
            {[114, 206].map((cx) => (
              <g key={cx}>
                <rect x={cx - 28} y="102" width="56" height="56" rx="10" fill="url(#goldMetal)" stroke="#fff4b8" strokeWidth="2" />
                <rect x={cx - 18} y="112" width="36" height="36" rx="6" fill="url(#rubyGem)" stroke="#fde68a" strokeWidth="1.5" />
                <path d={`M${cx - 22} 174 Q${cx} 214 ${cx + 22} 174 Z`} fill="url(#goldMetal)" />
                <circle cx={cx - 14} cy="204" r="4" fill="url(#goldMetal)" />
                <circle cx={cx} cy="212" r="5" fill="url(#goldMetal)" />
                <circle cx={cx + 14} cy="204" r="4" fill="url(#goldMetal)" />
              </g>
            ))}
          </g>
        )}

        {type === "jodha" && (
          <g>
            <path d="M68 106 Q160 175 252 106 L236 144 Q160 202 84 144 Z" fill="url(#goldMetal)" stroke="#fff4b8" strokeWidth="1.5" />
            {[98, 128, 160, 192, 222].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={142 + (i === 2 ? 18 : i === 1 || i === 3 ? 10 : 0)} r="12" fill="#fef3c7" stroke="#b47b16" strokeWidth="2.5" />
                <circle cx={x} cy={166 + (i === 2 ? 22 : i === 1 || i === 3 ? 12 : 2)} r="4.5" fill="url(#rubyGem)" />
              </g>
            ))}
            <path d="M160 176 L186 208 L160 242 L134 208 Z" fill="url(#goldMetal)" stroke="#fff4b8" strokeWidth="1.5" />
            <circle cx="160" cy="208" r="11" fill="#fef3c7" stroke="#b47b16" strokeWidth="2" />
            <circle cx="160" cy="254" r="6" fill="#fef3c7" />
          </g>
        )}

        {type === "ring" && (
          <g>
            <ellipse cx="160" cy="186" rx="68" ry="44" fill="none" stroke="url(#goldMetal)" strokeWidth="20" />
            <ellipse cx="160" cy="182" rx="68" ry="44" fill="none" stroke="#fff4b8" strokeWidth="1.5" />
            <polygon points="160,96 198,122 184,158 136,158 122,122" fill="url(#goldMetal)" stroke="#fff4b8" strokeWidth="2" />
            <polygon points="160,108 182,126 172,146 148,146 138,126" fill="#18181b" stroke="#fde68a" strokeWidth="1.5" />
            <circle cx="160" cy="128" r="9" fill="#f8fafc" stroke="#eab308" strokeWidth="2" />
          </g>
        )}

        {type === "coin" && (
          <g>
            <circle cx="160" cy="160" r="78" fill="url(#goldMetal)" stroke="#fff4b8" strokeWidth="3" />
            <circle cx="160" cy="160" r="66" fill="none" stroke="#78350f" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="160" cy="160" r="54" fill="none" stroke="#fff4b8" strokeWidth="1.2" />
            <text x="160" y="150" textAnchor="middle" fill="#451a03" fontFamily="'Cormorant Garamond', serif" fontWeight="700" fontSize="28">
              999.9
            </text>
            <text x="160" y="176" textAnchor="middle" fill="#451a03" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="700" fontSize="13">
              24K PURE GOLD
            </text>
          </g>
        )}

        {type === "silver-payal" && (
          <g>
            <ellipse cx="160" cy="162" rx="88" ry="52" fill="none" stroke="url(#silverMetal)" strokeWidth="11" strokeDasharray="10 4" />
            <ellipse cx="160" cy="162" rx="76" ry="42" fill="none" stroke="#e2e8f0" strokeWidth="3" />
            {[90, 114, 138, 160, 182, 206, 230].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={212 + (idx === 3 ? 10 : idx === 2 || idx === 4 ? 7 : 0)}
                r="5.5"
                fill="url(#silverMetal)"
                stroke="#475569"
                strokeWidth="1"
              />
            ))}
            <circle cx="160" cy="110" r="9" fill="url(#rubyGem)" stroke="#e2e8f0" strokeWidth="2" />
          </g>
        )}

        {type === "silver-kalash" && (
          <g>
            <ellipse cx="160" cy="236" rx="52" ry="12" fill="url(#silverMetal)" />
            <path d="M114 166 C104 206 122 232 160 232 C198 232 216 206 206 166 C198 142 182 132 178 118 L142 118 C138 132 122 142 114 166 Z" fill="url(#silverMetal)" stroke="#ffffff" strokeWidth="1.5" />
            <ellipse cx="160" cy="116" rx="28" ry="8" fill="#cbd5e1" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="160" cy="96" r="16" fill="#94a3b8" stroke="#f8fafc" strokeWidth="1.5" />
            <text x="160" y="186" textAnchor="middle" fill="#0f172a" fontFamily="'Cormorant Garamond', serif" fontWeight="700" fontSize="18">
              999 SILVER
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
