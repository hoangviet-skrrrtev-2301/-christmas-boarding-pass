import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Disc3, RotateCw, X } from 'lucide-react';
import { GUEST_PROFILES, GuestProfile } from '../data/eventData';
import { musicBox } from '../utils/musicBox';

interface SpinWheelModalProps {
  onClose: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export function SpinWheelModal({ onClose }: SpinWheelModalProps) {
  const [includedSlugs, setIncludedSlugs] = useState<string[]>(() =>
    GUEST_PROFILES.map((p) => p.slug)
  );
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winner, setWinner] = useState<GuestProfile | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Only cancel timers when modal unmounts (NOT when isSpinning toggles!)
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSpinning) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, isSpinning]);

  const activeMembers = useMemo(
    () => GUEST_PROFILES.filter((p) => includedSlugs.includes(p.slug)),
    [includedSlugs]
  );

  const toggleMember = (slug: string) => {
    if (isSpinning) return;
    setWinner(null);
    setIncludedSlugs((prev) => {
      if (prev.includes(slug)) {
        if (prev.length <= 2) return prev;
        return prev.filter((s) => s !== slug);
      }
      return [...prev, slug];
    });
  };

  const handleSpin = () => {
    if (isSpinning || activeMembers.length < 2) return;
    clearTimers();
    setIsSpinning(true);
    setWinner(null);

    const n = activeMembers.length;
    const sliceDeg = 360 / n;
    const winnerIdx = Math.floor(Math.random() * n);
    const chosen = activeMembers[winnerIdx];

    const jitter = (Math.random() - 0.5) * sliceDeg * 0.52;
    const targetSliceCenter = winnerIdx * sliceDeg + sliceDeg / 2 + jitter;
    const desiredMod = (360 - (targetSliceCenter % 360) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const extraSpins = (8 + Math.floor(Math.random() * 2)) * 360;
    const nextRotation = rotation + extraSpins + delta;

    setRotation(nextRotation);

    // Suspenseful decelerating peg ticks over 7 seconds
    const totalTicks = 36;
    for (let i = 0; i < totalTicks; i++) {
      const progress = i / (totalTicks - 1);
      const t = Math.round(Math.pow(progress, 2.45) * 6650);
      const id = window.setTimeout(() => {
        musicBox.playWheelTick();
      }, t);
      timersRef.current.push(id);
    }

    const finishId = window.setTimeout(() => {
      setIsSpinning(false);
      setWinner(chosen);
      setHistory((prev) => [chosen.tabLabel, ...prev.slice(0, 4)]);
      musicBox.playStampSfx();
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.58 },
        zIndex: 120,
        colors: ['#F5D692', '#D8B162', '#FAF4E8'],
      });
    }, 7050);
    timersRef.current.push(finishId);
  };

  const cx = 160;
  const cy = 160;
  const r = 142;
  const sliceDeg = 360 / Math.max(activeMembers.length, 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        if (!isSpinning) onClose();
      }}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/82 px-4 py-5"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#D8B162]/35 bg-[#0D1E17] text-[#FAF4E8] shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <div className="flex items-center gap-1.5 text-[#D8B162]">
              <Disc3 className="h-4 w-4" />
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
                NHÓM KEKE
              </span>
            </div>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8]">
              Vòng Quay May Mắn
            </h3>
          </div>
          <button
            type="button"
            disabled={isSpinning}
            onClick={onClose}
            aria-label="Đóng vòng quay"
            className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-white/25 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* GPU-Composited Minimalist Two-Tone Pine & Gold Wheel (zero drop-shadow lag!) */}
          <div className="relative mx-auto flex w-full max-w-[280px] flex-col items-center sm:max-w-[300px]">
            {/* Top Pointer */}
            <div className="z-10 -mb-3">
              <svg width="24" height="20" viewBox="0 0 24 20" aria-hidden="true">
                <polygon
                  points="12,19 2,2 22,2"
                  fill="#F5D692"
                  stroke="#0A1612"
                  strokeWidth="2"
                />
              </svg>
            </div>

            <div className="relative aspect-square w-full rounded-full border-[3px] border-[#D8B162] bg-[#0B1A14] p-1 shadow-[0_14px_30px_rgba(0,0,0,0.55)]">
              {/* GPU-accelerated rotating container */}
              <div
                className="h-full w-full"
                style={{
                  transform: `rotate3d(0, 0, 1, ${rotation}deg)`,
                  transition: isSpinning
                    ? 'transform 7s cubic-bezier(0.12, 0.88, 0.16, 1)'
                    : 'none',
                  willChange: 'transform',
                }}
              >
                <svg viewBox="0 0 320 320" className="h-full w-full">
                  {activeMembers.map((member, idx) => {
                    const startDeg = -90 + idx * sliceDeg;
                    const endDeg = startDeg + sliceDeg;
                    const midDeg = startDeg + sliceDeg / 2;
                    const labelPos = polarToCartesian(cx, cy, 90, midDeg);
                    // Subtle pine tones — uses 3 shades when odd count so first & last slices never match
                    const palette =
                      activeMembers.length % 2 === 1
                        ? ['#1A3D2E', '#122B20', '#0C1F17']
                        : ['#18392B', '#10261D'];
                    const fill =
                      activeMembers.length === 5 && idx === 4
                        ? palette[1]
                        : palette[idx % palette.length];
                    return (
                      <g key={member.slug}>
                        <path
                          d={describeSlice(cx, cy, r, startDeg, endDeg)}
                          fill={fill}
                          stroke="#D8B162"
                          strokeOpacity="0.45"
                          strokeWidth="1.2"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill="#FAF4E8"
                          fontSize="13"
                          fontWeight="700"
                          fontFamily='"Be Vietnam Pro", sans-serif'
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midDeg + 90}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {member.tabLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Static Center Hub */}
              <div className="pointer-events-none absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F5D692] bg-[#0D1E17]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D8B162]" />
              </div>
            </div>
          </div>

          {/* Winner Result */}
          {winner && !isSpinning && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-[#D8B162]/50 bg-[#152E22] px-4 py-3 text-center"
            >
              <p className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
                KẾT QUẢ VÒNG QUAY
              </p>
              <p className="mt-1 font-serif text-xl font-bold text-[#FAF4E8]">{winner.name}</p>
            </motion.div>
          )}

          {/* Spin Button */}
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning || activeMembers.length < 2}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D8B162] px-5 py-2.5 text-sm font-bold text-[#0A1612] transition hover:bg-[#E7C378] active:scale-[0.99] disabled:opacity-60"
          >
            {isSpinning ? (
              <>
                <RotateCw className="h-4 w-4 animate-spin" />
                <span>Đang quay...</span>
              </>
            ) : (
              <span>Quay Ngay ({activeMembers.length} thành viên)</span>
            )}
          </button>

          {/* Toggle Members */}
          <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
            <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#8AA698] uppercase">
              THÀNH VIÊN THAM GIA (BẤM ĐỂ BẬT/TẮT)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GUEST_PROFILES.map((p) => {
                const included = includedSlugs.includes(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    disabled={isSpinning}
                    onClick={() => toggleMember(p.slug)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      included
                        ? 'border-[#D8B162]/55 bg-[#163427] text-[#FAF4E8]'
                        : 'border-white/10 bg-white/[0.02] text-[#6D8679] line-through opacity-65'
                    }`}
                  >
                    {p.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {history.length > 0 && (
            <p className="text-[11px] text-[#8AA698]">
              Lịch sử gần nhất: <span className="text-[#DCE8E2]">{history.join(' · ')}</span>
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
