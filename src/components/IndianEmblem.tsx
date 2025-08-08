import React from 'react';

interface IndianEmblemProps {
  className?: string;
  size?: number;
  variant?: 'svg' | 'official';
}

export function AshokaChakra({ className = "", size = 24 }: IndianEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer circle */}
      <circle
        cx="12"
        cy="12"
        r="11"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
      />
      
      {/* Inner circle */}
      <circle
        cx="12"
        cy="12"
        r="8"
        stroke="currentColor"
        strokeWidth="0.8"
        fill="none"
      />
      
      {/* Center circle */}
      <circle
        cx="12"
        cy="12"
        r="1.5"
        fill="currentColor"
      />
      
      {/* 24 spokes of Ashoka Chakra */}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i * 15) * (Math.PI / 180); // 15 degrees apart
        const x1 = 12 + 2 * Math.cos(angle);
        const y1 = 12 + 2 * Math.sin(angle);
        const x2 = 12 + 7.5 * Math.cos(angle);
        const y2 = 12 + 7.5 * Math.sin(angle);
        
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="0.5"
          />
        );
      })}
    </svg>
  );
}

export function GovernmentEmblem({ className = "", size = 24 }: IndianEmblemProps) {
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Official Government of India Emblem (Simplified SVG) */}

      {/* Base Lotus Platform */}
      <ellipse cx="50" cy="110" rx="45" ry="8" fill="currentColor" opacity="0.2" />

      {/* Lotus Petals */}
      <path
        d="M10 105 Q20 100 30 102 Q40 104 50 102 Q60 104 70 102 Q80 100 90 105
           Q85 108 75 106 Q65 105 55 106 Q50 106.5 45 106 Q35 105 25 106 Q15 108 10 105 Z"
        fill="currentColor"
        opacity="0.3"
      />

      {/* Abacus/Drum Base */}
      <rect x="25" y="85" width="50" height="20" rx="3" fill="currentColor" opacity="0.4" />

      {/* Decorative bands on abacus */}
      <rect x="25" y="87" width="50" height="2" fill="currentColor" opacity="0.6" />
      <rect x="25" y="91" width="50" height="2" fill="currentColor" opacity="0.6" />
      <rect x="25" y="95" width="50" height="2" fill="currentColor" opacity="0.6" />
      <rect x="25" y="99" width="50" height="2" fill="currentColor" opacity="0.6" />

      {/* Central Capital */}
      <rect x="35" y="45" width="30" height="40" rx="2" fill="currentColor" opacity="0.5" />

      {/* Four Lions - More detailed representation */}

      {/* Front Lion (most prominent) */}
      <ellipse cx="50" cy="40" rx="8" ry="10" fill="currentColor" opacity="0.9" />
      {/* Lion's mane */}
      <path
        d="M50 30 Q45 25 40 28 Q42 32 45 35 Q47 38 50 38 Q53 38 55 35 Q58 32 60 28 Q55 25 50 30 Z"
        fill="currentColor"
      />
      {/* Lion's face details */}
      <circle cx="47" cy="35" r="1" fill="currentColor" opacity="0.7" />
      <circle cx="53" cy="35" r="1" fill="currentColor" opacity="0.7" />
      <path d="M50 37 Q48 39 50 40 Q52 39 50 37 Z" fill="currentColor" opacity="0.8" />

      {/* Left Lion */}
      <ellipse cx="35" cy="50" rx="6" ry="8" fill="currentColor" opacity="0.8" />
      <path
        d="M35 42 Q30 38 26 40 Q28 44 31 46 Q33 48 35 48 Q37 48 39 46 Q42 44 44 40 Q40 38 35 42 Z"
        fill="currentColor"
        opacity="0.9"
      />

      {/* Right Lion */}
      <ellipse cx="65" cy="50" rx="6" ry="8" fill="currentColor" opacity="0.8" />
      <path
        d="M65 42 Q70 38 74 40 Q72 44 69 46 Q67 48 65 48 Q63 48 61 46 Q58 44 56 40 Q60 38 65 42 Z"
        fill="currentColor"
        opacity="0.9"
      />

      {/* Back Lion (partially visible) */}
      <ellipse cx="50" cy="60" rx="5" ry="6" fill="currentColor" opacity="0.6" />
      <path
        d="M50 55 Q47 52 45 53 Q46 56 48 57 Q49 58 50 58 Q51 58 52 57 Q54 56 55 53 Q53 52 50 55 Z"
        fill="currentColor"
        opacity="0.7"
      />

      {/* Ashoka Chakra on top */}
      <circle cx="50" cy="20" rx="18" ry="18" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="50" cy="20" rx="12" ry="12" stroke="currentColor" strokeWidth="1" fill="none" />

      {/* Chakra center hub */}
      <circle cx="50" cy="20" r="3" fill="currentColor" />

      {/* 24 spokes of Ashoka Chakra */}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i * 15) * (Math.PI / 180);
        const x1 = 50 + 4 * Math.cos(angle);
        const y1 = 20 + 4 * Math.sin(angle);
        const x2 = 50 + 16 * Math.cos(angle);
        const y2 = 20 + 16 * Math.sin(angle);

        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="1"
          />
        );
      })}

      {/* Motto scroll (simplified) */}
      <rect x="20" y="115" width="60" height="4" rx="2" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

// Alternative image-based emblem (fallback)
export function ImageEmblem({ className = "", size = 24 }: IndianEmblemProps) {
  return (
    <div
      className={`${className} flex items-center justify-center`}
      style={{ width: size, height: size }}
    >
      {/* Unicode representation of the emblem */}
      <span style={{ fontSize: size * 0.8 }}>🏛️</span>
    </div>
  );
}

export function IndianEmblem({ className = "", size = 24, variant = 'svg' }: IndianEmblemProps) {
  if (variant === 'official') {
    return <GovernmentEmblem className={className} size={size} />;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Government of India National Emblem */}

      {/* Base lotus platform */}
      <ellipse
        cx="12"
        cy="28"
        rx="10"
        ry="2"
        fill="currentColor"
        opacity="0.3"
      />

      {/* Lotus petals */}
      <path
        d="M2 26 Q6 24 12 24 Q18 24 22 26 Q20 27 16 26.5 Q12 26 8 26.5 Q4 27 2 26 Z"
        fill="currentColor"
        opacity="0.4"
      />

      {/* Abacus/Base */}
      <rect
        x="6"
        y="22"
        width="12"
        height="4"
        rx="1"
        fill="currentColor"
        opacity="0.6"
      />

      {/* Central pillar */}
      <rect
        x="10"
        y="12"
        width="4"
        height="10"
        rx="1"
        fill="currentColor"
        opacity="0.7"
      />

      {/* Four Lions (simplified representation) */}
      {/* Front Lion */}
      <circle cx="12" cy="10" r="2.5" fill="currentColor" opacity="0.9" />
      <path
        d="M12 7.5 Q10.5 6 9 7 Q10 8 11 8.5 Q12 9 13 8.5 Q14 8 15 7 Q13.5 6 12 7.5 Z"
        fill="currentColor"
      />

      {/* Left Lion */}
      <circle cx="8" cy="12" r="2" fill="currentColor" opacity="0.8" />
      <path
        d="M8 10 Q6.5 8.5 5.5 9.5 Q6.5 10.5 7.5 11 Q8 11.5 8.5 11 Q9 10.5 9.5 9.5 Q8.5 8.5 8 10 Z"
        fill="currentColor"
      />

      {/* Right Lion */}
      <circle cx="16" cy="12" r="2" fill="currentColor" opacity="0.8" />
      <path
        d="M16 10 Q17.5 8.5 18.5 9.5 Q17.5 10.5 16.5 11 Q16 11.5 15.5 11 Q15 10.5 14.5 9.5 Q15.5 8.5 16 10 Z"
        fill="currentColor"
      />

      {/* Back Lion (partially visible) */}
      <circle cx="12" cy="14" r="1.8" fill="currentColor" opacity="0.7" />

      {/* Ashoka Chakra on top */}
      <circle
        cx="12"
        cy="5"
        r="4"
        stroke="currentColor"
        strokeWidth="0.8"
        fill="none"
      />

      {/* Chakra center */}
      <circle cx="12" cy="5" r="1" fill="currentColor" />

      {/* 24 spokes */}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i * 15) * (Math.PI / 180);
        const x1 = 12 + 1.2 * Math.cos(angle);
        const y1 = 5 + 1.2 * Math.sin(angle);
        const x2 = 12 + 3.5 * Math.cos(angle);
        const y2 = 5 + 3.5 * Math.sin(angle);

        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="0.3"
          />
        );
      })}

      {/* Decorative elements around the emblem */}
      <path
        d="M4 18 Q6 16 8 17 Q10 18 12 17 Q14 18 16 17 Q18 16 20 18"
        stroke="currentColor"
        strokeWidth="0.5"
        fill="none"
        opacity="0.5"
      />
    </svg>
  );
}
