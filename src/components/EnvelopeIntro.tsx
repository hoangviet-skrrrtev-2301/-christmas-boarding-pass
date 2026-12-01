import { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventData';

interface EnvelopeIntroProps {
  onOpen: (withMusic: boolean) => void;
}

export function EnvelopeIntro({ onOpen }: EnvelopeIntroProps) {
  const [opening, setOpening] = useState(false);

  const triggerOpen = (withMusic: boolean) => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen(withMusic);
    }, 950);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ duration: 0.45, delay: opening ? 0.55 : 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#08130F] px-5"
    >
      {/* Warm candlelit ambient vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(165,36,36,0.22)_0%,rgba(216,177,98,0.08)_32%,rgba(8,19,15,0.96)_72%)]"
      />

      {/* Delicate floating gold light dust */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { top: '22%', left: '28%', size: 4, delay: 0 },
          { top: '30%', left: '72%', size: 3, delay: 0.8 },
          { top: '68%', left: '24%', size: 3, delay: 1.4 },
          { top: '72%', left: '76%', size: 4, delay: 0.4 },
          { top: '42%', left: '18%', size: 2.5, delay: 1.1 },
          { top: '52%', left: '82%', size: 2.5, delay: 1.7 },
        ].map((dot, idx) => (
          <motion.span
            key={idx}
            animate={{ opacity: [0.15, 0.75, 0.15], scale: [0.9, 1.3, 0.9] }}
            transition={{ duration: 3.4, repeat: Infinity, delay: dot.delay, ease: 'easeInOut' }}
            style={{
              top: dot.top,
              left: dot.left,
              width: dot.size,
              height: dot.size,
            }}
            className="absolute rounded-full bg-[#F5D692] shadow-[0_0_12px_rgba(245,214,146,0.9)]"
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 flex w-full max-w-[440px] flex-col items-center text-center"
      >
        {/* Editorial Heading */}
        <p className="font-mono text-[10px] font-semibold tracking-[0.32em] text-[#D8B162]/90 uppercase">
          {EVENT_CONFIG.brandName} · DECEMBER 2026
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#FAF4E8] sm:text-4xl">
          Thư Mời Giáng Sinh
        </h1>
        <p className="mt-2.5 text-xs leading-relaxed text-[#9BB4A7] sm:text-sm">
          Chạm vào dấu sáp để mở tấm Boarding Pass dành riêng cho bạn
        </p>

        {/* Luxury Stationery Envelope with 3D Perspective */}
        <div
          className="relative mt-10 w-full max-w-[360px]"
          style={{ perspective: '1100px' }}
        >
          <button
            type="button"
            onClick={() => triggerOpen(true)}
            aria-label="Mở thư mời Giáng sinh"
            className="group relative block w-full cursor-pointer focus:outline-none"
          >
            {/* Soft grounded drop shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 left-1/2 h-8 w-[84%] -translate-x-1/2 rounded-full bg-black/65 blur-xl transition-all duration-500 group-hover:w-[88%] group-hover:bg-black/75"
            />

            {/* Envelope Container (16:10 luxury stationery proportion) */}
            <div className="relative aspect-[16/10] w-full transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
              {/* 1. Back Interior Wall (Warm Champagne Gold Liner) */}
              <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-gradient-to-b from-[#691316] to-[#4A0C0E] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] ring-1 ring-[#D8B162]/30">
                {/* Gold foil liner pattern visible once flap opens */}
                <div
                  className="absolute inset-[5px] rounded-[13px] opacity-90"
                  style={{
                    background:
                      'linear-gradient(145deg, #E8CA82 0%, #C79B46 50%, #9E7326 100%)',
                  }}
                />
              </div>

              {/* 2. Inner Cream Boarding Pass — Hidden cleanly inside until opened */}
              <motion.div
                initial={{ y: 24, opacity: 0, scale: 0.94 }}
                animate={
                  opening
                    ? { y: -78, opacity: 1, scale: 1 }
                    : { y: 24, opacity: 0, scale: 0.94 }
                }
                transition={{ duration: 0.56, delay: opening ? 0.24 : 0, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-x-[8%] top-[14%] z-20 rounded-xl border border-[#DFCFAE] bg-[#FAF4E8] px-5 py-4 text-left text-[#182620] shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[#E6D9C0] pb-2">
                  <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#B92B27]">
                    VIP BOARDING PASS
                  </span>
                  <span className="font-mono text-[9px] font-semibold text-[#7C6D56]">
                    {EVENT_CONFIG.flightNumber}
                  </span>
                </div>
                <p className="mt-2 font-serif text-base font-bold text-[#14251E]">
                  {EVENT_CONFIG.brandName} 2026
                </p>
                <p className="mt-0.5 text-[11px] text-[#665947]">
                  Chuyến tàu Giáng sinh của hội bạn thân
                </p>
              </motion.div>

              {/* 3. Front Envelope Pocket (SVG with realistic side & bottom folds + gold hairline) */}
              <svg
                viewBox="0 0 360 225"
                className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="envLeft" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#851A1D" />
                    <stop offset="100%" stopColor="#5D0F12" />
                  </linearGradient>
                  <linearGradient id="envRight" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C171A" />
                    <stop offset="100%" stopColor="#550D10" />
                  </linearGradient>
                  <linearGradient id="envBottom" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#941F23" />
                    <stop offset="100%" stopColor="#631013" />
                  </linearGradient>
                  <clipPath id="envClip">
                    <rect x="0" y="0" width="360" height="225" rx="18" ry="18" />
                  </clipPath>
                </defs>

                <g clipPath="url(#envClip)">
                  {/* Left triangular fold */}
                  <polygon points="0,0 185,118 0,225" fill="url(#envLeft)" />
                  {/* Right triangular fold */}
                  <polygon points="360,0 175,118 360,225" fill="url(#envRight)" />
                  {/* Bottom pocket fold */}
                  <polygon
                    points="0,225 162,108 180,100 198,108 360,225"
                    fill="url(#envBottom)"
                  />
                  {/* Subtle seam shadows & gold foil accents */}
                  <polyline
                    points="0,225 180,104 360,225"
                    fill="none"
                    stroke="rgba(245, 214, 146, 0.22)"
                    strokeWidth="1"
                  />
                  {/* Delicate gold embossed bottom-right typography */}
                  <text
                    x="180"
                    y="198"
                    textAnchor="middle"
                    fill="rgba(245, 214, 146, 0.55)"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    letterSpacing="3.2"
                  >
                    FOR MY FAVORITE PEOPLE
                  </text>
                </g>

                {/* Crisp outer gold hairline border */}
                <rect
                  x="0.75"
                  y="0.75"
                  width="358.5"
                  height="223.5"
                  rx="17.5"
                  ry="17.5"
                  fill="none"
                  stroke="rgba(216, 177, 98, 0.35)"
                  strokeWidth="1.2"
                />
              </svg>

              {/* 4. Top Triangular Flap (Animated 3D Opening) */}
              <motion.div
                initial={{ rotateX: 0, zIndex: 35 }}
                animate={{ rotateX: opening ? -175 : 0, zIndex: opening ? 10 : 35 }}
                transition={{
                  rotateX: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
                  zIndex: { delay: opening ? 0.2 : 0, duration: 0.01 },
                }}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 h-[59%]"
              >
                <svg
                  viewBox="0 0 360 133"
                  className="h-full w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.42)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="envTopFlap" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A62428" />
                      <stop offset="65%" stopColor="#891A1D" />
                      <stop offset="100%" stopColor="#6D1215" />
                    </linearGradient>
                  </defs>
                  {/* Rounded top corners matching envelope + crisp V point */}
                  <path
                    d="M 18 0 L 342 0 Q 360 0 360 18 L 194 123 Q 180 132 166 123 L 0 18 Q 0 0 18 0 Z"
                    fill="url(#envTopFlap)"
                  />
                  {/* Thin gold trim along the V flap edge */}
                  <path
                    d="M 2 18 L 166 121 Q 180 130 194 121 L 358 18"
                    fill="none"
                    stroke="rgba(245, 214, 146, 0.45)"
                    strokeWidth="1.2"
                  />
                </svg>
              </motion.div>

              {/* 5. Sculpted Organic Gold Wax Seal */}
              <motion.div
                animate={
                  opening
                    ? { scale: 0.7, opacity: 0, y: -12 }
                    : { scale: [1, 1.04, 1], opacity: 1, y: 0 }
                }
                transition={
                  opening
                    ? { duration: 0.24 }
                    : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                }
                className="pointer-events-none absolute top-[55%] left-1/2 z-40 h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
              >
                <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                  <defs>
                    <radialGradient id="waxGold" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#F8E2A6" />
                      <stop offset="45%" stopColor="#D4A44A" />
                      <stop offset="85%" stopColor="#9D6F20" />
                      <stop offset="100%" stopColor="#724D12" />
                    </radialGradient>
                    <radialGradient id="waxInner" cx="40%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#E6BE68" />
                      <stop offset="70%" stopColor="#B88730" />
                      <stop offset="100%" stopColor="#855C18" />
                    </radialGradient>
                  </defs>
                  {/* Organic melted wax edge */}
                  <path
                    d="M50 5 C61 4, 72 9, 80 17 C89 24, 95 36, 94 49 C96 62, 89 74, 80 83 C71 91, 59 96, 47 94 C34 95, 22 90, 15 80 C7 71, 4 58, 6 46 C5 34, 11 22, 20 15 C29 8, 39 4, 50 5 Z"
                    fill="url(#waxGold)"
                  />
                  {/* Raised rim */}
                  <circle
                    cx="50"
                    cy="50"
                    r="34"
                    fill="url(#waxInner)"
                    stroke="rgba(255, 244, 210, 0.55)"
                    strokeWidth="2"
                  />
                  {/* Inner recessed ring */}
                  <circle
                    cx="50"
                    cy="50"
                    r="28"
                    fill="none"
                    stroke="rgba(90, 56, 8, 0.42)"
                    strokeWidth="1.2"
                  />
                  {/* Embossed 8-point Christmas Star */}
                  <path
                    d="M50 28 L53.2 44 L66 37 L56 49.5 L72 50 L56 50.5 L66 63 L53.2 56 L50 72 L46.8 56 L34 63 L44 50.5 L28 50 L44 49.5 L34 37 L46.8 44 Z"
                    fill="#5C3A08"
                    opacity="0.72"
                  />
                  <circle cx="50" cy="50" r="3.2" fill="#F8E2A6" opacity="0.85" />
                </svg>
              </motion.div>
            </div>
          </button>
        </div>

        {/* Refined Minimal Actions */}
        <div className="mt-9 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => triggerOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#F0D38C]/50 bg-gradient-to-b from-[#DFB868] to-[#C2953F] px-7 py-2.5 text-xs font-bold tracking-wide text-[#181207] shadow-[0_12px_30px_-8px_rgba(216,177,98,0.55)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Mở thư mời (kèm nhạc Noel)</span>
          </button>

          <button
            type="button"
            onClick={() => triggerOpen(false)}
            className="inline-flex items-center gap-1.5 text-xs text-[#7E998B] transition hover:text-[#FAF4E8]"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Mở không nhạc</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
