import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { SNOWMAN_QUOTES } from '../data/eventData';
import { musicBox } from '../utils/musicBox';

/** Detailed Storybook Santa, Gift-Packed Sleigh & Two Chestnut Reindeer (pure CSS 60fps loop) */
export function SantaSleighFlyby() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-12 z-[5] h-24 overflow-hidden select-none opacity-65 sm:top-16 sm:h-32 sm:opacity-85"
    >
      <div className="animate-santa-glide w-[180px] sm:w-[285px]">
        <svg viewBox="0 0 320 96" className="h-auto w-full">
          <defs>
            <linearGradient id="santaGoldTrail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F6D585" stopOpacity="0" />
              <stop offset="100%" stopColor="#FCE7A8" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="sleighRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D63631" />
              <stop offset="100%" stopColor="#8F1916" />
            </linearGradient>
            <linearGradient id="reindeerFur" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C48852" />
              <stop offset="100%" stopColor="#8B562B" />
            </linearGradient>
          </defs>

          {/* Sparkling golden stardust wake */}
          <path
            d="M4 58 Q48 64 92 54"
            fill="none"
            stroke="url(#santaGoldTrail)"
            strokeWidth="2.2"
            strokeDasharray="3 5"
            strokeLinecap="round"
          />
          <path
            d="M22 48 Q56 42 88 47"
            fill="none"
            stroke="url(#santaGoldTrail)"
            strokeWidth="1.2"
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
          {/* Twinkling 4-point star sparkles */}
          <path d="M30 44 L31.5 48 L35.5 49.5 L31.5 51 L30 55 L28.5 51 L24.5 49.5 L28.5 48 Z" fill="#FFF2C6" opacity="0.8" />
          <path d="M58 60 L59.2 63 L62.2 64.2 L59.2 65.4 L58 68.4 L56.8 65.4 L53.8 64.2 L56.8 63 Z" fill="#F8D882" opacity="0.9" />
          <circle cx="44" cy="52" r="1.5" fill="#FFF3D1" opacity="0.85" />
          <circle cx="72" cy="44" r="1.8" fill="#F8D882" opacity="0.95" />

          {/* === ORNATE SANTA SLEIGH & GIFTS === */}
          <g transform="translate(82, 16)">
            {/* Wrapped colorful gift boxes piled in back of sleigh */}
            <g transform="translate(6, 12) rotate(-8)">
              <rect x="0" y="0" width="14" height="14" rx="2" fill="#2A8C61" />
              <rect x="5.5" y="0" width="3" height="14" fill="#F6D585" />
              <rect x="0" y="5.5" width="14" height="2.8" fill="#F6D585" />
            </g>
            <g transform="translate(17, 7) rotate(6)">
              <rect x="0" y="0" width="13" height="13" rx="2" fill="#E6B64E" />
              <rect x="5" y="0" width="2.8" height="13" fill="#B82420" />
              <rect x="0" y="5" width="13" height="2.6" fill="#B82420" />
            </g>
            <g transform="translate(12, 20)">
              <rect x="0" y="0" width="16" height="12" rx="2" fill="#C9322D" />
              <rect x="6.5" y="0" width="3" height="12" fill="#FAF4E8" />
            </g>

            {/* Jolly Santa Claus waving */}
            <g transform="translate(31, 4)">
              {/* Waving arm */}
              <path d="M5 18 Q-2 11 2 4" stroke="#D1312C" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <circle cx="2" cy="4" r="2.3" fill="#FAF4E8" />
              {/* Coat body */}
              <ellipse cx="11" cy="24" rx="8.5" ry="9" fill="#D1312C" />
              {/* White fur trim & belt */}
              <rect x="3" y="24" width="16" height="2.6" fill="#1D2622" />
              <rect x="9.5" y="23.5" width="3.5" height="3.5" rx="0.6" fill="#F6D585" />
              {/* Head */}
              <circle cx="11.5" cy="13" r="5.2" fill="#FFD9BE" />
              {/* Rosy cheek & eye */}
              <circle cx="14" cy="14" r="1.2" fill="#F08A82" opacity="0.7" />
              <circle cx="13.5" cy="12" r="0.85" fill="#1B221F" />
              {/* Fluffy white beard */}
              <path d="M7.5 14 Q11.5 23 16.5 15 Q13.5 16.5 11.5 15.5 Q9.5 16.5 7.5 14 Z" fill="#FAF4E8" />
              {/* Santa hat */}
              <path d="M6.5 10 C8 3 16 2 20 8 L16.5 10.5 Z" fill="#D1312C" />
              <rect x="6" y="8.5" width="11.2" height="2.6" rx="1.3" fill="#FAF4E8" />
              <circle cx="20.5" cy="8" r="2.1" fill="#FAF4E8" />
            </g>

            {/* Ornate curved crimson sleigh body */}
            <path
              d="M2 24 C4 40 16 46 46 45 C58 44 64 38 68 28 C60 33 52 34 45 31 C40 29 36 33 24 33 C14 33 8 29 2 24 Z"
              fill="url(#sleighRed)"
            />
            {/* Gold foil trim along sleigh */}
            <path
              d="M3 25 C9 30 15 33 24 33 C36 33 40 29 45 31 C52 34 59 33 67 29"
              fill="none"
              stroke="#F6D585"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Gold runners with curled front */}
            <path
              d="M4 51 L58 49 C67 48.5 73 43 72 37 C71 33 66 33 65 36"
              fill="none"
              stroke="#F3CB72"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line x1="18" y1="44" x2="16" y2="50" stroke="#F3CB72" strokeWidth="2" />
            <line x1="46" y1="43" x2="48" y2="49" stroke="#F3CB72" strokeWidth="2" />
          </g>

          {/* Golden Reins */}
          <path
            d="M126 39 Q168 48 198 38 Q232 42 258 34"
            fill="none"
            stroke="rgba(246, 213, 133, 0.75)"
            strokeWidth="1.15"
          />

          {/* === REINDEER 1 (Back) === */}
          <g transform="translate(184, 24)">
            {/* Back legs */}
            <path d="M12 25 L4 35 M16 26 L10 37" stroke="#7A4922" strokeWidth="2.3" strokeLinecap="round" />
            {/* Front legs */}
            <path d="M27 23 L35 31 M30 22 L39 28" stroke="#8B562B" strokeWidth="2.3" strokeLinecap="round" />
            {/* Tail */}
            <path d="M7 20 L3 17" stroke="#EEDBC2" strokeWidth="2.4" strokeLinecap="round" />
            {/* Body */}
            <ellipse cx="20" cy="21" rx="13" ry="6" transform="rotate(-10 20 21)" fill="url(#reindeerFur)" />
            {/* Lighter belly */}
            <ellipse cx="20" cy="23" rx="9" ry="2.6" transform="rotate(-10 20 23)" fill="#E4C199" opacity="0.65" />
            {/* Neck & Head */}
            <path d="M28 17 L34 8 L40 9.5 L38 13 L33 19 Z" fill="url(#reindeerFur)" />
            {/* Red collar + gold jingle bell */}
            <path d="M27 16 L33 18" stroke="#C9322D" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="31.5" cy="19.5" r="1.5" fill="#F6D585" />
            {/* Antlers */}
            <path d="M34 8 L31 1 M33 4 L36 2 M36 8 L39 2" stroke="#E9C992" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            {/* Eye */}
            <circle cx="36.2" cy="10.2" r="0.8" fill="#18221D" />
          </g>

          {/* === REINDEER 2 (Lead — Rudolph with glowing red nose!) === */}
          <g transform="translate(246, 18)">
            <path d="M12 26 L3 36 M16 27 L10 38" stroke="#7A4922" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M28 24 L37 31 M31 22 L41 28" stroke="#8B562B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M7 21 L3 18" stroke="#EEDBC2" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="20" cy="21" rx="13.5" ry="6.2" transform="rotate(-12 20 21)" fill="url(#reindeerFur)" />
            <ellipse cx="20" cy="23.5" rx="9.5" ry="2.7" transform="rotate(-12 20 23.5)" fill="#E4C199" opacity="0.68" />
            <path d="M28 17 L35 7.5 L42 9.5 L40 13.5 L34 19.5 Z" fill="url(#reindeerFur)" />
            <path d="M27 16 L33.5 18.5" stroke="#C9322D" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="32" cy="20" r="1.6" fill="#F6D585" />
            <path d="M35 7.5 L32 0.5 M34 3.5 L37 1.5 M37 7.5 L40 1.5" stroke="#E9C992" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            <circle cx="37.5" cy="10" r="0.85" fill="#18221D" />
            {/* Soft Rudolph nose halo + red nose */}
            <circle cx="43.5" cy="10.8" r="5.5" fill="#FF4B45" opacity="0.28" />
            <circle cx="43.5" cy="10.8" r="2.4" fill="#FF4B45" />
            <circle cx="42.9" cy="10.1" r="0.7" fill="#FFD1CE" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/** Refined small Christmas Holly & Golden Bells crest for the Hero section */
export function ChristmasWreathCrest() {
  return (
    <div aria-hidden="true" className="mx-auto mb-3 flex justify-center select-none">
      <svg viewBox="0 0 120 42" className="h-9 w-28 sm:h-10 sm:w-32">
        {/* Left & right holly leaves */}
        <path
          d="M54 22 C44 12 26 11 16 19 C24 22 28 29 38 28 C44 27 49 25 54 22 Z"
          fill="#1F5940"
          stroke="#35805F"
          strokeWidth="0.9"
        />
        <path
          d="M66 22 C76 12 94 11 104 19 C96 22 92 29 82 28 C76 27 71 25 66 22 Z"
          fill="#1F5940"
          stroke="#35805F"
          strokeWidth="0.9"
        />
        <path
          d="M52 24 C40 24 28 29 24 36 C34 36 44 33 53 26 Z"
          fill="#164230"
        />
        <path
          d="M68 24 C80 24 92 29 96 36 C86 36 76 33 67 26 Z"
          fill="#164230"
        />

        {/* Two tiny golden bells */}
        <g transform="translate(53, 18) rotate(-14)">
          <path d="M0 0 C-5 2 -6 10 -8 13 L8 13 C6 10 5 2 0 0 Z" fill="#E5BE66" />
          <circle cx="0" cy="14" r="2" fill="#B58328" />
        </g>
        <g transform="translate(67, 18) rotate(14)">
          <path d="M0 0 C-5 2 -6 10 -8 13 L8 13 C6 10 5 2 0 0 Z" fill="#F2D282" />
          <circle cx="0" cy="14" r="2" fill="#B58328" />
        </g>

        {/* Crimson ribbon bow + holly berries */}
        <path d="M60 17 C53 9 46 12 49 18 C52 21 57 19 60 17 Z" fill="#C42E2A" />
        <path d="M60 17 C67 9 74 12 71 18 C68 21 63 19 60 17 Z" fill="#C42E2A" />
        <circle cx="60" cy="17" r="3" fill="#E0423D" />
        <circle cx="55.5" cy="20" r="2.2" fill="#B82521" />
        <circle cx="64.5" cy="20" r="2.2" fill="#B82521" />
      </svg>
    </div>
  );
}

/** Delicate glowing warm fairy lights draping along the top edge (zero SVG blur filter for 60fps mobile) */
export function FairyLightsBar({ className = '' }: { className?: string }) {
  const bulbs = [
    { cx: 60, cy: 26, color: '#F7D68A', delay: '0s' },
    { cx: 145, cy: 38, color: '#E35B52', delay: '0.45s' },
    { cx: 235, cy: 32, color: '#F7D68A', delay: '0.9s' },
    { cx: 330, cy: 20, color: '#FFF3D1', delay: '0.2s' },
    { cx: 425, cy: 34, color: '#F7D68A', delay: '0.7s' },
    { cx: 520, cy: 40, color: '#E35B52', delay: '1.15s' },
    { cx: 615, cy: 30, color: '#F7D68A', delay: '0.35s' },
    { cx: 710, cy: 20, color: '#FFF3D1', delay: '0.8s' },
    { cx: 805, cy: 35, color: '#F7D68A', delay: '0.15s' },
    { cx: 900, cy: 39, color: '#E35B52', delay: '0.6s' },
    { cx: 995, cy: 28, color: '#F7D68A', delay: '1.05s' },
    { cx: 1090, cy: 22, color: '#FFF3D1', delay: '0.5s' },
    { cx: 1180, cy: 35, color: '#F7D68A', delay: '0.95s' },
    { cx: 1265, cy: 28, color: '#E35B52', delay: '0.25s' },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden select-none ${className}`}
    >
      <svg viewBox="0 0 1320 62" preserveAspectRatio="none" className="h-10 w-full sm:h-14">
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
            <g className="animate-fairy-bulb" style={{ animationDelay: b.delay }}>
              <circle cx={b.cx} cy={b.cy + 4} r="9.5" fill={b.color} opacity="0.22" />
              <circle cx={b.cx} cy={b.cy + 4} r="4.2" fill={b.color} />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

function pickRandomQuoteIdx(currentIdx: number): number {
  const total = SNOWMAN_QUOTES.length;
  if (total <= 1) return 0;
  let next = Math.floor(Math.random() * total);
  if (next === currentIdx) {
    next = (currentIdx + 1 + Math.floor(Math.random() * (total - 1))) % total;
  }
  return next;
}

/** Shared hook for auto-talking + tap-to-hop Snowman Easter Egg (random non-repeating quotes) */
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
        setQuoteIdx((prev) => pickRandomQuoteIdx(prev));
        setVisible(true);
      }, 450);
    }, 6800);
    return () => window.clearInterval(interval);
  }, []);

  const handleTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setHopKey((k) => k + 1);
    setQuoteIdx((prev) => pickRandomQuoteIdx(prev));
    setVisible(true);
    musicBox.playSnowmanPop();

    const rect = e.currentTarget.getBoundingClientRect();
    const originX = (rect.left + rect.width / 2) / window.innerWidth;
    const originY = Math.max(0.15, (rect.top + 10) / window.innerHeight);

    confetti({
      particleCount: 24,
      spread: 58,
      startVelocity: 22,
      scalar: 0.72,
      origin: { x: originX, y: originY },
      colors: ['#FFFFFF', '#DCEEFF', '#F5D692', '#E05A54'],
    });
  };

  return { quote: SNOWMAN_QUOTES[quoteIdx], visible, hopKey, handleTap };
}

/** Super Adorable Chibi Plush Snowman holding a Candy Cane */
function InteractiveSnowman({
  size = 'md',
  bubbleAlign = 'center',
}: {
  size?: 'md' | 'sm';
  bubbleAlign?: 'right' | 'center';
}) {
  const { quote, visible, hopKey, handleTap } = useTalkingSnowman();
  const dim = size === 'md' ? 'h-28 w-24 sm:h-40 sm:w-36' : 'h-24 w-22 sm:h-28 sm:w-24';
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
        animate={hopKey > 0 ? { y: [0, -15, 0], scale: [1, 1.09, 1] } : {}}
        transition={{ duration: 0.44, ease: 'easeOut' }}
        className={`pointer-events-auto cursor-pointer focus:outline-none ${dim}`}
        title="Chạm vào Người Tuyết!"
      >
        <svg viewBox="0 0 130 142" className="h-full w-full">
          <defs>
            <radialGradient id={`cuteSnow-${size}`} cx="36%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#EFF6F3" />
              <stop offset="100%" stopColor="#C4D8D0" />
            </radialGradient>
            <linearGradient id={`knitRed-${size}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DA3B36" />
              <stop offset="100%" stopColor="#A3201C" />
            </linearGradient>
          </defs>

          {/* Soft snow shadow */}
          <ellipse cx="64" cy="131" rx="38" ry="8" fill="rgba(0,0,0,0.34)" />

          {/* Cute candy cane held in right hand */}
          <g transform="translate(95, 58) rotate(14)">
            <path
              d="M8 42 L8 12 C8 3 20 3 20 11"
              fill="none"
              stroke="#FAF4E8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M8 42 L8 12 C8 3 20 3 20 11"
              fill="none"
              stroke="#D1312C"
              strokeWidth="5.5"
              strokeDasharray="4.5 5.5"
              strokeLinecap="round"
            />
          </g>

          {/* Chubby plush pear body */}
          <ellipse cx="64" cy="100" rx="34" ry="30" fill={`url(#cuteSnow-${size})`} />
          {/* Cute round chibi head (slightly oversized for kawaii proportion!) */}
          <circle cx="64" cy="54" r="24" fill={`url(#cuteSnow-${size})`} />

          {/* Stubby little waving left arm + cozy red mitten */}
          <path d="M35 88 Q20 81 17 70" stroke="#7A4F30" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="16" cy="68" rx="6" ry="5" transform="rotate(-20 16 68)" fill={`url(#knitRed-${size})`} />
          <circle cx="21" cy="69" r="2.6" fill="#C9322D" />

          {/* Right arm holding candy cane + red mitten */}
          <path d="M93 88 Q103 86 107 80" stroke="#7A4F30" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="107" cy="79" rx="6" ry="5" transform="rotate(15 107 79)" fill={`url(#knitRed-${size})`} />

          {/* Golden star buttons on tummy */}
          <circle cx="64" cy="92" r="3" fill="#23332C" />
          <circle cx="64" cy="105" r="3" fill="#23332C" />
          <circle cx="64" cy="118" r="2.6" fill="#23332C" />

          {/* Thick cozy knitted scarf */}
          <rect x="40" y="70" width="48" height="12" rx="6" fill={`url(#knitRed-${size})`} />
          {/* Gold knit stripes on collar */}
          <line x1="48" y1="71" x2="48" y2="81" stroke="#F6D585" strokeWidth="2.2" />
          <line x1="80" y1="71" x2="80" y2="81" stroke="#F6D585" strokeWidth="2.2" />
          {/* Hanging scarf tail with fringe */}
          <path d="M74 78 L83 104 L70 106 L65 80 Z" fill="#B52521" />
          <line x1="70" y1="90" x2="80" y2="88" stroke="#F6D585" strokeWidth="2.2" />
          <line x1="72" y1="98" x2="82" y2="96" stroke="#F6D585" strokeWidth="2.2" />
          <path d="M71 106 L70 111 M75 105.5 L75 111 M79 105 L80 110.5 M82 104 L84 109.5" stroke="#F6D585" strokeWidth="1.6" strokeLinecap="round" />

          {/* Kawaii Face: Big sparkly eyes, soft pink blush, plump carrot nose, happy smile */}
          <ellipse cx="48.5" cy="59" rx="4.5" ry="2.8" fill="#F29494" opacity="0.65" />
          <ellipse cx="79.5" cy="59" rx="4.5" ry="2.8" fill="#F29494" opacity="0.65" />

          {/* Left & Right glossy eyes with twin catchlights */}
          <circle cx="53.5" cy="51.5" r="3.6" fill="#18241F" />
          <circle cx="52.3" cy="50.2" r="1.25" fill="#FFFFFF" />
          <circle cx="54.8" cy="52.7" r="0.65" fill="#FFFFFF" />

          <circle cx="74.5" cy="51.5" r="3.6" fill="#18241F" />
          <circle cx="73.3" cy="50.2" r="1.25" fill="#FFFFFF" />
          <circle cx="75.8" cy="52.7" r="0.65" fill="#FFFFFF" />

          {/* Cute little rounded carrot nose */}
          <path d="M63 54.5 L75.5 57.5 Q77 58.2 75 59.5 L63 60 Z" fill="#F08030" />
          <path d="M66 56 L72 57.5" stroke="#FFB578" strokeWidth="1.1" strokeLinecap="round" />

          {/* Sweet happy curved smile */}
          <path
            d="M57 62.5 Q64 67.5 71 62.5"
            fill="none"
            stroke="#1C2A24"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Adorable Knitted Santa Beanie with Ribbed Cream Cuff & Fluffy Pom-Pom */}
          <path
            d="M41 37 C43 16 74 10 89 28 C93 33 95 38 92 40 L84 37 Z"
            fill={`url(#knitRed-${size})`}
          />
          {/* Subtle gold snowflake dots on beanie */}
          <circle cx="62" cy="24" r="1.4" fill="#F8E2A6" opacity="0.85" />
          <circle cx="72" cy="27" r="1.2" fill="#F8E2A6" opacity="0.85" />
          <circle cx="54" cy="29" r="1.2" fill="#F8E2A6" opacity="0.85" />
          {/* Cozy cream ribbed hat brim */}
          <rect x="38" y="32" width="52" height="10" rx="5" fill="#FAF4E8" />
          <line x1="47" y1="33" x2="47" y2="41" stroke="#E0D5C2" strokeWidth="1.4" />
          <line x1="56" y1="33" x2="56" y2="41" stroke="#E0D5C2" strokeWidth="1.4" />
          <line x1="65" y1="33" x2="65" y2="41" stroke="#E0D5C2" strokeWidth="1.4" />
          <line x1="74" y1="33" x2="74" y2="41" stroke="#E0D5C2" strokeWidth="1.4" />
          <line x1="83" y1="33" x2="83" y2="41" stroke="#E0D5C2" strokeWidth="1.4" />
          {/* Fluffy pom-pom */}
          <circle cx="94" cy="36" r="6.5" fill="#FAF4E8" />
          <circle cx="92.5" cy="34.5" r="2.2" fill="#FFFFFF" />
        </svg>
      </motion.button>
    </div>
  );
}

/** Reusable Lush Decorated Pine Tree with Snow Caps, Garland, Ornaments & Glowing Star */
function DecoratedPineTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x="44" y="132" width="14" height="28" rx="2.5" fill="#5A3A24" />
      {/* 4 lush evergreen tiers */}
      <polygon points="51,14 20,56 82,56" fill="#235C44" />
      <polygon points="51,38 11,86 91,86" fill="#1D503A" />
      <polygon points="51,66 4,114 98,114" fill="#174431" />
      <polygon points="51,92 -2,138 104,138" fill="#123828" />

      {/* Crisp snow-dusted tips */}
      <path d="M51 14 L39 30 Q51 34 63 30 Z" fill="#EEF6F2" opacity="0.88" />
      <path d="M22 56 Q31 50 40 56" stroke="#EEF6F2" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.65" />
      <path d="M64 85 Q74 79 84 85" stroke="#EEF6F2" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.65" />
      <path d="M12 113 Q23 107 34 113" stroke="#EEF6F2" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.6" />

      {/* Golden garland swags */}
      <path d="M26 54 Q51 66 76 54" fill="none" stroke="#F5D68A" strokeWidth="1.8" opacity="0.7" />
      <path d="M16 84 Q51 98 86 84" fill="none" stroke="#F5D68A" strokeWidth="1.8" opacity="0.7" />
      <path d="M8 112 Q51 128 94 112" fill="none" stroke="#F5D68A" strokeWidth="1.8" opacity="0.65" />

      {/* Warm glowing star on top */}
      <circle cx="51" cy="11" r="10" fill="#F6D585" opacity="0.22" />
      <polygon
        points="51,1 54,9 62,9 55.5,14 58,22 51,17 44,22 46.5,14 40,9 48,9"
        fill="#FCE094"
      />

      {/* Glossy red, gold & pearl ornaments */}
      <circle cx="42" cy="46" r="3.2" fill="#E0433E" />
      <circle cx="62" cy="52" r="3" fill="#F8D882" />
      <circle cx="32" cy="76" r="3.4" fill="#F8D882" />
      <circle cx="54" cy="74" r="3.2" fill="#FFF4D6" />
      <circle cx="72" cy="80" r="3.5" fill="#E0433E" />
      <circle cx="24" cy="105" r="3.5" fill="#E0433E" />
      <circle cx="48" cy="103" r="3.2" fill="#F8D882" />
      <circle cx="74" cy="108" r="3.2" fill="#FFF4D6" />
      <circle cx="34" cy="128" r="3.4" fill="#F8D882" />
      <circle cx="64" cy="129" r="3.6" fill="#E0433E" />
    </g>
  );
}

/** Reusable Cluster of Wrapped Gift Boxes & Candy Cane */
function GiftBoxCluster({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Tall emerald gift box */}
      <g transform="translate(0, 4)">
        <rect x="0" y="6" width="24" height="24" rx="2.5" fill="#237552" />
        <rect x="-1.5" y="4" width="27" height="5" rx="1.5" fill="#2C8C63" />
        <rect x="10" y="4" width="4" height="26" fill="#F6D585" />
        <path d="M12 4 C6 -2 2 2 10 4 M12 4 C18 -2 22 2 14 4" stroke="#F6D585" strokeWidth="2" fill="none" />
      </g>
      {/* Classic crimson gift box */}
      <g transform="translate(22, 10)">
        <rect x="0" y="5" width="28" height="19" rx="2.5" fill="#C42E2A" />
        <rect x="-1.5" y="3" width="31" height="5" rx="1.5" fill="#DA3A35" />
        <rect x="12" y="3" width="4" height="21" fill="#F8E2A6" />
        <rect x="0" y="13" width="28" height="3.2" fill="#F8E2A6" />
        <path d="M14 3 C8 -3 4 1 12 3 M14 3 C20 -3 24 1 16 3" stroke="#F8E2A6" strokeWidth="2" fill="none" />
      </g>
      {/* Cute golden mini gift box */}
      <g transform="translate(47, 16)">
        <rect x="0" y="3" width="18" height="15" rx="2" fill="#D9A84E" />
        <rect x="7.5" y="3" width="3" height="15" fill="#A6211D" />
        <rect x="0" y="9" width="18" height="3" fill="#A6211D" />
      </g>
    </g>
  );
}

/** Cozy storybook Christmas winter horizon for the Intro screen (with adorable Talking Snowman, Trees & Gifts) */
export function IntroWinterScene() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 overflow-visible select-none">
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="xMidYMax slice"
        className="h-[145px] w-full sm:h-[250px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="snowHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#173429" />
            <stop offset="100%" stopColor="#0D2019" />
          </linearGradient>
          <linearGradient id="snowHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6F2EC" stopOpacity="0.24" />
            <stop offset="36%" stopColor="#132B21" />
            <stop offset="100%" stopColor="#08140F" />
          </linearGradient>
        </defs>

        <path
          d="M0 190 Q240 130 510 185 T1040 175 T1440 180 L1440 280 L0 280 Z"
          fill="url(#snowHillBack)"
        />

        {/* LEFT FOREST + GIFT CLUSTER */}
        <DecoratedPineTree x={36} y={108} scale={0.76} />
        <DecoratedPineTree x={112} y={70} scale={1.04} />
        <GiftBoxCluster x={182} y={204} scale={1.05} />

        {/* RIGHT FOREST + GIFT CLUSTER */}
        <DecoratedPineTree x={1225} y={76} scale={0.98} />
        <DecoratedPineTree x={1315} y={114} scale={0.72} />
        <GiftBoxCluster x={1155} y={210} scale={0.92} />

        {/* Foreground soft snowy crest */}
        <path
          d="M0 232 Q360 205 720 238 T1440 226 L1440 280 L0 280 Z"
          fill="url(#snowHillFront)"
        />
        <path
          d="M0 232 Q360 205 720 238 T1440 226"
          fill="none"
          stroke="rgba(235, 245, 240, 0.25)"
          strokeWidth="2"
        />
      </svg>

      {/* Adorable Interactive Talking Snowman standing right on the snow crest */}
      <div className="pointer-events-none absolute right-3 bottom-2 z-20 sm:right-[11%] sm:bottom-6">
        <InteractiveSnowman size="md" bubbleAlign="right" />
      </div>
    </div>
  );
}

/** Lush snowy footer scene for the main page with Pine Trees, Gifts, Candy Canes & Cute Snowman */
export function FooterWinterScene() {
  return (
    <div className="relative mx-auto mt-16 flex max-w-4xl items-end justify-center pt-12 select-none">
      <svg
        viewBox="0 0 800 135"
        className="pointer-events-none h-28 w-full sm:h-32"
        aria-hidden="true"
      >
        {/* Soft snow ground arc */}
        <path
          d="M20 124 Q400 84 780 124"
          fill="none"
          stroke="rgba(232, 243, 238, 0.24)"
          strokeWidth="1.6"
        />

        {/* Left pines & gifts */}
        <DecoratedPineTree x={105} y={24} scale={0.62} />
        <DecoratedPineTree x={165} y={42} scale={0.48} />
        <GiftBoxCluster x={235} y={88} scale={0.85} />

        {/* Right gifts & pines */}
        <GiftBoxCluster x={470} y={90} scale={0.85} />
        <DecoratedPineTree x={575} y={16} scale={0.68} />
        <DecoratedPineTree x={645} y={40} scale={0.5} />
      </svg>

      {/* Center adorable clickable talking Snowman */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
        <InteractiveSnowman size="sm" bubbleAlign="center" />
      </div>
    </div>
  );
}

/** Understated railway-editorial brass hairline divider between page chapters */
export function SectionDivider() {
  return (
    <div
      aria-hidden="true"
      className="my-12 flex items-center justify-center gap-3.5 sm:my-16"
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D8B162]/25 to-[#D8B162]/40" />
      <svg
        width="32"
        height="10"
        viewBox="0 0 32 10"
        className="shrink-0 text-[#D8B162]/65"
      >
        <circle cx="4" cy="5" r="1.2" fill="currentColor" opacity="0.6" />
        <path
          d="M16 1 L20 5 L16 9 L12 5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <circle cx="16" cy="5" r="1.1" fill="currentColor" />
        <circle cx="28" cy="5" r="1.2" fill="currentColor" opacity="0.6" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D8B162]/25 to-[#D8B162]/40" />
    </div>
  );
}

interface TimeOfDaySkyBackdropProps {
  skyGradient: string;
  showStars: boolean;
  showCrescent: boolean;
}

/** Delicate, zero-clutter atmospheric sky layer that adapts subtly to morning / afternoon / evening / late-night */
export function TimeOfDaySkyBackdrop({
  skyGradient,
  showStars,
  showCrescent,
}: TimeOfDaySkyBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[420px] overflow-hidden select-none sm:h-[520px]"
    >
      <div className="h-full w-full" style={{ background: skyGradient }} />

      {showStars && (
        <svg
          viewBox="0 0 1200 320"
          preserveAspectRatio="xMidYMin slice"
          className="absolute inset-0 h-full w-full opacity-55"
        >
          {[
            [110, 68, 1.3],
            [240, 110, 1.0],
            [380, 52, 1.5],
            [520, 92, 1.1],
            [690, 60, 1.4],
            [840, 108, 1.0],
            [970, 56, 1.5],
            [1095, 96, 1.2],
            [165, 165, 0.9],
            [1035, 162, 1.0],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#F5E2B8" opacity={i % 2 === 0 ? 0.75 : 0.45} />
          ))}
        </svg>
      )}

      {showCrescent && (
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          className="absolute top-20 right-6 text-[#F5D692]/35 sm:top-24 sm:right-14"
        >
          <path
            d="M24 23.2A11.5 11.5 0 0 1 12.8 12c0-2.8 1-5.3 2.7-7.3A12 12 0 1 0 31.3 20.5a11.4 11.4 0 0 1-7.3 2.7Z"
            fill="currentColor"
          />
        </svg>
      )}
    </div>
  );
}
