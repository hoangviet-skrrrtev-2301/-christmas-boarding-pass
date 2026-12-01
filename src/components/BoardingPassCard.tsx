import { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Snowflake, Sparkles } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  DRESS_CODE,
  EVENT_CONFIG,
  LocationOption,
  RsvpStatus,
  TimeOption,
} from '../data/eventData';

interface BoardingPassCardProps {
  passengerName: string;
  selectedTime: TimeOption;
  selectedLocation: LocationOption;
  selectedActivityIds: string[];
  status: RsvpStatus;
  note: string;
  seat: string;
  isConfirmed: boolean;
  bookingCode: string;
}

const STATUS_META: Record<RsvpStatus, { label: string; bg: string; text: string }> = {
  going: {
    label: 'CHẮC CHẮN LÊN TÀU',
    bg: '#164234',
    text: '#FAF4E8',
  },
  maybe: {
    label: '90% SẼ CÓ MẶT',
    bg: '#B87A19',
    text: '#FAF4E8',
  },
  declined: {
    label: 'HẸN DỊP KẾ TIẾP',
    bg: '#6B2C2C',
    text: '#FAF4E8',
  },
};

function BarcodeGraphic({ code }: { code: string }) {
  // Deterministic decorative barcode bars from code string
  const bars: number[] = [];
  for (let i = 0; i < 42; i++) {
    const charCode = code.charCodeAt(i % code.length) || 65;
    const width = ((charCode + i * 7) % 3) + 1;
    bars.push(width);
  }
  let x = 0;
  return (
    <svg
      viewBox="0 0 180 42"
      className="h-10 w-full max-w-[200px]"
      aria-label={`Mã vé ${code}`}
    >
      {bars.map((w, idx) => {
        const currentX = x;
        x += w + (idx % 2 === 0 ? 1.8 : 2.6);
        if (currentX > 176) return null;
        return (
          <rect
            key={idx}
            x={currentX}
            y={2}
            width={w}
            height={38}
            rx={0.4}
            fill="#1A2621"
          />
        );
      })}
    </svg>
  );
}

export const BoardingPassCard = forwardRef<HTMLDivElement, BoardingPassCardProps>(
  function BoardingPassCard(
    {
      passengerName,
      selectedTime,
      selectedLocation,
      selectedActivityIds,
      status,
      note,
      seat,
      isConfirmed,
      bookingCode,
    },
    ref
  ) {
    const displayName = passengerName.trim() || 'HÀNH KHÁCH VIP';
    const chosenActivities = ACTIVITY_OPTIONS.filter((a) =>
      selectedActivityIds.includes(a.id)
    );
    const statusInfo = STATUS_META[status];

    return (
      <div
        ref={ref}
        className="paper-texture relative mx-auto w-full max-w-[540px] overflow-hidden rounded-[26px] border-2 border-[#D8C5A3] text-[#182620] shadow-[0_24px_70px_-15px_rgba(0,0,0,0.65)]"
      >
        {/* Top Crimson Boarding Pass Header */}
        <div className="relative flex items-center justify-between bg-gradient-to-r from-[#A82020] via-[#C12C27] to-[#981D1D] px-5 py-4 text-[#FAF4E8] sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F3D28B]/50 bg-[#7A1313]/60 text-[#F6DA99]">
              <Snowflake className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.24em] text-[#F6DA99] uppercase">
                BOARDING PASS • FIRST CLASS
              </p>
              <h3 className="font-serif text-lg font-bold tracking-wide text-white">
                {EVENT_CONFIG.brandName} 2026
              </h3>
            </div>
          </div>
          <div className="text-right font-mono">
            <p className="text-[10px] tracking-[0.18em] text-[#F6DA99]/90 uppercase">
              FLIGHT NO.
            </p>
            <p className="text-sm font-bold tracking-wider text-white">
              {EVENT_CONFIG.flightNumber}
            </p>
          </div>
        </div>

        {/* Gold decorative stripe */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#B8893A] via-[#F2D58E] to-[#B8893A]" />

        {/* Main Ticket Body */}
        <div className="relative px-5 pt-5 pb-6 sm:px-6">
          {/* Route Block */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DFCFAE] bg-[#F4EAD8]/80 px-4 py-3.5">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#7A6B54] uppercase">
                FROM
              </p>
              <p className="font-mono text-2xl font-bold tracking-tight text-[#16382B] sm:text-3xl">
                {EVENT_CONFIG.originCode}
              </p>
              <p className="text-[11px] font-medium text-[#5A4F3E]">
                {EVENT_CONFIG.originCity}
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center px-2">
              <div className="flex w-full items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#B92B27]" />
                <div className="h-px flex-1 border-b-2 border-dashed border-[#B9A484]" />
                <Plane className="h-4.5 w-4.5 rotate-45 text-[#B92B27]" />
                <div className="h-px flex-1 border-b-2 border-dashed border-[#B9A484]" />
                <span className="h-2 w-2 rounded-full bg-[#164234]" />
              </div>
              <span className="mt-1.5 rounded-full bg-[#164234]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#164234]">
                NON-STOP JOY
              </span>
            </div>

            <div className="text-right">
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#7A6B54] uppercase">
                DESTINATION
              </p>
              <p className="font-mono text-2xl font-bold tracking-tight text-[#B92B27] sm:text-3xl">
                {selectedLocation.code}
              </p>
              <p className="max-w-[130px] truncate text-[11px] font-semibold text-[#3C3326]">
                {selectedLocation.name}
              </p>
            </div>
          </div>

          {/* Passenger & Flight Metadata Grid */}
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-4">
            <div className="col-span-2">
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
                PASSENGER NAME
              </p>
              <p className="mt-0.5 truncate text-base font-extrabold tracking-tight text-[#14251E] uppercase">
                {displayName}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
                DATE
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#14251E]">
                {selectedTime.shortDate}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
                TIME
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#B92B27]">
                {selectedTime.time}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
                GATE
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#164234]">
                {selectedTime.gate}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
                SEAT
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#14251E]">
                {seat}
              </p>
            </div>
            <div className="col-span-2">
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
                LOCATION DETAIL
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-[#2A3B33]">
                {selectedLocation.emoji} {selectedLocation.name}
              </p>
            </div>
          </div>

          {/* Activities Chips */}
          <div className="mt-4 border-t border-[#E4D5B7] pt-3.5">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#7C6D56] uppercase">
              IN-FLIGHT ACTIVITIES ({chosenActivities.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chosenActivities.length > 0 ? (
                chosenActivities.map((act) => (
                  <span
                    key={act.id}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D4C09B] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#1A3328]"
                  >
                    <span>{act.emoji}</span>
                    <span>{act.shortName}</span>
                  </span>
                ))
              ) : (
                <span className="text-xs italic text-[#7C6D56]">
                  Chưa chọn hoạt động — tùy cơ ứng biến!
                </span>
              )}
            </div>
          </div>

          {/* Optional Note */}
          {note.trim() && (
            <div className="mt-3.5 rounded-xl border border-[#DFCFAE] bg-[#FFFDF8] px-3.5 py-2.5">
              <p className="font-mono text-[9px] font-semibold tracking-[0.16em] text-[#8A795E] uppercase">
                PASSENGER NOTE
              </p>
              <p className="mt-0.5 text-xs italic text-[#2A3630]">“{note.trim()}”</p>
            </div>
          )}

          {/* Animated Confirmed Ink Stamp */}
          <AnimatePresence>
            {isConfirmed && (
              <motion.div
                initial={{ scale: 1.9, opacity: 0, rotate: -26 }}
                animate={{ scale: 1, opacity: 1, rotate: -12 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="pointer-events-none absolute right-4 bottom-4 flex h-24 w-24 flex-col items-center justify-center rounded-full border-[3px] border-dashed border-[#B92B27]/85 bg-[#FAF4E8]/85 text-[#B92B27] shadow-sm backdrop-blur-[1px]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="mt-0.5 font-mono text-[10px] font-extrabold tracking-[0.14em]">
                  CONFIRMED
                </span>
                <span className="font-mono text-[9px] font-bold tracking-widest">
                  XMAS 2026
                </span>
                <span className="mt-0.5 text-[8px] font-semibold uppercase">
                  Đã Chốt Kèo
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Perforated Tear-Off Divider */}
        <div className="relative flex items-center">
          <div className="ticket-notch-left -left-3" />
          <div className="mx-3 w-full border-t-2 border-dashed border-[#CDB995]" />
          <div className="ticket-notch-right -right-3" />
        </div>

        {/* Bottom Stub Section with Barcode & Dress Code */}
        <div className="flex flex-col justify-between gap-4 bg-[#F3E9D6]/85 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="space-y-2">
            <span
              className="inline-block rounded-md px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em]"
              style={{ backgroundColor: statusInfo.bg, color: statusInfo.text }}
            >
              {statusInfo.label}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-[#6E5F49] uppercase">
                DRESS CODE:
              </span>
              <div className="flex items-center gap-1.5">
                {DRESS_CODE.map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="h-3.5 w-3.5 rounded-full shadow-xs"
                    style={{
                      backgroundColor: c.hex,
                      border: `1px solid ${c.border ?? 'rgba(0,0,0,0.18)'}`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <BarcodeGraphic code={bookingCode} />
            <span className="mt-0.5 font-mono text-[10px] font-semibold tracking-[0.22em] text-[#4E4333]">
              {bookingCode}
            </span>
          </div>
        </div>
      </div>
    );
  }
);
