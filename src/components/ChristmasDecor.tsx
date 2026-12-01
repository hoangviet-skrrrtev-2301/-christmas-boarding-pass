import { motion } from 'framer-motion';

/** Delicate glowing warm fairy lights draping along the top edge */
export function FairyLightsBar({ className = '' }: { className?: string }) {
  const bulbs = [
    { cx: 60, cy: 26, color: '#F7D68A', delay: 0 },
    { cx: 145, cy: 38, color: '#E35B52', delay: 0.45 },
    { cx: 235, cy: 32, color: '#F7D68A', delay: 0.9 },
    { cx: 330, cy: 20, color: '#FFF3D1', delay: 0.2 },
    { cx: 425, cy: 34, color: '#F7D68A', delay: 0.7 },
    { cx: 520, cy: 40, color: '#E35B52', delay: 1.15 },
    { cx: 615, cy: 30, color: '#F7D68A', delay: 0.35 },
    { cx: 710, cy: 20, color: '#FFF3D1', delay: 0.8 },
    { cx: 805, cy: 35, color: '#F7D68A', delay: 0.15 },
    { cx: 900, cy: 39, color: '#E35B52', delay: 0.6 },
    { cx: 995, cy: 28, color: '#F7D68A', delay: 1.05 },
    { cx: 1090, cy: 22, color: '#FFF3D1', delay: 0.5 },
    { cx: 1180, cy: 35, color: '#F7D68A', delay: 0.95 },
    { cx: 1265, cy: 28, color: '#E35B52', delay: 0.25 },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1320 62"
        preserveAspectRatio="none"
        className="h-11 w-full sm:h-14"
      >
        <defs>
          <filter id="bulbGlow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Draped dark wire */}
        <path
          d="M 0 14 Q 165 50 330 16 Q 520 52 710 16 Q 900 50 1090 18 Q 1205 44 1320 16"
          fill="none"
          stroke="rgba(216, 177, 98, 0.28)"
          strokeWidth="1.4"
        />

        {bulbs.map((b, i) => (
          <g key={i}>
            <line
              x1={b.cx}
              y1={b.cy - 6}
              x2={b.cx}
              y2={b.cy - 1}
              stroke="rgba(216, 177, 98, 0.4)"
              strokeWidth="1.2"
            />
            <rect
              x={b.cx - 2.2}
              y={b.cy - 3}
              width="4.4"
              height="3.5"
              rx="0.8"
              fill="#8D6E37"
            />
            <motion.circle
              cx={b.cx}
              cy={b.cy + 4}
              r="4.2"
              fill={b.color}
              filter="url(#bulbGlow)"
              animate={{ opacity: [0.45, 1, 0.55] }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                delay: b.delay,
                ease: 'easeInOut',
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Cozy storybook Christmas winter horizon with Snowman, Pine Trees, Gifts & Moon */
export function IntroWinterScene() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="xMidYMax slice"
        className="h-[190px] w-full sm:h-[250px]"
      >
        <defs>
          <linearGradient id="snowHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#173429" />
            <stop offset="100%" stopColor="#0D2019" />
          </linearGradient>
          <linearGradient id="snowHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCE8E2" stopOpacity="0.22" />
            <stop offset="35%" stopColor="#132B21" />
            <stop offset="100%" stopColor="#08140F" />
          </linearGradient>
          <linearGradient id="treeDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#245943" />
            <stop offset="100%" stopColor="#123023" />
          </linearGradient>
          <linearGradient id="treeMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1C4936" />
            <stop offset="100%" stopColor="#0E261C" />
          </linearGradient>
          <radialGradient id="snowballGrad" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#E6EFEA" />
            <stop offset="100%" stopColor="#B8CCC2" />
          </radialGradient>
        </defs>

        {/* Distant rolling snowy hills */}
        <path
          d="M0 190 Q240 130 510 185 T1040 175 T1440 180 L1440 280 L0 280 Z"
          fill="url(#snowHillBack)"
        />

        {/* LEFT CLUSTER: Decorated Pine Trees + Gifts */}
        <g transform="translate(115, 76)">
          {/* Back smaller pine */}
          <g transform="translate(-58, 34) scale(0.75)">
            <rect x="44" y="102" width="12" height="22" rx="2" fill="#4E3422" />
            <polygon points="50,8 14,56 86,56" fill="url(#treeMid)" />
            <polygon points="50,34 8,82 92,82" fill="url(#treeMid)" />
            <polygon points="50,60 2,108 98,108" fill="url(#treeMid)" />
          </g>

          {/* Main hero pine tree */}
          <rect x="44" y="128" width="14" height="28" rx="2" fill="#5A3A24" />
          <polygon points="51,14 14,68 88,68" fill="url(#treeDark)" />
          <polygon points="51,42 6,100 96,100" fill="url(#treeDark)" />
          <polygon points="51,72 0,134 102,134" fill="url(#treeDark)" />

          {/* Snow tips on branches */}
          <path d="M51 14 L38 33 Q51 37 64 33 Z" fill="#EAF2EE" opacity="0.82" />
          <path d="M26 68 Q34 62 42 68" stroke="#EAF2EE" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.6" />
          <path d="M62 98 Q72 92 82 98" stroke="#EAF2EE" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.6" />

          {/* Golden Tree Star */}
          <polygon
            points="51,2 54,10 62,10 56,15 58,23 51,18 44,23 46,15 40,10 48,10"
            fill="#F6D585"
          />

          {/* Warm ornaments & lights */}
          <circle cx="42" cy="54" r="3" fill="#F7D68A" />
          <circle cx="62" cy="60" r="3.2" fill="#C93832" />
          <circle cx="34" cy="86" r="3.2" fill="#C93832" />
          <circle cx="56" cy="82" r="2.8" fill="#FFF3D1" />
          <circle cx="72" cy="92" r="3" fill="#F7D68A" />
          <circle cx="28" cy="118" r="3" fill="#F7D68A" />
          <circle cx="52" cy="114" r="3.4" fill="#C93832" />
          <circle cx="74" cy="122" r="2.8" fill="#FFF3D1" />

          {/* Wrapped Gift Boxes under tree */}
          <g transform="translate(68, 128)">
            <rect x="0" y="6" width="24" height="20" rx="2.5" fill="#B52B27" />
            <rect x="10" y="6" width="4" height="20" fill="#F2D082" />
            <rect x="0" y="14" width="24" height="3.5" fill="#F2D082" />
            <path d="M12 6 C7 0 3 4 10 6 M12 6 C17 0 21 4 14 6" stroke="#F2D082" strokeWidth="2" fill="none" />
          </g>
          <g transform="translate(14, 134)">
            <rect x="0" y="4" width="18" height="15" rx="2" fill="#D4A34C" />
            <rect x="7.5" y="4" width="3" height="15" fill="#9E211E" />
            <rect x="0" y="10" width="18" height="3" fill="#9E211E" />
          </g>
        </g>

        {/* RIGHT CLUSTER: Adorable Snowman + Pine Tree */}
        <g transform="translate(1135, 84)">
          {/* Pine tree behind snowman */}
          <g transform="translate(62, -6) scale(0.92)">
            <rect x="44" y="128" width="14" height="26" rx="2" fill="#543622" />
            <polygon points="51,14 14,68 88,68" fill="url(#treeDark)" />
            <polygon points="51,42 6,100 96,100" fill="url(#treeDark)" />
            <polygon points="51,72 0,134 102,134" fill="url(#treeDark)" />
            <polygon
              points="51,3 53.5,10 61,10 55,14.5 57,21.5 51,17.5 45,21.5 47,14.5 41,10 48.5,10"
              fill="#F6D585"
            />
            <circle cx="44" cy="56" r="2.8" fill="#F7D68A" />
            <circle cx="62" cy="84" r="3" fill="#C93832" />
            <circle cx="36" cy="112" r="2.8" fill="#FFF3D1" />
            <circle cx="68" cy="116" r="3" fill="#F7D68A" />
          </g>

          {/* Cute Cozy Snowman */}
          <g transform="translate(0, 42)">
            {/* Shadow beneath snowman */}
            <ellipse cx="42" cy="112" rx="34" ry="8" fill="rgba(0,0,0,0.35)" />

            {/* Twig arms (gentle wave) */}
            <path
              d="M16 58 L-6 42 M2 48 L-4 37 M4 49 L-7 48"
              stroke="#6A452C"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M68 58 L90 40 M82 46 L86 35 M82 47 L93 45"
              stroke="#6A452C"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Bottom snowball */}
            <circle cx="42" cy="86" r="28" fill="url(#snowballGrad)" />
            {/* Middle snowball */}
            <circle cx="42" cy="54" r="20" fill="url(#snowballGrad)" />
            {/* Head */}
            <circle cx="42" cy="28" r="15" fill="url(#snowballGrad)" />

            {/* Cozy coal buttons */}
            <circle cx="42" cy="50" r="2.4" fill="#1D2B24" />
            <circle cx="42" cy="60" r="2.4" fill="#1D2B24" />
            <circle cx="42" cy="78" r="2.4" fill="#1D2B24" />

            {/* Red Scarf with gold stripes */}
            <rect x="25" y="38" width="34" height="8" rx="4" fill="#B82B27" />
            <path
              d="M49 43 L56 64 L46 66 L42 45 Z"
              fill="#A3221E"
            />
            <line x1="46" y1="54" x2="54" y2="52" stroke="#F4D387" strokeWidth="2" />
            <line x1="47" y1="60" x2="55" y2="58" stroke="#F4D387" strokeWidth="2" />

            {/* Rosy cheeks */}
            <circle cx="33" cy="30" r="2.6" fill="#E88B84" opacity="0.65" />
            <circle cx="51" cy="30" r="2.6" fill="#E88B84" opacity="0.65" />

            {/* Eyes */}
            <circle cx="36" cy="24" r="2" fill="#182620" />
            <circle cx="48" cy="24" r="2" fill="#182620" />
            <circle cx="36.6" cy="23.4" r="0.6" fill="#FFFFFF" />
            <circle cx="48.6" cy="23.4" r="0.6" fill="#FFFFFF" />

            {/* Carrot nose */}
            <polygon points="42,27 56,30 42,32" fill="#E57A2E" />

            {/* Cute smiling dots */}
            <path
              d="M36 33 Q42 37 48 33"
              fill="none"
              stroke="#182620"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Santa Beanie Hat */}
            <path
              d="M27 18 C29 4 50 1 58 14 L56 18 Z"
              fill="#B82B27"
            />
            <rect x="25" y="15" width="34" height="6" rx="3" fill="#FAF4E8" />
            <circle cx="59" cy="12" r="4.5" fill="#FAF4E8" />
          </g>
        </g>

        {/* Foreground soft snowy ground crest */}
        <path
          d="M0 232 Q360 205 720 238 T1440 226 L1440 280 L0 280 Z"
          fill="url(#snowHillFront)"
        />
        <path
          d="M0 232 Q360 205 720 238 T1440 226"
          fill="none"
          stroke="rgba(235, 245, 240, 0.22)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

/** Compact charming snowy footer vignette for the main page */
export function FooterWinterScene() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto mt-16 max-w-4xl overflow-hidden select-none"
    >
      <svg viewBox="0 0 800 120" className="mx-auto h-24 w-full sm:h-28">
        <defs>
          <linearGradient id="fTree" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#235540" />
            <stop offset="100%" stopColor="#112C20" />
          </linearGradient>
          <radialGradient id="fSnow" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#E4EEE9" />
            <stop offset="100%" stopColor="#B6CAC0" />
          </radialGradient>
        </defs>

        {/* Soft snow ground arc */}
        <path
          d="M20 112 Q400 76 780 112"
          fill="none"
          stroke="rgba(232, 243, 238, 0.2)"
          strokeWidth="1.5"
        />

        {/* Left mini pine trees */}
        <g transform="translate(150, 26) scale(0.62)">
          <rect x="44" y="102" width="12" height="20" fill="#503522" />
          <polygon points="50,12 16,58 84,58" fill="url(#fTree)" />
          <polygon points="50,38 8,86 92,86" fill="url(#fTree)" />
          <polygon points="50,64 2,110 98,110" fill="url(#fTree)" />
          <circle cx="42" cy="54" r="3" fill="#F7D68A" />
          <circle cx="62" cy="82" r="3" fill="#C93832" />
          <circle cx="38" cy="96" r="3" fill="#FFF3D1" />
        </g>

        {/* Center-left tiny Snowman */}
        <g transform="translate(364, 34) scale(0.6)">
          <path d="M18 58 L2 46" stroke="#6A452C" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 58 L82 44" stroke="#6A452C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="84" r="24" fill="url(#fSnow)" />
          <circle cx="42" cy="54" r="18" fill="url(#fSnow)" />
          <circle cx="42" cy="30" r="13.5" fill="url(#fSnow)" />
          <rect x="27" y="40" width="30" height="7" rx="3.5" fill="#B82B27" />
          <path d="M48 44 L54 61 L46 62 L42 46 Z" fill="#9E211E" />
          <circle cx="37" cy="27" r="1.8" fill="#182620" />
          <circle cx="47" cy="27" r="1.8" fill="#182620" />
          <polygon points="42,29 54,32 42,33.5" fill="#E57A2E" />
          <path d="M29 20 C32 8 49 6 56 17 L54 20 Z" fill="#B82B27" />
          <rect x="27" y="18" width="30" height="5" rx="2.5" fill="#FAF4E8" />
          <circle cx="57" cy="15" r="4" fill="#FAF4E8" />
        </g>

        {/* Little gift beside snowman */}
        <g transform="translate(422, 78)">
          <rect x="0" y="4" width="18" height="15" rx="2" fill="#B52B27" />
          <rect x="7.5" y="4" width="3" height="15" fill="#F2D082" />
          <rect x="0" y="10" width="18" height="3" fill="#F2D082" />
        </g>

        {/* Right mini pine tree */}
        <g transform="translate(575, 22) scale(0.68)">
          <rect x="44" y="102" width="12" height="20" fill="#503522" />
          <polygon points="50,10 16,58 84,58" fill="url(#fTree)" />
          <polygon points="50,36 8,86 92,86" fill="url(#fTree)" />
          <polygon points="50,62 2,110 98,110" fill="url(#fTree)" />
          <polygon
            points="50,0 52.5,7 60,7 54,11.5 56,18 50,14 44,18 46,11.5 40,7 47.5,7"
            fill="#F6D585"
          />
          <circle cx="56" cy="52" r="3" fill="#F7D68A" />
          <circle cx="36" cy="78" r="3" fill="#C93832" />
          <circle cx="64" cy="96" r="3" fill="#FFF3D1" />
        </g>
      </svg>
    </div>
  );
}
