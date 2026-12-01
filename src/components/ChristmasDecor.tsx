import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { SNOWMAN_QUOTES } from '../data/eventData';
import { musicBox } from '../utils/musicBox';

/** Looping Santa & Reindeer Sleigh gliding across the winter night sky (works on both Intro & Main page) */
export function SantaSleighFlyby() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-12 z-[55] h-20 overflow-hidden select-none sm:top-16 sm:h-28"
    >
      <motion.div
        initial={{ x: '-220px', y: 12, opacity: 0 }}
        animate={{
          x: ['-220px', '112vw'],
          y: [14, 4, 16, 6, 12],
          opacity: [0, 0.85, 0.9, 0.82, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          repeatDelay: 7,
          ease: 'linear',
          times: [0, 1],
        }}
        className="w-[150px] sm:w-[240px]"
      >
        <svg viewBox="0 0 260 72" className="h-auto w-full drop-shadow-[0_0_10px_rgba(246,213,133,0.45)]">
          <defs>
            <linearGradient id="santaTrail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F6D585" stopOpacity="0" />
              <stop offset="100%" stopColor="#F6D585" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* Golden stardust trail behind sleigh */}
          <path
            d="M4 44 Q40 48 76 42"
            fill="none"
            stroke="url(#santaTrail)"
            strokeWidth="2"
            strokeDasharray="3 4"
            strokeLinecap="round"
          />
          <circle cx="24" cy="40" r="1.5" fill="#F8E2A6" opacity="0.7" />
          <circle cx="46" cy="49" r="1.2" fill="#F8E2A6" opacity="0.85" />
          <circle cx="62" cy="37" r="1.6" fill="#FFF3D1" opacity="0.9" />

          {/* Sleigh + Gift Sack + Santa silhouette */}
          <g fill="#E9D29A">
            {/* Sleigh runner */}
            <path
              d="M72 52 Q98 54 124 49 Q130 47 132 42"
              fill="none"
              stroke="#E9D29A"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <line x1="86" y1="44" x2="86" y2="52" stroke="#E9D29A" strokeWidth="1.8" />
            <line x1="112" y1="44" x2="112" y2="50" stroke="#E9D29A" strokeWidth="1.8" />
            {/* Sleigh body */}
            <path d="M75 34 Q82 46 118 45 L127 33 Q116 38 106 37 L102 30 Q90 36 75 34 Z" />
            {/* Gift sack */}
            <circle cx="88" cy="29" r="7" fill="#C93832" />
            {/* Santa body + hat */}
            <circle cx="105" cy="26" r="5" fill="#C93832" />
            <circle cx="106" cy="19" r="3.4" fill="#FAF4E8" />
            <path d="M103 17 Q108 11 113 16 Z" fill="#C93832" />
            <circle cx="113.5" cy="15.5" r="1.4" fill="#FAF4E8" />
          </g>

          {/* Reins connecting sleigh to reindeer */}
          <path
            d="M110 26 Q142 34 166 28 Q194 32 216 25"
            fill="none"
            stroke="rgba(246,213,133,0.65)"
            strokeWidth="1"
          />

          {/* Reindeer 1 (Back) */}
          <g transform="translate(154, 18)" fill="#E9D29A">
            <ellipse cx="14" cy="18" rx="10" ry="4.5" transform="rotate(-10 14 18)" />
            <path d="M21 15 L26 8 L30 9 L26 17 Z" />
            {/* Antlers */}
            <path d="M26 8 L24 2 M26 5 L28 3 M28 8 L31 3" stroke="#E9D29A" strokeWidth="1.2" fill="none" />
            {/* Leaping legs */}
            <path d="M8 21 L2 29 M11 22 L7 30 M19 20 L25 27 M22 19 L29 25" stroke="#E9D29A" strokeWidth="1.7" strokeLinecap="round" />
          </g>

          {/* Reindeer 2 (Lead — Rudolph with glowing red nose!) */}
          <g transform="translate(204, 14)" fill="#E9D29A">
            <ellipse cx="14" cy="18" rx="10.5" ry="4.5" transform="rotate(-12 14 18)" />
            <path d="M21 15 L27 8 L32 9.5 L26 17 Z" />
            {/* Antlers */}
            <path d="M27 8 L25 2 M27 5 L29 3 M29 8 L32 3" stroke="#E9D29A" strokeWidth="1.2" fill="none" />
            {/* Leaping legs */}
            <path d="M8 21 L1 29 M11 22 L7 30 M19 20 L26 26 M22 19 L30 24" stroke="#E9D29A" strokeWidth="1.7" strokeLinecap="round" />
            {/* Rudolph glowing red nose */}
            <circle cx="33" cy="10" r="2.3" fill="#FF4B45" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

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
      <svg viewBox="0 0 1320 62" preserveAspectRatio="none" className="h-11 w-full sm:h-14">
        <defs>
          <filter id="bulbGlow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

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

/** Shared hook for auto-talking + tap-to-hop Snowman Easter Egg */
function useTalkingSnowman() {
  const [quoteIdx, setQuoteIdx] = useState(() =>
    Math.floor(Math.random() * SNOWMAN_QUOTES.length)
  );
  const [visible, setVisible] = useState(true);
  const [hopKey, setHopKey] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setQuoteIdx((prev) => (prev + 1) % SNOWMAN_QUOTES.length);
        setVisible(true);
      }, 450);
    }, 6800);
    return () => window.clearInterval(interval);
  }, []);

  const handleTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setHopKey((k) => k + 1);
    setQuoteIdx((prev) => (prev + 1) % SNOWMAN_QUOTES.length);
    setVisible(true);
    musicBox.playSnowmanPop();

    const rect = e.currentTarget.getBoundingClientRect();
    const originX = (rect.left + rect.width / 2) / window.innerWidth;
    const originY = Math.max(0.15, (rect.top + 10) / window.innerHeight);

    confetti({
      particleCount: 22,
      spread: 55,
      startVelocity: 22,
      scalar: 0.7,
      origin: { x: originX, y: originY },
      colors: ['#FFFFFF', '#DCEEFF', '#F5D692'],
    });
  };

  return { quote: SNOWMAN_QUOTES[quoteIdx], visible, hopKey, handleTap };
}

/** Standalone Interactive Talking Snowman SVG */
function InteractiveSnowman({
  size = 'md',
  bubbleAlign = 'center',
}: {
  size?: 'md' | 'sm';
  bubbleAlign?: 'right' | 'center';
}) {
  const { quote, visible, hopKey, handleTap } = useTalkingSnowman();
  const dim = size === 'md' ? 'h-24 w-20 sm:h-36 sm:w-32' : 'h-20 w-18 sm:h-24 sm:w-20';
  const bubblePos =
    bubbleAlign === 'right'
      ? 'right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2'
      : 'left-1/2 -translate-x-1/2';

  return (
    <div className="relative flex flex-col items-center">
      {/* Auto & Tap Speech Bubble */}
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={quote}
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.28 }}
            className={`pointer-events-none absolute -top-11 z-20 w-max max-w-[185px] rounded-xl border border-[#D8B162]/35 bg-[#12271E]/95 px-2.5 py-1.5 text-center text-[10.5px] leading-snug font-medium text-[#FAF4E8] shadow-lg backdrop-blur-md sm:-top-12 sm:max-w-[220px] sm:px-3 sm:text-[11px] ${bubblePos}`}
          >
            <span>{quote}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        key={hopKey}
        type="button"
        onClick={handleTap}
        aria-label="Chạm vào Người Tuyết"
        initial={hopKey > 0 ? { y: 0, scale: 1 } : false}
        animate={hopKey > 0 ? { y: [0, -14, 0], scale: [1, 1.08, 1] } : {}}
        transition={{ duration: 0.42, ease: 'easeOut' }}
        className={`pointer-events-auto cursor-pointer focus:outline-none ${dim}`}
        title="Chạm vào Người Tuyết!"
      >
        <svg viewBox="-12 0 110 120" className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
          <defs>
            <radialGradient id={`snowball-${size}`} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#E6EFEA" />
              <stop offset="100%" stopColor="#B8CCC2" />
            </radialGradient>
          </defs>

          <ellipse cx="42" cy="112" rx="34" ry="7" fill="rgba(0,0,0,0.35)" />

          {/* Twig arms */}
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

          <circle cx="42" cy="86" r="27" fill={`url(#snowball-${size})`} />
          <circle cx="42" cy="54" r="19.5" fill={`url(#snowball-${size})`} />
          <circle cx="42" cy="28" r="15" fill={`url(#snowball-${size})`} />

          {/* Buttons */}
          <circle cx="42" cy="50" r="2.3" fill="#1D2B24" />
          <circle cx="42" cy="60" r="2.3" fill="#1D2B24" />
          <circle cx="42" cy="78" r="2.3" fill="#1D2B24" />

          {/* Red Scarf */}
          <rect x="25" y="38" width="34" height="8" rx="4" fill="#B82B27" />
          <path d="M49 43 L56 64 L46 66 L42 45 Z" fill="#A3221E" />
          <line x1="46" y1="54" x2="54" y2="52" stroke="#F4D387" strokeWidth="2" />
          <line x1="47" y1="60" x2="55" y2="58" stroke="#F4D387" strokeWidth="2" />

          {/* Cheeks, Eyes, Carrot nose, Smile */}
          <circle cx="33" cy="30" r="2.6" fill="#E88B84" opacity="0.65" />
          <circle cx="51" cy="30" r="2.6" fill="#E88B84" opacity="0.65" />
          <circle cx="36" cy="24" r="2" fill="#182620" />
          <circle cx="48" cy="24" r="2" fill="#182620" />
          <circle cx="36.6" cy="23.4" r="0.6" fill="#FFFFFF" />
          <circle cx="48.6" cy="23.4" r="0.6" fill="#FFFFFF" />
          <polygon points="42,27 56,30 42,32" fill="#E57A2E" />
          <path
            d="M36 33 Q42 37 48 33"
            fill="none"
            stroke="#182620"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Santa Beanie */}
          <path d="M27 18 C29 4 50 1 58 14 L56 18 Z" fill="#B82B27" />
          <rect x="25" y="15" width="34" height="6" rx="3" fill="#FAF4E8" />
          <circle cx="59" cy="12" r="4.5" fill="#FAF4E8" />
        </svg>
      </motion.button>
    </div>
  );
}

/** Cozy storybook Christmas winter horizon for the Intro screen (with interactive Talking Snowman) */
export function IntroWinterScene() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 overflow-visible select-none">
      {/* Background rolling snowy hills + pine trees + gifts */}
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="xMidYMax slice"
        className="h-[135px] w-full sm:h-[240px]"
        aria-hidden="true"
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
        </defs>

        <path
          d="M0 190 Q240 130 510 185 T1040 175 T1440 180 L1440 280 L0 280 Z"
          fill="url(#snowHillBack)"
        />

        {/* LEFT CLUSTER: Decorated Pine Trees + Gifts */}
        <g transform="translate(105, 76)">
          <g transform="translate(-58, 34) scale(0.75)">
            <rect x="44" y="102" width="12" height="22" rx="2" fill="#4E3422" />
            <polygon points="50,8 14,56 86,56" fill="url(#treeMid)" />
            <polygon points="50,34 8,82 92,82" fill="url(#treeMid)" />
            <polygon points="50,60 2,108 98,108" fill="url(#treeMid)" />
          </g>

          <rect x="44" y="128" width="14" height="28" rx="2" fill="#5A3A24" />
          <polygon points="51,14 14,68 88,68" fill="url(#treeDark)" />
          <polygon points="51,42 6,100 96,100" fill="url(#treeDark)" />
          <polygon points="51,72 0,134 102,134" fill="url(#treeDark)" />
          <path d="M51 14 L38 33 Q51 37 64 33 Z" fill="#EAF2EE" opacity="0.82" />
          <polygon
            points="51,2 54,10 62,10 56,15 58,23 51,18 44,23 46,15 40,10 48,10"
            fill="#F6D585"
          />
          <circle cx="42" cy="54" r="3" fill="#F7D68A" />
          <circle cx="62" cy="60" r="3.2" fill="#C93832" />
          <circle cx="34" cy="86" r="3.2" fill="#C93832" />
          <circle cx="56" cy="82" r="2.8" fill="#FFF3D1" />
          <circle cx="72" cy="92" r="3" fill="#F7D68A" />
          <circle cx="28" cy="118" r="3" fill="#F7D68A" />
          <circle cx="52" cy="114" r="3.4" fill="#C93832" />
          <circle cx="74" cy="122" r="2.8" fill="#FFF3D1" />

          <g transform="translate(68, 128)">
            <rect x="0" y="6" width="24" height="20" rx="2.5" fill="#B52B27" />
            <rect x="10" y="6" width="4" height="20" fill="#F2D082" />
            <rect x="0" y="14" width="24" height="3.5" fill="#F2D082" />
          </g>
          <g transform="translate(14, 134)">
            <rect x="0" y="4" width="18" height="15" rx="2" fill="#D4A34C" />
            <rect x="7.5" y="4" width="3" height="15" fill="#9E211E" />
            <rect x="0" y="10" width="18" height="3" fill="#9E211E" />
          </g>
        </g>

        {/* RIGHT PINE TREE */}
        <g transform="translate(1210, 78) scale(0.95)">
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

      {/* Interactive Talking Snowman standing right on the snow crest */}
      <div className="pointer-events-none absolute right-3 bottom-2 z-20 sm:right-[12%] sm:bottom-7">
        <InteractiveSnowman size="md" bubbleAlign="right" />
      </div>
    </div>
  );
}

/** Charming snowy footer vignette with Interactive Talking Snowman */
export function FooterWinterScene() {
  return (
    <div className="relative mx-auto mt-16 flex max-w-4xl items-end justify-center pt-10 select-none">
      <svg
        viewBox="0 0 800 110"
        className="pointer-events-none h-24 w-full sm:h-28"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fTree" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#235540" />
            <stop offset="100%" stopColor="#112C20" />
          </linearGradient>
        </defs>

        <path
          d="M20 104 Q400 72 780 104"
          fill="none"
          stroke="rgba(232, 243, 238, 0.2)"
          strokeWidth="1.5"
        />

        <g transform="translate(150, 20) scale(0.62)">
          <rect x="44" y="102" width="12" height="20" fill="#503522" />
          <polygon points="50,12 16,58 84,58" fill="url(#fTree)" />
          <polygon points="50,38 8,86 92,86" fill="url(#fTree)" />
          <polygon points="50,64 2,110 98,110" fill="url(#fTree)" />
          <circle cx="42" cy="54" r="3" fill="#F7D68A" />
          <circle cx="62" cy="82" r="3" fill="#C93832" />
          <circle cx="38" cy="96" r="3" fill="#FFF3D1" />
        </g>

        <g transform="translate(435, 72)">
          <rect x="0" y="4" width="18" height="15" rx="2" fill="#B52B27" />
          <rect x="7.5" y="4" width="3" height="15" fill="#F2D082" />
          <rect x="0" y="10" width="18" height="3" fill="#F2D082" />
        </g>

        <g transform="translate(575, 16) scale(0.68)">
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

      {/* Center clickable talking Snowman */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
        <InteractiveSnowman size="sm" />
      </div>
    </div>
  );
}
