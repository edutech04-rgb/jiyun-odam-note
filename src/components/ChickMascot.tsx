'use client';

/**
 * 귀여운 병아리 SVG 마스코트.
 * size: 픽셀 크기, flip: 좌우 반전 여부
 */
export function ChickMascot({
  size = 120,
  flip = false,
  label = '병아리',
}: {
  size?: number;
  flip?: boolean;
  label?: string;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      {/* 그림자 */}
      <ellipse cx="100" cy="178" rx="46" ry="6" fill="#000" opacity="0.12" />

      {/* 다리 */}
      <line x1="84" y1="158" x2="78" y2="178" stroke="#ff9100" strokeWidth="6" strokeLinecap="round" />
      <line x1="116" y1="158" x2="122" y2="178" stroke="#ff9100" strokeWidth="6" strokeLinecap="round" />
      <path d="M70 178 L78 178 M74 178 L72 184 M78 178 L82 184" stroke="#ff9100" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M114 178 L122 178 M118 178 L116 184 M122 178 L126 184" stroke="#ff9100" strokeWidth="4" strokeLinecap="round" fill="none" />

      {/* 몸통 */}
      <ellipse cx="100" cy="120" rx="60" ry="55" fill="#ffe066" stroke="#ffb703" strokeWidth="4" />

      {/* 날개 */}
      <path d="M52 122 Q60 150 90 145 Q72 138 60 120 Z" fill="#ffd43b" stroke="#ffb703" strokeWidth="3" />

      {/* 머리 */}
      <circle cx="100" cy="78" r="48" fill="#ffe066" stroke="#ffb703" strokeWidth="4" />

      {/* 머리털 한 가닥 */}
      <path d="M100 30 Q104 18 100 12 Q96 18 100 30" fill="#ffb703" />

      {/* 볼터치 */}
      <circle cx="68" cy="92" r="9" fill="#ffb3c6" opacity="0.8" />
      <circle cx="132" cy="92" r="9" fill="#ffb3c6" opacity="0.8" />

      {/* 눈 — 까만 동그라미 + 하이라이트 */}
      <circle cx="82" cy="74" r="7" fill="#1a1a1a" />
      <circle cx="118" cy="74" r="7" fill="#1a1a1a" />
      <circle cx="84" cy="71" r="2.5" fill="#ffffff" />
      <circle cx="120" cy="71" r="2.5" fill="#ffffff" />

      {/* 부리 */}
      <path d="M92 92 L108 92 L100 104 Z" fill="#ff9100" stroke="#cc6f00" strokeWidth="2" strokeLinejoin="round" />

      {/* 작은 별 장식 (애교) */}
      <path d="M150 50 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1 z" fill="#ffd43b" stroke="#ffb703" strokeWidth="1" />
    </svg>
  );
}
