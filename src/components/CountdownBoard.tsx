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
      <span className="font-mono text-xs font-medium tracking-wider text-[#E6C782]">
        🎄 Giáng Sinh đã đến rồi!
      </span>
    );
  }

  const parts = [
    { label: 'ngày', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'giờ', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'phút', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'giây', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  return (
    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 backdrop-blur-md sm:gap-3 sm:px-5">
      <span className="hidden font-mono text-[11px] tracking-[0.14em] text-[#D8B162] uppercase sm:inline">
        Còn
      </span>
      <div className="flex items-center gap-2 sm:gap-3.5">
        {parts.map((p, idx) => (
          <div key={p.label} className="flex items-baseline gap-0.5 sm:gap-1">
            <span className="font-mono text-sm font-bold text-[#FAF5EC] sm:text-lg">
              {p.value}
            </span>
            <span className="text-[10px] text-[#95B0A2] sm:text-[11px]">{p.label}</span>
            {idx < parts.length - 1 && (
              <span className="ml-1 text-white/20 sm:ml-2.5">·</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
