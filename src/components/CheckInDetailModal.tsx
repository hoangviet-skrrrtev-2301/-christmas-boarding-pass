import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Gift, MapPin, Sparkles, Ticket, X } from 'lucide-react';
import {
  ActivityOption,
  CrewCheckIn,
  LocationOption,
  TIME_OPTIONS,
  resolveGuestProfile,
} from '../data/eventData';

interface CheckInDetailModalProps {
  member: CrewCheckIn;
  allLocations: LocationOption[];
  allActivities: ActivityOption[];
  onPreviewOnTicket: (member: CrewCheckIn) => void;
  onClose: () => void;
}

const STATUS_BADGE: Record<CrewCheckIn['status'], { label: string; cls: string }> = {
  going: { label: 'Chắc chắn đi', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25' },
  online: { label: 'Tham gia Online', cls: 'bg-sky-500/15 text-sky-300 border-sky-400/25' },
  maybe: { label: '90% sẽ đi', cls: 'bg-amber-500/15 text-amber-300 border-amber-400/25' },
  declined: { label: 'Hẹn dịp sau', cls: 'bg-rose-500/15 text-rose-300 border-rose-400/25' },
};

export function CheckInDetailModal({
  member,
  allLocations,
  allActivities,
  onPreviewOnTicket,
  onClose,
}: CheckInDetailModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const profile = resolveGuestProfile(member.name);
  const accentHex = profile?.accentHex ?? '#D8B162';
  const time = TIME_OPTIONS.find((t) => t.id === member.timeId);
  const locs = (member.locationIds || [])
    .map((id) => allLocations.find((l) => l.id === id))
    .filter((l): l is LocationOption => Boolean(l));
  const acts = (member.activityIds || [])
    .map((id) => allActivities.find((a) => a.id === id))
    .filter((a): a is ActivityOption => Boolean(a));
  const badge = STATUS_BADGE[member.status];

  const missions = member.mission
    ? member.mission.split(' + ').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 px-4 py-5 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#D8B162]/35 bg-[#0D1E17] text-[#FAF4E8] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
      >
        {/* Top accent strip */}
        <div className="h-1 w-full shrink-0" style={{ backgroundColor: accentHex }} />

        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: accentHex }}
              />
              <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                {member.submissionOrder ? `LƯỢT #${member.submissionOrder}` : 'ĐÃ CHECK-IN'}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
              >
                {badge.label}
              </span>
            </div>
            <h3 className="mt-1.5 font-serif text-lg leading-snug font-bold text-[#FAF4E8] sm:text-xl">
              {member.name}
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9EB8AA]">
              <Calendar className="h-3 w-3 text-[#D8B162]" />
              <span>
                {time?.dateLabel ?? member.timeId} · {member.customTime || time?.defaultTime}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết check-in"
            className="shrink-0 rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-white/25 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body — clean, readable, zero truncation */}
        <div className="space-y-4 overflow-y-auto px-5 py-4">
          {/* Itinerary Stops */}
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
              <MapPin className="h-3 w-3" />
              <span>HÀNH TRÌNH ĐÃ CHỌN ({locs.length})</span>
            </p>
            {locs.length > 0 ? (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {locs.map((loc, idx) => (
                  <span
                    key={loc.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[#E5EFE9]"
                  >
                    <span className="font-mono text-[10px] text-[#D8B162]">{idx + 1}.</span>
                    <span>{loc.name}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-xs italic text-[#8AA698]">
                Đi đâu cũng được, theo số đông
              </p>
            )}
          </div>

          {/* Activities */}
          {acts.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#8AA698] uppercase">
                HOẠT ĐỘNG ({acts.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {acts.map((act) => (
                  <span
                    key={act.id}
                    className="rounded-full border border-[#D8B162]/25 bg-[#D8B162]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#F1DFB4]"
                  >
                    {act.shortName}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Wishlist */}
          {member.wishlist?.trim() && (
            <div className="rounded-xl border border-[#D8B162]/30 bg-[#D8B162]/[0.07] p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#F5D692] uppercase">
                <Gift className="h-3 w-3" />
                <span>WISHLIST GIÁNG SINH</span>
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F5E9CE]">
                {member.wishlist.trim()}
              </p>
            </div>
          )}

          {/* Personal Missions & Secret #3 */}
          {(missions.length > 0 || member.secretMission) && (
            <div className="space-y-2.5 rounded-xl border border-dashed border-[#D8B162]/30 bg-white/[0.02] p-3.5">
              {missions.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                    <Sparkles className="h-3 w-3" />
                    <span>THỬ THÁCH CÁ NHÂN</span>
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#DCE8E2]">
                    {missions.map((m, i) => (
                      <li key={i}>
                        <span className="font-mono text-[11px] text-[#D8B162]">{i + 1}.</span> {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {member.secretMission && (
                <div className={missions.length > 0 ? 'border-t border-white/10 pt-2.5' : ''}>
                  <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#F2A7A3] uppercase">
                    THỬ THÁCH BÍ MẬT #3
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#F7D7D5]">
                    {member.secretMission}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Personal Note */}
          {member.note?.trim() && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#8AA698] uppercase">
                LỜI NHẮN GỬI NHÓM KEKE
              </p>
              <p className="mt-1.5 font-serif text-sm leading-relaxed italic text-[#E7F0EB]">
                “{member.note.trim()}”
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-white/10 bg-[#0A1812] px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onPreviewOnTicket(member);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8B162]/45 bg-[#D8B162]/14 px-3.5 py-2 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/24"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>Xem trên khung vé</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/12"
          >
            Đóng
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
