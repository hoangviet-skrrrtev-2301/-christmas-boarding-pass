import { useState } from 'react';
import { motion } from 'framer-motion';
import { Snowflake, Sparkles, Volume2, VolumeX } from 'lucide-react';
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
    }, 680);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ duration: 0.45, delay: opening ? 0.25 : 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A1612]/96 px-5 backdrop-blur-md"
    >
      {/* Subtle festive warm glow behind envelope */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(185,43,39,0.28),rgba(216,177,98,0.1)_48%,transparent_72%)] blur-2xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: opening ? 1.04 : 1 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 flex w-full max-w-[400px] flex-col items-center text-center"
      >
        <p className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[#D8B162] uppercase">
          SPECIAL INVITATION • 2026
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#FAF4E8] sm:text-4xl">
          Bạn Có Một Thư Mời!
        </h1>
        <p className="mt-2 text-xs text-[#9BB4A7] sm:text-sm">
          Chuyến tàu Giáng sinh <span className="text-[#FAF4E8]">{EVENT_CONFIG.brandName}</span> đang chờ bạn check-in
        </p>

        {/* Interactive Crimson Wax-Seal Envelope */}
        <button
          type="button"
          onClick={() => triggerOpen(true)}
          aria-label="Mở phong bì thư mời"
          className="group relative mt-8 w-full max-w-[340px] cursor-pointer focus:outline-none"
        >
          {/* Envelope Body */}
          <div className="relative h-[215px] w-full overflow-hidden rounded-2xl border border-[#D8B162]/35 bg-gradient-to-b from-[#9E201D] to-[#741513] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.8)] transition-transform duration-300 group-hover:-translate-y-1">
            {/* Inner Cream Boarding Pass Peeking Out When Opening */}
            <motion.div
              initial={{ y: 38 }}
              animate={{ y: opening ? -42 : 28 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="mx-auto mt-6 w-[84%] rounded-xl border border-[#DFCFAE] bg-[#FAF4E8] px-4 py-3 text-left text-[#182620] shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] font-bold tracking-[0.18em] text-[#B92B27]">
                  BOARDING PASS
                </span>
                <Snowflake className="h-3.5 w-3.5 text-[#B92B27]" />
              </div>
              <p className="mt-1 font-serif text-sm font-bold text-[#14251E]">
                {EVENT_CONFIG.brandName} 2026
              </p>
              <p className="font-mono text-[10px] text-[#7A6B54]">FIRST CLASS • VIP GUEST</p>
            </motion.div>

            {/* Bottom V-Pocket Fold */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[125px]"
              style={{
                background: 'linear-gradient(180deg, #8F1C19 0%, #6E1311 100%)',
                clipPath: 'polygon(0 0, 50% 42%, 100% 0, 100% 100%, 0 100%)',
              }}
            />

            {/* Top Triangular Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={{ rotateX: opening ? -165 : 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
              style={{
                transformOrigin: 'top center',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[120px] bg-gradient-to-b from-[#B92B27] to-[#981F1C] shadow-lg"
            />

            {/* Gold Wax Seal */}
            <motion.div
              animate={{
                scale: opening ? 0.55 : [1, 1.05, 1],
                opacity: opening ? 0 : 1,
              }}
              transition={
                opening
                  ? { duration: 0.25 }
                  : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              }
              className="absolute top-[92px] left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F5DC9B]/80 bg-gradient-to-br from-[#E6C067] via-[#C6953B] to-[#8F641D] text-[#472C05] shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
            >
              <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-[#5C3A08]/35">
                <Sparkles className="h-3.5 w-3.5" />
                <span className="font-mono text-[9px] font-extrabold tracking-widest">
                  2026
                </span>
              </div>
            </motion.div>
          </div>
        </button>

        {/* Actions */}
        <div className="mt-7 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => triggerOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#D8B162] px-6 py-2.5 text-xs font-bold text-[#0A1612] shadow-lg shadow-black/35 transition hover:bg-[#E7C378]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Nhấn mở phong bì (kèm nhạc Noel)</span>
          </button>

          <button
            type="button"
            onClick={() => triggerOpen(false)}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8AA698] transition hover:text-[#FAF4E8]"
          >
            <VolumeX className="h-3 w-3" />
            <span>Mở không nhạc</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
