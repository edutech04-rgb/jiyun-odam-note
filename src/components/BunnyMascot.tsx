'use client';

export function BunnyMascot({
  size = 120,
  flip = false,
  label = '토끼',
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
      <ellipse cx="100" cy="182" rx="32" ry="4.5" fill="#000" opacity="0.18" />

      {/* 귀 안쪽 (분홍) */}
      <ellipse cx="84" cy="44" rx="5" ry="20" fill="#ffb3d4" />
      <ellipse cx="116" cy="44" rx="5" ry="20" fill="#ffb3d4" />
      {/* 귀 바깥 */}
      <ellipse cx="84" cy="42" rx="9" ry="24" fill="#ffffff" stroke="#cdb4ff" strokeWidth="2.5" />
      <ellipse cx="116" cy="42" rx="9" ry="24" fill="#ffffff" stroke="#cdb4ff" strokeWidth="2.5" />

      {/* 몸통 (작고 동그란 알 모양) */}
      <ellipse cx="100" cy="152" rx="34" ry="26" fill="#ffffff" stroke="#cdb4ff" strokeWidth="3" />

      {/* 발 */}
      <ellipse cx="86" cy="174" rx="9" ry="5" fill="#ffffff" stroke="#cdb4ff" strokeWidth="2" />
      <ellipse cx="114" cy="174" rx="9" ry="5" fill="#ffffff" stroke="#cdb4ff" strokeWidth="2" />
      <circle cx="86" cy="173" r="2.5" fill="#ffb3d4" />
      <circle cx="114" cy="173" r="2.5" fill="#ffb3d4" />

      {/* 머리 (조금 작게) */}
      <circle cx="100" cy="104" r="40" fill="#ffffff" stroke="#cdb4ff" strokeWidth="3" />

      {/* 머리털 한 가닥 */}
      <path d="M100 65 Q103 56 100 50 Q97 56 100 65" fill="#cdb4ff" />

      {/* 볼터치 */}
      <circle cx="72" cy="114" r="7" fill="#ffb3d4" opacity="0.85" />
      <circle cx="128" cy="114" r="7" fill="#ffb3d4" opacity="0.85" />

      {/* 눈 — 크고 동글동글 + 반짝이 두 개 */}
      <circle cx="86" cy="102" r="7.5" fill="#1a1a2e" />
      <circle cx="114" cy="102" r="7.5" fill="#1a1a2e" />
      <circle cx="88.5" cy="99" r="2.8" fill="#ffffff" />
      <circle cx="116.5" cy="99" r="2.8" fill="#ffffff" />
      <circle cx="83" cy="105" r="1.2" fill="#ffffff" />
      <circle cx="111" cy="105" r="1.2" fill="#ffffff" />

      {/* 코 — 분홍 하트 */}
      <path
        d="M100 116 Q96 112 93 115 Q93 120 100 124 Q107 120 107 115 Q104 112 100 116 Z"
        fill="#ff8fae"
        stroke="#e96b8c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* 입 — w */}
      <path d="M100 124 Q97 130 92 128" stroke="#5a3a8a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M100 124 Q103 130 108 128" stroke="#5a3a8a" strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {/* 라일락 리본 (목) */}
      <path d="M82 142 L100 148 L118 142 L112 156 L100 152 L88 156 Z" fill="#cdb4ff" stroke="#7c5ed1" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="100" cy="148" r="4.5" fill="#7c5ed1" />

      {/* 가슴팍에 안고 있는 별 */}
      <g transform="translate(100 158)">
        <path
          d="M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3 Z"
          fill="#fff3b0"
          stroke="#ffd966"
          strokeWidth="1.2"
        />
      </g>

      {/* 옆 작은 별 장식 */}
      <g transform="translate(158 66)">
        <path d="M0 -7 L1.7 -1.7 L7 -1.7 L2.6 1.5 L4.3 7 L0 3.5 L-4.3 7 L-2.6 1.5 L-7 -1.7 L-1.7 -1.7 Z" fill="#fff3b0" stroke="#ffd966" strokeWidth="0.8" />
      </g>
      <g transform="translate(40 114)">
        <path d="M0 -5 L1.2 -1.2 L4.5 -1.2 L1.8 1 L2.8 4.5 L0 2.3 L-2.8 4.5 L-1.8 1 L-4.5 -1.2 L-1.2 -1.2 Z" fill="#fff3b0" />
      </g>
    </svg>
  );
}
