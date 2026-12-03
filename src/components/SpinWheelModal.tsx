import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Disc3, RotateCw, Sparkles, X } from 'lucide-react';
import { GUEST_PROFILES, GuestProfile } from '../data/eventData';
import { musicBox } from '../utils/musicBox';

interface SpinWheelModalProps {
  onClose: () => void;
}

const PROMPT_PRESETS = [
  'Ai làm thử thách trước?',
  'Ai chọn bài Music Box?',
  'Ai khao đồ uống chặng này?',
  'Tự do',
];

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
  const [selectedPrompt, setSelectedPrompt] = useState<string>(PROMPT_PRESETS[0]);
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winner, setWinner] = useState<GuestProfile | null>(null);
  const [history, setHistory] = useState<Array<{ name: string; prompt: string; hex: string }>>([]);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSpinning) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      clearTimers();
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
        if (prev.length <= 2) return prev; // minimum 2 members on wheel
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

    // Small natural offset within the winning slice so landing feels organic
    const jitter = (Math.random() - 0.5) * sliceDeg * 0.55;
    const targetSliceCenter = winnerIdx * sliceDeg + sliceDeg / 2 + jitter;
    const desiredMod = (360 - (targetSliceCenter % 360) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const extraSpins = (6 + Math.floor(Math.random() * 2)) * 360;
    const nextRotation = rotation + extraSpins + delta;

    setRotation(nextRotation);

    // Schedule decelerating wheel peg ticks matching the 4.5s ease-out curve
    const tickTimesMs: number[] = [];
    const totalTicks = 26;
    for (let i = 0; i < totalTicks; i++) {
      const progress = i / (totalTicks - 1);
      // Cubic ease-in time spacing => ticks start fast and gradually slow down!
      const t = Math.round(Math.pow(progress, 2.35) * 4250);
      tickTimesMs.push(t);
    }
    tickTimesMs.forEach((ms) => {
      const id = window.setTimeout(() => {
        musicBox.playWheelTick();
      }, ms);
      timersRef.current.push(id);
    });

    const finishId = window.setTimeout(() => {
      setIsSpinning(false);
      setWinner(chosen);
      setHistory((prev) => [
        { name: chosen.tabLabel, prompt: selectedPrompt, hex: chosen.accentHex },
        ...prev.slice(0, 3),
      ]);
      musicBox.playStampSfx();
      confetti({
        particleCount: 70,
        spread: 68,
        origin: { y: 0.58 },
        colors: [chosen.accentHex, '#F5D692', '#FAF4E8', '#2E9E6B'],
      });
    }, 4550);
    timersRef.current.push(finishId);
  };

  const cx = 160;
  const cy = 160;
  const r = 136;
  const sliceDeg = 360 / Math.max(activeMembers.length, 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        if (!isSpinning) onClose();
      }}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 px-4 py-5 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D8B162]/40 bg-[#0D1E17] text-[#FAF4E8] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#0D1E17]/95 px-5 py-4 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-1.5 text-[#D8B162]">
              <Disc3 className="h-4 w-4" />
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
                MINI-GAME TẠI BÀN · NHÓM KEKE
              </span>
            </div>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8]">
              Vòng Quay 6 Thành Viên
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
          {/* Prompt Presets */}
          <div className="flex flex-wrap gap-1.5">
            {PROMPT_PRESETS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSpinning}
                onClick={() => setSelectedPrompt(prompt)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  selectedPrompt === prompt
                    ? 'border-[#D8B162] bg-[#173427] text-[#F5D692]'
                    : 'border-white/10 bg-white/[0.03] text-[#9BB4A7] hover:border-white/25'
                }`}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Luxury SVG Christmas Spin Wheel */}
          <div className="relative mx-auto flex w-full max-w-[290px] flex-col items-center sm:max-w-[310px]">
            {/* Top Golden Pointer Triangle */}
            <div className="z-10 -mb-3.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]">
              <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
                <polygon
                  points="14,23 2,3 26,3"
                  fill="#F5D692"
                  stroke="#0A1612"
                  strokeWidth="2"
                />
                <circle cx="14" cy="7" r="2.5" fill="#A62626" />
              </svg>
            </div>

            <div className="relative aspect-square w-full">
              <svg viewBox="0 0 320 320" className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.6)]">
                {/* Outer Antique Gold Frame */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={150}
                  fill="#10241B"
                  stroke="#D8B162"
                  strokeWidth="4"
                />
                {/* 12 Subtle Gold Rim Bulbs */}
                {Array.from({ length: 12 }).map((_, idx) => {
                  const pt = polarToCartesian(cx, cy, 143, idx * 30);
                  return (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r="2.4"
                      fill={idx % 2 === 0 ? '#FFF3C4' : '#D8B162'}
                      opacity={isSpinning ? 0.95 : 0.72}
                    />
                  );
                })}

                {/* Rotating Wheel Group */}
                <g
                  style={{
                    transformOrigin: `${cx}px ${cy}px`,
                    transform: `rotate(${rotation}deg)`,
                    transition: isSpinning
                      ? 'transform 4.5s cubic-bezier(0.14, 0.86, 0.2, 1)'
                      : 'none',
                  }}
                >
                  {activeMembers.map((member, idx) => {
                    const startDeg = -90 + idx * sliceDeg;
                    const endDeg = startDeg + sliceDeg;
                    const midDeg = startDeg + sliceDeg / 2;
                    const labelPos = polarToCartesian(cx, cy, 86, midDeg);
                    return (
                      <g key={member.slug}>
                        <path
                          d={describeSlice(cx, cy, r, startDeg, endDeg)}
                          fill={member.accentHex}
                          stroke="#FAF4E8"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill="#FAF4E8"
                          fontSize="12.5"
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
                </g>

                {/* Center Gold Medallion Hub */}
                <circle
                  cx={cx}
                  cy={cy}
                  r="23"
                  fill="#0D1E17"
                  stroke="#F5D692"
                  strokeWidth="3"
                />
                <circle cx={cx} cy={cy} r="7" fill="#D8B162" />
              </svg>
            </div>
          </div>

          {/* Winner Banner */}
          {winner && !isSpinning && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="rounded-xl border border-[#D8B162]/55 bg-gradient-to-r from-[#1A3527] via-[#152B20] to-[#261D14] px-4 py-3 text-center"
            >
              <p className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-[#F5D692] uppercase">
                {selectedPrompt === 'Tự do' ? 'GỌI TÊN NGƯỜI MAY MẮN' : selectedPrompt}
              </p>
              <p className="mt-1 font-serif text-xl font-bold text-[#FAF4E8]">{winner.name}</p>
            </motion.div>
          )}

          {/* Spin Button */}
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning || activeMembers.length < 2}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D8B162] px-5 py-2.5 text-sm font-bold text-[#0A1612] shadow-lg transition hover:bg-[#E7C378] active:scale-[0.99] disabled:opacity-60"
          >
            {isSpinning ? (
              <>
                <RotateCw className="h-4 w-4 animate-spin" />
                <span>Đang quay...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Quay Ngay ({activeMembers.length} thành viên)</span>
              </>
            )}
          </button>

          {/* Toggle Participants (handy if someone joins online & sits out a table game) */}
          <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
            <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#8AA698] uppercase">
              THÀNH VIÊN TRÊN VÒNG QUAY (BẤM ĐỂ BẬT/TẮT)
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
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      included
                        ? 'border-[#D8B162]/55 bg-[#163427] text-[#FAF4E8]'
                        : 'border-white/10 bg-white/[0.02] text-[#6D8679] line-through opacity-65'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.accentHex }}
                    />
                    <span>{p.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Spins */}
          {history.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#8AA698]">
              <span>Vừa quay trúng:</span>
              {history.map((h, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[10.5px] font-semibold text-[#DCE8E2]"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: h.hex }}
                  />
                  <span>{h.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
