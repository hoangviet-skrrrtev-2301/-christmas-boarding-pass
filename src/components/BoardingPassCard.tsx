import { forwardRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrainFront } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  ActivityOption,
  DEFAULT_GUEST_PROFILE,
  DRESS_CODE,
  EVENT_CONFIG,
  GuestProfile,
  LocationOption,
  RsvpStatus,
  TimeOption,
} from '../data/eventData';
import { buildMemberMemoryUrl, createQrMatrix } from '../utils/qrHelper';

interface BoardingPassCardProps {
  passengerName: string;
  guestProfile: GuestProfile | null;
  selectedTime: TimeOption;
  customTime: string;
  selectedLocations: LocationOption[];
  selectedActivityIds: string[];
  allActivities?: ActivityOption[];
  status: RsvpStatus;
  wishlist?: string;
  note: string;
  mission: string;
  bonusMission?: string;
  secretMission?: string;
  groupMission: string;
  isConfirmed: boolean;
  bookingCode: string;
}

const STATUS_META: Record<RsvpStatus, { label: string; bg: string }> = {
  going: { label: 'CHẮC CHẮN ĐI', bg: '#164234' },
  online: { label: 'THAM GIA ONLINE', bg: '#244B63' },
  maybe: { label: '90% SẼ ĐI', bg: '#9A6518' },
  declined: { label: 'HẸN DỊP SAU', bg: '#6E2B2B' },
};

function MemoryQrGraphic({
  url,
  accentHex,
  label,
}: {
  url: string;
  accentHex: string;
  label: string;
}) {
  const { size, rects } = useMemo(() => {
    const matrix = createQrMatrix(url);
    const cells: Array<{ x: number; y: number }> = [];
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.isDark(r, c)) {
          cells.push({ x: c, y: r });
        }
      }
    }
    return { size: matrix.size, rects: cells };
  }, [url]);

  const quiet = 2;
  const viewSize = size + quiet * 2;

  return (
    <a
      href={url}
      title={`Quét hoặc bấm để xem Album Kỷ Niệm của ${label}`}
      className="group relative block rounded-xl bg-white p-1.5 shadow-sm transition hover:scale-[1.03]"
      style={{ border: `1.5px solid ${accentHex}45` }}
    >
      <svg
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        className="h-[78px] w-[78px] sm:h-[84px] sm:w-[84px]"
        shapeRendering="crispEdges"
        aria-label={`Mã QR dẫn tới Album Kỷ Niệm của ${label}`}
      >
        <rect x={0} y={0} width={viewSize} height={viewSize} fill="#FFFFFF" />
        {rects.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.x + quiet}
            y={cell.y + quiet}
            width={1}
            height={1}
            fill="#14241D"
          />
        ))}
      </svg>
    </a>
  );
}

export const BoardingPassCard = forwardRef<HTMLDivElement, BoardingPassCardProps>(
  function BoardingPassCard(
    {
      passengerName,
      guestProfile,
      selectedTime,
      customTime,
      selectedLocations,
      selectedActivityIds,
      allActivities = ACTIVITY_OPTIONS,
      status,
      wishlist = '',
      note,
      mission,
      bonusMission,
      secretMission,
      groupMission,
      isConfirmed,
      bookingCode,
    },
    ref
  ) {
    const profile = guestProfile ?? DEFAULT_GUEST_PROFILE;
    const displayName = passengerName.trim() || 'THÀNH VIÊN KEKE';
    const qrLabel = guestProfile?.tabLabel ?? (passengerName.trim() || 'Nhóm Keke');
    const memoryQrUrl = useMemo(
      () => buildMemberMemoryUrl(passengerName, guestProfile),
      [passengerName, guestProfile]
    );
    const chosenActivities = allActivities.filter((a) =>
      selectedActivityIds.includes(a.id)
    );
    const statusInfo = STATUS_META[status];
    const displayTime = customTime.trim() || selectedTime.defaultTime;

    const destinationHeadline =
      selectedLocations.length === 0
        ? 'FLEX'
        : selectedLocations.length === 1
          ? selectedLocations[0].code
          : selectedLocations.length === 2
            ? `${selectedLocations[0].code} · ${selectedLocations[1].code}`
            : `${selectedLocations[0].code} +${selectedLocations.length - 1}`;

    return (
      <div
        ref={ref}
        className="paper-card relative mx-auto w-full overflow-hidden rounded-[22px] text-[#182620] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.75)]"
      >
        {/* Personalized Accent Header */}
        <div
          className="relative flex items-center justify-between gap-2 overflow-hidden px-4 py-3.5 text-[#FAF4E8] transition-colors duration-300 sm:px-5"
          style={{ backgroundColor: profile.accentHex }}
        >
          {/* Delicate twinkling champagne-gold crystal snowflakes tucked cleanly in header sky */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg
              viewBox="0 0 24 24"
              className="animate-ticket-sparkle absolute top-1.5 right-[30%] h-3.5 w-3.5 text-[#F5D692]"
              style={{ animationDelay: '0s', animationDuration: '3.6s' }}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              className="animate-ticket-sparkle absolute bottom-1.5 right-[22%] h-3 w-3 text-[#FCE7A8]"
              style={{ animationDelay: '1.1s', animationDuration: '3.1s' }}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
            </svg>
            <svg
              viewBox="0 0 16 16"
              className="animate-ticket-sparkle absolute top-2.5 right-[42%] h-2.5 w-2.5 text-[#FCE7A8]"
              style={{ animationDelay: '0.6s', animationDuration: '2.9s' }}
              fill="currentColor"
            >
              <path d="M8 0l1.6 6.4L16 8l-6.4 1.6L8 16l-1.6-6.4L0 8l6.4-1.6Z" />
            </svg>
            <svg
              viewBox="0 0 16 16"
              className="animate-ticket-sparkle absolute bottom-2 right-[35%] h-2 w-2 text-[#F5D692]"
              style={{ animationDelay: '1.8s', animationDuration: '3.8s' }}
              fill="currentColor"
            >
              <path d="M8 0l1.6 6.4L16 8l-6.4 1.6L8 16l-1.6-6.4L0 8l6.4-1.6Z" />
            </svg>
            <svg
              viewBox="0 0 16 16"
              className="animate-ticket-sparkle absolute top-1.5 left-[44%] h-2 w-2 text-[#F5D692]/90"
              style={{ animationDelay: '2.2s', animationDuration: '3.4s' }}
              fill="currentColor"
            >
              <path d="M8 0l1.6 6.4L16 8l-6.4 1.6L8 16l-1.6-6.4L0 8l6.4-1.6Z" />
            </svg>
          </div>
          {isConfirmed && (
            <span
              aria-hidden="true"
              className="animate-header-foil-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFF3C4]/55 to-transparent"
            />
          )}
          <div className="relative z-10 min-w-0">
            <p className="truncate font-mono text-[9px] font-semibold tracking-[0.16em] text-[#F5D692] uppercase sm:tracking-[0.2em]">
              {profile.ticketClass}
            </p>
            <p className="mt-0.5 truncate font-serif text-sm font-bold tracking-wide text-white sm:text-base">
              {EVENT_CONFIG.brandName} · {EVENT_CONFIG.hostName.toUpperCase()}
            </p>
          </div>
          <div className="relative z-10 shrink-0 text-right font-mono">
            <p className="text-[9px] tracking-[0.16em] text-white/75 uppercase">TRAIN</p>
            <p className="text-xs font-bold tracking-wider text-white">
              {EVENT_CONFIG.flightNumber}
            </p>
          </div>
        </div>

        {/* Gold foil divider stripe with subtle shimmer sweep when confirmed */}
        <div className="relative h-1 w-full overflow-hidden bg-gradient-to-r from-[#B8893A] via-[#F2D58E] to-[#B8893A]">
          {isConfirmed && (
            <span
              aria-hidden="true"
              className="animate-gold-foil-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFF9E2] to-transparent"
            />
          )}
        </div>

        {/* Body */}
        <div className="relative px-4 pt-4 pb-5 sm:px-5 sm:pt-5">
          {/* Route */}
          <div className="flex items-center justify-between gap-2 border-b border-[#E5D8BF] pb-4">
            <div className="shrink-0">
              <p className="font-mono text-[9px] font-semibold tracking-[0.16em] text-[#857761] uppercase">
                FROM
              </p>
              <p className="font-mono text-xl font-bold text-[#16382B] sm:text-2xl">
                {EVENT_CONFIG.originCode}
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center px-1.5 sm:px-2">
              <div className="flex w-full items-center gap-1.5 sm:gap-2">
                <div className="h-px flex-1 border-b border-dashed border-[#C5B293]" />
                <TrainFront
                  className="h-3.5 w-3.5 shrink-0 transition-colors duration-300 sm:h-4 sm:w-4"
                  style={{ color: profile.accentHex }}
                />
                <div className="h-px flex-1 border-b border-dashed border-[#C5B293]" />
              </div>
              {selectedLocations.length > 1 && (
                <span className="mt-1 font-mono text-[9px] font-semibold text-[#164234]">
                  {selectedLocations.length} CHẶNG
                </span>
              )}
            </div>

            <div className="shrink-0 text-right">
              <p className="font-mono text-[9px] font-semibold tracking-[0.16em] text-[#857761] uppercase">
                TO
              </p>
              <p
                className="font-mono text-lg font-bold transition-colors duration-300 sm:text-2xl"
                style={{ color: profile.accentHex }}
              >
                {destinationHeadline}
              </p>
            </div>
          </div>

          {/* Core Ticket Details (Seat removed cleanly) */}
          <div className="mt-4 grid grid-cols-3 gap-x-3 gap-y-3.5">
            <div className="col-span-3">
              <p className="font-mono text-[9px] font-semibold tracking-[0.15em] text-[#857761] uppercase">
                PASSENGER
              </p>
              <p className="mt-0.5 text-[15px] leading-snug font-extrabold text-[#14251E] uppercase sm:text-base">
                {displayName}
              </p>
            </div>

            <div>
              <p className="font-mono text-[9px] font-semibold tracking-[0.15em] text-[#857761] uppercase">
                DATE
              </p>
              <p className="mt-0.5 font-mono text-xs font-bold text-[#14251E]">
                {selectedTime.shortDate}
              </p>
            </div>
            <div>
              <p className="font-mono text-[9px] font-semibold tracking-[0.15em] text-[#857761] uppercase">
                TIME
              </p>
              <p
                className="mt-0.5 font-mono text-xs font-bold"
                style={{ color: profile.accentHex }}
              >
                {displayTime}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[9px] font-semibold tracking-[0.15em] text-[#857761] uppercase">
                PLATFORM
              </p>
              <p className="mt-0.5 font-mono text-xs font-bold text-[#164234]">
                {selectedTime.gate}
              </p>
            </div>

            {/* Personalized VIP Perk */}
            <div className="col-span-3 rounded-xl border border-[#DFC89B] bg-[#F5EBDA] px-3 py-2">
              <p className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#8C6420] uppercase">
                ĐẶC QUYỀN RIÊNG
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug font-medium text-[#2A2317]">
                {profile.vipPerk}
              </p>
            </div>

            {/* Structured Railway Station Timeline Card (synced with exported PNG) */}
            <div className="col-span-3 rounded-xl border border-[#E0CBA3] bg-[#F6EEDD] px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[8.5px] font-bold tracking-[0.15em] text-[#8C6420] uppercase">
                  {selectedLocations.length > 1
                    ? `ITINERARY STOPS · ${selectedLocations.length} CHẶNG`
                    : 'DESTINATION'}
                </p>
                <span className="font-mono text-[8px] font-semibold tracking-[0.12em] text-[#9C8A6D] uppercase">
                  HÀ NỘI ROUTE
                </span>
              </div>

              {selectedLocations.length === 0 ? (
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[8px] font-bold text-[#FAF4E8]"
                      style={{ backgroundColor: profile.accentHex }}
                    >
                      1
                    </span>
                    <p className="text-xs italic text-[#5B5242]">
                      Đi đâu cũng được, theo số đông
                    </p>
                  </div>
                  <span className="rounded bg-[#EBE0C8] px-1.5 py-0.5 font-mono text-[8.5px] font-bold text-[#6A5638]">
                    FLEX
                  </span>
                </div>
              ) : selectedLocations.length <= 4 ? (
                <div className="relative mt-2 space-y-1.5">
                  {selectedLocations.length > 1 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 bottom-2.5 left-[7.5px] border-l border-dashed border-[#C9B184]"
                    />
                  )}
                  {selectedLocations.map((loc, idx) => {
                    const isEnd = idx === 0 || idx === selectedLocations.length - 1;
                    return (
                      <div key={loc.id} className="relative flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border font-mono text-[8px] font-bold"
                            style={{
                              borderColor: profile.accentHex,
                              backgroundColor: isEnd ? profile.accentHex : '#FAF4E8',
                              color: isEnd ? '#FAF4E8' : profile.accentHex,
                            }}
                          >
                            {idx + 1}
                          </span>
                          <span className="truncate text-[11.5px] font-semibold text-[#182C23]">
                            {loc.name}
                          </span>
                        </div>
                        <span className="shrink-0 rounded bg-[#EBE0C8] px-1.5 py-0.5 font-mono text-[8.5px] font-bold text-[#6A5638]">
                          {loc.code}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {selectedLocations.map((loc, idx) => (
                    <div
                      key={loc.id}
                      className="flex min-w-0 items-center gap-1.5 rounded-lg border border-[#E2D0AC] bg-[#FAF4E8] px-2 py-1"
                    >
                      <span
                        className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full font-mono text-[7.5px] font-bold text-[#FAF4E8]"
                        style={{ backgroundColor: profile.accentHex }}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate text-[10.5px] font-semibold text-[#182C23]">
                        {loc.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Activities */}
          <div className="mt-3.5 pt-1">
            <p className="font-mono text-[9px] font-semibold tracking-[0.15em] text-[#857761] uppercase">
              ACTIVITIES ({chosenActivities.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chosenActivities.length > 0 ? (
                chosenActivities.map((act) => (
                  <span
                    key={act.id}
                    className="rounded-full border border-[#DEC9A1] bg-[#F3E9D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E342A]"
                  >
                    {act.shortName}
                  </span>
                ))
              ) : (
                <span className="text-xs italic text-[#857761]">Tùy cơ ứng biến</span>
              )}
            </div>
          </div>

          {/* Dedicated Stationery Note Block for Wishlist & Personal Message */}
          {(wishlist.trim() || note.trim()) && (
            <div
              className="relative mt-3.5 overflow-hidden rounded-xl border border-[#DFC9A1] bg-[#FDF7E8] px-3.5 py-2.5 shadow-[0_2px_8px_rgba(65,45,15,0.06)]"
              style={{ borderLeftWidth: '3.5px', borderLeftColor: profile.accentHex }}
            >
              {wishlist.trim() && (
                <div>
                  <p
                    className="font-mono text-[8.5px] font-bold tracking-[0.16em] uppercase"
                    style={{ color: profile.accentHex }}
                  >
                    WISHLIST GIÁNG SINH
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed font-medium text-[#232018]">
                    {wishlist.trim()}
                  </p>
                </div>
              )}

              {note.trim() && (
                <div
                  className={
                    wishlist.trim() ? 'mt-2.5 border-t border-dashed border-[#DEC9A2] pt-2.5' : ''
                  }
                >
                  <p className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#7D6947] uppercase">
                    LỜI NHẮN GỬI NHÓM KEKE
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed italic text-[#2B3932]">
                    “{note.trim()}”
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Confirmed Translucent Railway Ink Stamp */}
          <AnimatePresence>
            {isConfirmed && (
              <motion.div
                initial={{ scale: 2.15, opacity: 0, rotate: -26 }}
                animate={{ scale: 1, opacity: 0.55, rotate: -11 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 16, mass: 0.8 }}
                style={{ borderColor: profile.accentHex, color: profile.accentHex }}
                className="pointer-events-none absolute right-4 bottom-3 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-dashed"
              >
                {/* One-shot subtle ink shockwave on stamp punch */}
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.72, opacity: 0.6 }}
                  animate={{ scale: 1.42, opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  style={{ borderColor: profile.accentHex }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2"
                />
                <span
                  aria-hidden="true"
                  style={{ borderColor: `${profile.accentHex}55` }}
                  className="pointer-events-none absolute inset-1 rounded-full border"
                />
                <span className="font-mono text-[9px] font-extrabold tracking-[0.14em]">
                  CONFIRMED
                </span>
                <span className="mt-0.5 font-mono text-[8px] font-bold">KEKE 2026</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Perforated Tear Line */}
        <div className="relative flex items-center">
          <div className="ticket-notch-left -left-3" />
          <div className="mx-3 w-full border-t border-dashed border-[#CBB794]" />
          <div className="ticket-notch-right -right-3" />
        </div>

        {/* Stub Footer: Mandatory + Personal + Secret #3 + Group Mission + Barcode */}
        <div className="space-y-2.5 bg-[#F3E9D6] px-4 py-3.5 sm:px-5">
          {mission && (
            <div className="rounded-lg border border-dashed border-[#C7A974] bg-[#FAF4E8]/90 px-3 py-2">
              <p className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#8C6420] uppercase">
                THỬ THÁCH CÁ NHÂN
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug font-medium text-[#1B2B23]">
                1. {mission}
              </p>
              {bonusMission && (
                <p className="mt-1.5 border-t border-dashed border-[#D8C5A3] pt-1.5 text-[11.5px] leading-snug font-medium text-[#1B2B23]">
                  2. {bonusMission}
                </p>
              )}
            </div>
          )}

          {/* Secret 3rd Challenge — unlocks ONLY after confirming! */}
          {isConfirmed && secretMission ? (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35 }}
              style={{ borderColor: `${profile.accentHex}75` }}
              className="rounded-lg border border-dashed bg-[#FDF7EC] px-3 py-2"
            >
              <p
                className="font-mono text-[8.5px] font-bold tracking-[0.16em] uppercase"
                style={{ color: profile.accentHex }}
              >
                THỬ THÁCH BÍ MẬT #3 · ĐÃ MỞ KHÓA
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug font-semibold text-[#1B2B23]">
                {secretMission}
              </p>
            </motion.div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#C7B38E] bg-[#EFE5D2]/70 px-3 py-2">
              <p className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#7D6C52] uppercase">
                THỬ THÁCH BÍ MẬT #3
              </p>
              <p className="mt-0.5 text-[11px] italic text-[#6D5E47]">
                Sẽ tự động mở khóa ngay sau khi bấm “Đóng Dấu &amp; Chốt Kèo”
              </p>
            </div>
          )}

          {groupMission && (
            <div className="rounded-lg border border-dashed border-[#B7A17A] bg-[#EFE3CC]/75 px-3 py-2">
              <p className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#164234] uppercase">
                THỬ THÁCH CẢ NHÓM KEKE
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug font-medium text-[#1B2B23]">
                {groupMission}
              </p>
            </div>
          )}

          <div className="flex items-end justify-between gap-3 pt-1.5">
            <div className="min-w-0 space-y-2">
              <span
                className="inline-block rounded px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-[#FAF4E8]"
                style={{ backgroundColor: statusInfo.bg }}
              >
                {statusInfo.label}
              </span>
              <div className="flex items-center gap-1.5">
                {DRESS_CODE.map((c) => (
                  <span
                    key={c.name}
                    title={`Dress code: ${c.name}`}
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: c.hex,
                      border: `1px solid ${c.border ?? 'rgba(0,0,0,0.16)'}`,
                    }}
                  />
                ))}
              </div>
              <div className="space-y-0.5">
                <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#5B4F3E]">
                  {bookingCode}
                </p>
                <p className="font-mono text-[8.5px] font-semibold tracking-[0.1em] text-[#7B694C] uppercase">
                  QUÉT QR · KỶ NIỆM {qrLabel}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end">
              <MemoryQrGraphic
                url={memoryQrUrl}
                accentHex={profile.accentHex}
                label={qrLabel}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
);
