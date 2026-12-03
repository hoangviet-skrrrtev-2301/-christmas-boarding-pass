import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CrewCheckIn, GUEST_PROFILES } from '../data/eventData';
import { musicBox } from '../utils/musicBox';

interface InteractivePineTreeProps {
  crewList: CrewCheckIn[];
}

// Graceful coordinates across the 3 pine tree tiers (viewBox 0 0 320 340)
const ORNAMENT_POSITIONS: Array<{ x: number; y: number }> = [
  { x: 160, y: 112 }, // Top tier center
  { x: 122, y: 168 }, // Mid tier left
  { x: 198, y: 168 }, // Mid tier right
  { x: 96, y: 230 }, // Bottom tier left
  { x: 160, y: 222 }, // Bottom tier center
  { x: 224, y: 230 }, // Bottom tier right
];

export function InteractivePineTree({ crewList }: InteractivePineTreeProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [ringKey, setRingKey] = useState<number>(0);

  const checkinByName = useMemo(() => {
    const map = new Map<string, CrewCheckIn>();
    for (const c of crewList) {
      map.set(c.name.trim().toLowerCase(), c);
    }
    return map;
  }, [crewList]);

  const litCount = useMemo(
    () =>
      GUEST_PROFILES.filter((p) => checkinByName.has(p.name.trim().toLowerCase())).length,
    [checkinByName]
  );

  const activeProfile = GUEST_PROFILES[selectedIdx] ?? GUEST_PROFILES[0];
  const activeCheckIn = checkinByName.get(activeProfile.name.trim().toLowerCase()) ?? null;

  const handleTapOrnament = (idx: number) => {
    setSelectedIdx(idx);
    setRingKey((k) => k + 1);
    musicBox.playOrnamentChime(idx);
  };

  return (
    <section className="mt-16 border-t border-white/10 pt-10 sm:mt-20 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
            CÂY THÔNG NHÓM KEKE · 6 QUẢ CHÂU
          </span>
          <h2 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8] sm:text-2xl">
            Chạm Vào Từng Quả Châu Để Nghe Chuông &amp; Mở Lời Chúc
          </h2>
          <p className="mt-1 text-xs text-[#8AA698]">
            Mỗi thành viên check-in sẽ tự động thắp sáng quả châu mang màu chủ đạo của mình trên cây
            thông
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B162]/35 bg-[#D8B162]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#F5D692]">
          <Sparkles className="h-3 w-3" />
          <span>{litCount}/6 quả châu sáng</span>
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-5 rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#0E221A] to-[#091611] p-4 sm:mt-6 sm:gap-6 sm:p-7 lg:grid-cols-12">
        {/* LEFT: Interactive Snow-Dusted Pine Tree with 6 Glass Ornaments */}
        <div className="flex flex-col items-center lg:col-span-5">
          <svg
            viewBox="0 0 320 336"
            className="h-auto w-full max-w-[225px] select-none sm:max-w-[290px]"
            aria-label="Cây thông Giáng sinh Nhóm Keke với 6 quả châu"
          >
            {/* Subtle Snow Ground Mound */}
            <ellipse cx="160" cy="314" rx="112" ry="12" fill="#E8F1EC" opacity="0.14" />

            {/* Tree Trunk */}
            <rect x="145" y="274" width="30" height="36" rx="4" fill="#5A3924" />
            <rect x="149" y="274" width="7" height="36" fill="#714A31" opacity="0.55" />

            {/* Bottom Pine Tier */}
            <path
              d="M 160 156 L 52 276 Q 160 292 268 276 Z"
              fill="#123829"
              stroke="#1E523D"
              strokeWidth="1.5"
            />
            {/* Mid Pine Tier */}
            <path
              d="M 160 104 L 74 206 Q 160 220 246 206 Z"
              fill="#164331"
              stroke="#245F47"
              strokeWidth="1.5"
            />
            {/* Top Pine Tier */}
            <path
              d="M 160 52 L 102 142 Q 160 154 218 142 Z"
              fill="#1B503B"
              stroke="#2C6F54"
              strokeWidth="1.5"
            />

            {/* Delicate Gold Fairy Garlands Draped Across Tiers */}
            <path
              d="M 116 124 Q 160 144 204 124"
              fill="none"
              stroke="#D8B162"
              strokeWidth="1.4"
              strokeDasharray="3 4"
              opacity="0.7"
            />
            <path
              d="M 88 188 Q 160 212 232 188"
              fill="none"
              stroke="#D8B162"
              strokeWidth="1.4"
              strokeDasharray="3 4"
              opacity="0.7"
            />
            <path
              d="M 68 252 Q 160 276 252 252"
              fill="none"
              stroke="#D8B162"
              strokeWidth="1.4"
              strokeDasharray="3 4"
              opacity="0.65"
            />

            {/* Golden Star Topper (glows warmly when all 6/6 ornaments are lit!) */}
            {litCount >= 6 && (
              <circle cx="160" cy="40" r="24" fill="#F5D692" opacity="0.22" />
            )}
            <polygon
              points="160,20 165,34 180,34 168,43 172,57 160,48 148,57 152,43 140,34 155,34"
              fill={litCount >= 6 ? '#FFF2B2' : '#D8B162'}
              stroke="#FAF4E8"
              strokeWidth="1"
            />

            {/* 6 Interactive Member Glass Ornaments */}
            {GUEST_PROFILES.map((profile, idx) => {
              const pos = ORNAMENT_POSITIONS[idx];
              const isLit = checkinByName.has(profile.name.trim().toLowerCase());
              const isSelected = selectedIdx === idx;
              const radius = isSelected ? 19 : 16.5;

              return (
                <g
                  key={profile.slug}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleTapOrnament(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTapOrnament(idx);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                  aria-label={`Quả châu của ${profile.name}`}
                >
                  {/* Soft glow halo for lit or selected ornament */}
                  {(isLit || isSelected) && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={radius + 7}
                      fill={profile.accentHex}
                      opacity={isSelected ? 0.38 : 0.22}
                    />
                  )}

                  {/* Hanging string & gold ornament cap */}
                  <line
                    x1={pos.x}
                    y1={pos.y - radius - 9}
                    x2={pos.x}
                    y2={pos.y - radius}
                    stroke="#D8B162"
                    strokeWidth="1.4"
                  />
                  <rect
                    x={pos.x - 4}
                    y={pos.y - radius - 3}
                    width="8"
                    height="4"
                    rx="1"
                    fill="#F5D692"
                  />

                  {/* Glass Bauble Body */}
                  <motion.g
                    key={isSelected ? `ring-${idx}-${ringKey}` : `idle-${idx}`}
                    animate={
                      isSelected
                        ? { rotate: [0, -11, 9, -5, 2, 0] }
                        : { rotate: 0 }
                    }
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    style={{ transformOrigin: `${pos.x}px ${pos.y - radius}px` }}
                  >
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={radius}
                      fill={profile.accentHex}
                      fillOpacity={isLit ? 0.96 : 0.45}
                      stroke={isSelected ? '#FFF3C4' : isLit ? '#F5D692' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isSelected ? 2.4 : 1.4}
                    />
                    {/* Glossy glass highlight */}
                    <ellipse
                      cx={pos.x - radius * 0.34}
                      cy={pos.y - radius * 0.32}
                      rx={radius * 0.24}
                      ry={radius * 0.14}
                      transform={`rotate(-32, ${pos.x - radius * 0.34}, ${pos.y - radius * 0.32})`}
                      fill="#FFFFFF"
                      opacity={isLit ? 0.55 : 0.25}
                    />
                    {/* Initial letter */}
                    <text
                      x={pos.x}
                      y={pos.y + 1}
                      fill="#FAF4E8"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily='"JetBrains Mono", monospace'
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {idx + 1}
                    </text>
                  </motion.g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* RIGHT: Ornament Blessing & Member Quick Switcher */}
        <div className="space-y-4 lg:col-span-7">
          {/* Quick-tap 6 Ornament Chips */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {GUEST_PROFILES.map((profile, idx) => {
              const isLit = checkinByName.has(profile.name.trim().toLowerCase());
              const isSelected = selectedIdx === idx;
              return (
                <button
                  key={profile.slug}
                  type="button"
                  onClick={() => handleTapOrnament(idx)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    isSelected
                      ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
                      : 'border-white/10 bg-white/[0.025] text-[#AFC6BA] hover:border-white/25'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: profile.accentHex,
                        boxShadow: isLit ? `0 0 8px ${profile.accentHex}` : undefined,
                      }}
                    />
                    <span className="truncate">{profile.tabLabel}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[9.5px] text-[#8AA698]">#{idx + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Ornament Detail Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProfile.slug}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-[#D8B162]/30 bg-white/[0.03] p-5"
              style={{ borderLeftWidth: '4px', borderLeftColor: activeProfile.accentHex }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                    QUẢ CHÂU #{selectedIdx + 1} · {activeProfile.ticketClass}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-bold text-[#FAF4E8] sm:text-xl">
                    {activeProfile.name}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    activeCheckIn
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-white/[0.07] text-[#8AA698]'
                  }`}
                >
                  {activeCheckIn ? 'Đã sáng đèn' : 'Chưa check-in'}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#E4EFE9] sm:text-sm">
                “{activeProfile.greeting}”
              </p>

              <div className="mt-3.5 rounded-xl border border-[#D8B162]/20 bg-[#D8B162]/[0.06] px-3.5 py-2.5 text-xs text-[#EAE0CA]">
                <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#D8B162] uppercase">
                  Đặc quyền riêng —{' '}
                </span>
                <span>{activeProfile.vipPerk}</span>
              </div>

              {activeCheckIn && (activeCheckIn.wishlist?.trim() || activeCheckIn.note?.trim()) && (
                <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs">
                  {activeCheckIn.wishlist?.trim() && (
                    <p className="text-[#F5D692]">
                      <span className="font-mono text-[9.5px] uppercase opacity-75">Wishlist: </span>
                      {activeCheckIn.wishlist.trim()}
                    </p>
                  )}
                  {activeCheckIn.note?.trim() && (
                    <p className="italic text-[#B5CBBF]">“{activeCheckIn.note.trim()}”</p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
