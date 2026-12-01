import { useEffect, useState } from 'react';
import { EVENT_CONFIG } from '../data/eventData';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateTimeLeft(): TimeLeft {
  const target = new Date(EVENT_CONFIG.targetCountdownISO).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

export function CountdownBoard() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (timeLeft.isPast) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-[#D4A853]/40 bg-[#132A20]/80 px-5 py-2.5 text-sm font-medium text-[#F3D28B]">
        🎄 Giáng Sinh đã đến rồi — Chúc cả nhóm một mùa lễ thật rực rỡ!
      </div>
    );
  }

  const cells = [
    { label: 'NGÀY', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'GIỜ', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'PHÚT', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'GIÂY', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  return (
    <div className="inline-flex flex-col items-center gap-2.5">
      <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#D4A853]/90 uppercase">
        COUNTDOWN TO CHRISTMAS EVE • 24 DEC 2026
      </span>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="relative flex min-w-[66px] flex-col items-center rounded-xl border border-[#D4A853]/25 bg-[#0F241B]/90 px-3 py-2.5 shadow-lg shadow-black/30 backdrop-blur-md sm:min-w-[82px] sm:py-3"
          >
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/35" />
            <span className="font-mono text-2xl font-bold tracking-tight text-[#FAF5EC] sm:text-3xl">
              {cell.value}
            </span>
            <span className="mt-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#A8C2B5]">
              {cell.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
