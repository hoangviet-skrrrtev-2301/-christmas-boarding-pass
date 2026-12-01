import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import {
  Calendar,
  Check,
  Copy,
  Download,
  Link2,
  MapPin,
  Music,
  Music2,
  Shuffle,
  Snowflake,
  Sparkles,
  Ticket,
  Users,
  VolumeX,
} from 'lucide-react';
import { SnowfallCanvas, SnowIntensity } from './components/SnowfallCanvas';
import { CountdownBoard } from './components/CountdownBoard';
import { BoardingPassCard } from './components/BoardingPassCard';
import {
  ACTIVITY_OPTIONS,
  DRESS_CODE,
  EVENT_CONFIG,
  LOCATION_OPTIONS,
  PassengerRecord,
  RsvpStatus,
  SAMPLE_PASSENGERS,
  TIME_OPTIONS,
} from './data/eventData';
import { musicBox } from './utils/musicBox';

const STORAGE_KEY = 'xmas-express-2026-passengers';

function generateSeat(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  const row = (hash % 24) + 1;
  const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
  return `${String(row).padStart(2, '0')}${cols[hash % cols.length]}`;
}

function generateBookingCode(name: string, locCode: string, timeId: string): string {
  const clean = (name || 'VIP')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(3, 'X');
  const dayPart = timeId.replace(/\D/g, '') || '24';
  return `XM26-${locCode}-${dayPart}${clean}`;
}

function loadInitialPassengers(): PassengerRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PassengerRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage error
  }
  return SAMPLE_PASSENGERS;
}

export function App() {
  const [snowIntensity, setSnowIntensity] = useState<SnowIntensity>('light');
  const [musicOn, setMusicOn] = useState(false);

  const [selectedTimeId, setSelectedTimeId] = useState<string>(TIME_OPTIONS[1].id);
  const [selectedLocationId, setSelectedLocationId] = useState<string>(LOCATION_OPTIONS[1].id);
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([
    'secret-santa',
    'photobooth',
    'boardgame',
  ]);

  const [passengerName, setPassengerName] = useState('');
  const [status, setStatus] = useState<RsvpStatus>('going');
  const [note, setNote] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [passengers, setPassengers] = useState<PassengerRecord[]>(() => loadInitialPassengers());
  const [toast, setToast] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const ticketRef = useRef<HTMLDivElement | null>(null);
  const builderSectionRef = useRef<HTMLElement | null>(null);
  const ticketSectionRef = useRef<HTMLElement | null>(null);

  // Hydrate ticket from shared URL query params if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qName = params.get('name');
    const qTime = params.get('time');
    const qLoc = params.get('loc');
    const qAct = params.get('act');
    const qStatus = params.get('status') as RsvpStatus | null;
    const qNote = params.get('note');
    const qConfirmed = params.get('confirmed');

    if (qName) setPassengerName(qName);
    if (qTime && TIME_OPTIONS.some((t) => t.id === qTime)) setSelectedTimeId(qTime);
    if (qLoc && LOCATION_OPTIONS.some((l) => l.id === qLoc)) setSelectedLocationId(qLoc);
    if (qAct) {
      const valid = qAct
        .split(',')
        .filter((id) => ACTIVITY_OPTIONS.some((a) => a.id === id));
      if (valid.length > 0) setSelectedActivityIds(valid);
    }
    if (qStatus && ['going', 'maybe', 'declined'].includes(qStatus)) setStatus(qStatus);
    if (qNote) setNote(qNote);
    if (qConfirmed === '1') setIsConfirmed(true);
  }, []);

  useEffect(() => {
    return () => {
      musicBox.stop();
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const toggleMusic = () => {
    if (musicOn) {
      musicBox.stop();
      setMusicOn(false);
    } else {
      musicBox.start();
      setMusicOn(true);
      showToast('🎵 Đang phát giai điệu hộp nhạc Giáng sinh');
    }
  };

  const cycleSnow = () => {
    setSnowIntensity((prev) => {
      if (prev === 'light') {
        showToast('❄️ Đã chuyển sang chế độ Tuyết dày');
        return 'heavy';
      }
      if (prev === 'heavy') {
        showToast('🌙 Đã tạm tắt tuyết rơi');
        return 'off';
      }
      showToast('🌨️ Đã bật Tuyết rơi nhẹ nhàng');
      return 'light';
    });
  };

  const selectedTime = useMemo(
    () => TIME_OPTIONS.find((t) => t.id === selectedTimeId) ?? TIME_OPTIONS[0],
    [selectedTimeId]
  );

  const selectedLocation = useMemo(
    () => LOCATION_OPTIONS.find((l) => l.id === selectedLocationId) ?? LOCATION_OPTIONS[0],
    [selectedLocationId]
  );

  const seat = useMemo(
    () => generateSeat(`${passengerName || 'GUEST'}-${selectedLocationId}-${selectedTimeId}`),
    [passengerName, selectedLocationId, selectedTimeId]
  );

  const bookingCode = useMemo(
    () => generateBookingCode(passengerName, selectedLocation.code, selectedTimeId),
    [passengerName, selectedLocation.code, selectedTimeId]
  );

  // Dynamic vote counters combining initial sample counts + checked-in records
  const voteStats = useMemo(() => {
    const timeVotes: Record<string, number> = {};
    const locVotes: Record<string, number> = {};
    const actVotes: Record<string, number> = {};

    TIME_OPTIONS.forEach((t) => (timeVotes[t.id] = t.initialVotes));
    LOCATION_OPTIONS.forEach((l) => (locVotes[l.id] = l.initialVotes));
    ACTIVITY_OPTIONS.forEach((a) => (actVotes[a.id] = a.initialVotes));

    const customPassengers = passengers.filter((p) => !p.id.startsWith('sample-'));
    for (const p of customPassengers) {
      if (p.status === 'declined') continue;
      if (timeVotes[p.timeId] !== undefined) timeVotes[p.timeId] += 1;
      if (locVotes[p.locationId] !== undefined) locVotes[p.locationId] += 1;
      for (const actId of p.activityIds) {
        if (actVotes[actId] !== undefined) actVotes[actId] += 1;
      }
    }

    const totalTimeVotes = Object.values(timeVotes).reduce((a, b) => a + b, 0) || 1;
    const totalLocVotes = Object.values(locVotes).reduce((a, b) => a + b, 0) || 1;

    return { timeVotes, locVotes, actVotes, totalTimeVotes, totalLocVotes };
  }, [passengers]);

  const toggleActivity = (id: string) => {
    setIsConfirmed(false);
    setSelectedActivityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRandomize = () => {
    const randTime = TIME_OPTIONS[Math.floor(Math.random() * TIME_OPTIONS.length)];
    const randLoc = LOCATION_OPTIONS[Math.floor(Math.random() * LOCATION_OPTIONS.length)];
    const shuffledActs = [...ACTIVITY_OPTIONS].sort(() => Math.random() - 0.5);
    const chosenActs = shuffledActs.slice(0, 3).map((a) => a.id);

    setSelectedTimeId(randTime.id);
    setSelectedLocationId(randLoc.id);
    setSelectedActivityIds(chosenActs);
    setIsConfirmed(false);

    showToast(`🎲 Combo gợi ý: ${randTime.shortDate} • ${randLoc.name}`);
    builderSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fireChristmasConfetti = () => {
    confetti({
      particleCount: 95,
      spread: 75,
      origin: { y: 0.65 },
      colors: ['#C83232', '#D4A853', '#FAF5EC', '#1E7F53'],
    });
  };

  const handleConfirmTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName.trim()) {
      showToast('✨ Bạn nhập tên hoặc biệt danh trước khi đóng dấu vé nhé!');
      return;
    }

    setIsConfirmed(true);
    fireChristmasConfetti();

    const newRecord: PassengerRecord = {
      id: `guest-${Date.now()}`,
      name: passengerName.trim(),
      status,
      timeId: selectedTimeId,
      locationId: selectedLocationId,
      activityIds: selectedActivityIds,
      note: note.trim(),
      seat,
      createdAt: 'Vừa check-in',
    };

    setPassengers((prev) => {
      const filtered = prev.filter(
        (p) => p.name.toLowerCase() !== newRecord.name.toLowerCase()
      );
      const next = [newRecord, ...filtered].slice(0, 12);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    showToast('🎟️ Đã đóng dấu Boarding Pass thành công! Tải vé hoặc gửi vào nhóm nhé.');
  };

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('name', passengerName.trim() || 'Bạn Thân');
    url.searchParams.set('time', selectedTimeId);
    url.searchParams.set('loc', selectedLocationId);
    url.searchParams.set('act', selectedActivityIds.join(','));
    url.searchParams.set('status', status);
    if (note.trim()) {
      url.searchParams.set('note', note.trim());
    } else {
      url.searchParams.delete('note');
    }
    url.searchParams.set('confirmed', isConfirmed ? '1' : '0');
    return url.toString();
  };

  const handleCopySummary = async () => {
    const statusText =
      status === 'going'
        ? 'Chắc chắn có mặt 🎄'
        : status === 'maybe'
          ? '90% sẽ đi ✨'
          : 'Tiếc quá bận mất rồi ⛄';
    const actList = ACTIVITY_OPTIONS.filter((a) => selectedActivityIds.includes(a.id))
      .map((a) => `${a.emoji} ${a.shortName}`)
      .join(', ');

    const lines = [
      `🎟️ XMAS EXPRESS 2026 — BOARDING PASS`,
      `👤 Hành khách: ${passengerName.trim() || 'Thành viên ẩn danh'} (Ghế ${seat})`,
      `📌 Trạng thái: ${statusText}`,
      `🗓️ Thời gian chọn: ${selectedTime.dayOfWeek}, ${selectedTime.dateLabel} lúc ${selectedTime.time}`,
      `📍 Địa điểm chọn: ${selectedLocation.emoji} ${selectedLocation.name}`,
      `🎉 Hoạt động thích: ${actList || 'Sao cũng được!'}`,
      note.trim() ? `💌 Lời nhắn: "${note.trim()}"` : null,
      `🔗 Xem vé của mình: ${buildShareUrl()}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      showToast('📋 Đã copy tin nhắn chốt kèo — dán vào Zalo/Messenger ngay nhé!');
    } catch {
      showToast('Không thể copy tự động, bạn thử lại nhé!');
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl());
      showToast('🔗 Đã copy link Boarding Pass cá nhân!');
    } catch {
      showToast('Không thể copy link tự động.');
    }
  };

  const handleDownloadTicket = async () => {
    if (!ticketRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#0C1D16',
      });
      const link = document.createElement('a');
      const slug = (passengerName.trim() || 'vip')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .toLowerCase();
      link.download = `xmas-boarding-pass-${slug}.png`;
      link.href = dataUrl;
      link.click();
      showToast('📥 Đã tải ảnh Boarding Pass siêu nét!');
    } catch {
      showToast('Chưa xuất được ảnh trên trình duyệt này — bạn có thể chụp màn hình vé nhé!');
    } finally {
      setIsDownloading(false);
    }
  };

  const snowLabel =
    snowIntensity === 'light'
      ? 'Tuyết nhẹ'
      : snowIntensity === 'heavy'
        ? 'Tuyết dày'
        : 'Tắt tuyết';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#091611] text-[#FAF5EC]">
      {/* Multi-layer interactive snowfall */}
      <SnowfallCanvas intensity={snowIntensity} />

      {/* Festive ambient radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-[540px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,50,50,0.18)_0%,rgba(212,168,83,0.08)_45%,transparent_75%)] blur-3xl" />
        <div className="absolute top-[38%] -left-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(32,115,80,0.22)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute right-[-120px] bottom-[15%] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(212,168,83,0.14)_0%,transparent_70%)] blur-3xl" />
      </div>

      {/* Top Sticky Utility Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#091611]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C83232] to-[#8C1D1D] text-white shadow-md shadow-red-950/50">
              <Ticket className="h-4.5 w-4.5" />
            </span>
            <div className="leading-tight">
              <span className="block font-serif text-base font-bold tracking-wide text-[#FAF5EC]">
                {EVENT_CONFIG.brandName}
              </span>
              <span className="block font-mono text-[10px] tracking-[0.2em] text-[#D4A853]">
                FLIGHT {EVENT_CONFIG.flightNumber}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleSnow}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#E8F1EC] transition hover:border-[#D4A853]/50 hover:bg-white/10"
              title="Đổi mức độ tuyết rơi"
            >
              <Snowflake className="h-3.5 w-3.5 text-[#9BD4F5]" />
              <span className="hidden sm:inline">{snowLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                musicOn
                  ? 'border-[#D4A853]/60 bg-[#D4A853]/20 text-[#F7DC9A]'
                  : 'border-white/15 bg-white/5 text-[#E8F1EC] hover:border-[#D4A853]/50 hover:bg-white/10'
              }`}
              title="Bật/tắt nhạc hộp Giáng sinh"
            >
              {musicOn ? (
                <Music2 className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#A8C2B5]" />
              )}
              <span className="hidden sm:inline">{musicOn ? 'Đang phát' : 'Nhạc Noel'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                ticketSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C83232] px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-red-950/40 transition hover:bg-[#DA3B3B]"
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>Vé của bạn</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="relative z-10 mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        {/* HERO SECTION */}
        <section className="pt-12 pb-14 text-center sm:pt-20 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mx-auto max-w-3xl"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D4A853]/35 bg-[#12291F]/80 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#F2D28B] uppercase backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#D4A853]" />
              <span>Thư Mời Đặc Biệt • Giáng Sinh 2026</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.14] font-bold tracking-tight text-[#FAF5EC] sm:text-6xl">
              {EVENT_CONFIG.heroHeadline}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#C2D4CA] sm:text-lg">
              {EVENT_CONFIG.heroSubheadline}
            </p>

            {/* Countdown Board */}
            <div className="mt-8 flex justify-center">
              <CountdownBoard />
            </div>

            {/* Hero Actions */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  builderSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C83232] to-[#A62121] px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-red-950/50 transition hover:scale-[1.02] hover:from-[#DA3A3A] hover:to-[#B82828]"
              >
                <Ticket className="h-4.5 w-4.5" />
                <span>Bắt đầu đặt vé đi chơi</span>
              </button>

              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4A853]/40 bg-[#132C21]/80 px-6 py-3.5 text-sm font-semibold text-[#F5D896] backdrop-blur-md transition hover:border-[#D4A853] hover:bg-[#193A2B]"
              >
                <Shuffle className="h-4 w-4" />
                <span>Chọn ngẫu nhiên hộ mình</span>
              </button>
            </div>

            {/* Dress Code Strip */}
            <div className="mx-auto mt-10 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#0F241B]/75 px-5 py-3 backdrop-blur-md">
              <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D4A853] uppercase">
                DRESS CODE GỢI Ý:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {DRESS_CODE.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5 text-xs text-[#DCE7E1]">
                    <span
                      className="h-4 w-4 rounded-full shadow-inner"
                      style={{
                        backgroundColor: item.hex,
                        border: `1px solid ${item.border ?? 'rgba(255,255,255,0.28)'}`,
                      }}
                    />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* INTERACTIVE ITINERARY BUILDER */}
        <section ref={builderSectionRef} className="space-y-14 scroll-mt-20">
          {/* STEP 01: TIME */}
          <div className="rounded-3xl border border-white/10 bg-[#0E221A]/75 p-5 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#D4A853] uppercase">
                  <Calendar className="h-3.5 w-3.5" />
                  BƯỚC 01 • DEPARTURE TIME
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF5EC] sm:text-3xl">
                  Chọn khung giờ đẹp nhất
                </h2>
              </div>
              <p className="text-xs text-[#9EB8AA]">
                Chọn 1 khung giờ bạn rảnh nhất — số vote hiển thị trực tiếp
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {TIME_OPTIONS.map((item) => {
                const isSelected = selectedTimeId === item.id;
                const votes = voteStats.timeVotes[item.id] ?? 0;
                const pct = Math.round((votes / voteStats.totalTimeVotes) * 100);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedTimeId(item.id);
                      setIsConfirmed(false);
                    }}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition duration-200 ${
                      isSelected
                        ? 'border-[#D4A853] bg-gradient-to-b from-[#1A3E2F] to-[#122A20] shadow-lg shadow-[#D4A853]/15 ring-1 ring-[#D4A853]/60'
                        : 'border-white/10 bg-[#0A1A14]/70 hover:border-white/25 hover:bg-[#11281E]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F4D38B]">
                          {item.tag}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
                            isSelected
                              ? 'border-[#D4A853] bg-[#D4A853] text-[#0B1914]'
                              : 'border-white/25 bg-transparent'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-baseline gap-2">
                        <span className="font-mono text-2xl font-bold text-white">
                          {item.shortDate}
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#E86B66]">
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[#A8C2B5]">
                        {item.dayOfWeek} • Gate {item.gate}
                      </p>

                      <h3 className="mt-3 text-sm font-bold text-[#FAF5EC]">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#9DB4A8]">
                        {item.description}
                      </p>
                    </div>

                    {/* Mini live poll bar */}
                    <div className="mt-4 pt-3 border-t border-white/10">
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#B7CCBF]">
                        <span>{votes} bình chọn</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D4A853] to-[#E56058] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 02: LOCATION */}
          <div className="rounded-3xl border border-white/10 bg-[#0E221A]/75 p-5 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#D4A853] uppercase">
                  <MapPin className="h-3.5 w-3.5" />
                  BƯỚC 02 • DESTINATION
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF5EC] sm:text-3xl">
                  Chọn điểm đến cho chuyến đi
                </h2>
              </div>
              <p className="text-xs text-[#9EB8AA]">
                Mỗi điểm đến có mã sân bay riêng hiển thị trên tấm vé của bạn
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {LOCATION_OPTIONS.map((loc) => {
                const isSelected = selectedLocationId === loc.id;
                const votes = voteStats.locVotes[loc.id] ?? 0;
                const pct = Math.round((votes / voteStats.totalLocVotes) * 100);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setSelectedLocationId(loc.id);
                      setIsConfirmed(false);
                    }}
                    className={`group relative overflow-hidden rounded-2xl border text-left transition duration-200 ${
                      isSelected
                        ? 'border-[#D4A853] bg-[#163628] shadow-xl shadow-black/40 ring-1 ring-[#D4A853]/60'
                        : 'border-white/10 bg-[#0A1A14]/80 hover:border-white/25 hover:bg-[#11281E]'
                    }`}
                  >
                    {/* Top Illustrated Banner */}
                    <div
                      className="relative flex items-center justify-between px-5 py-4"
                      style={{
                        background: `linear-gradient(135deg, ${loc.accentFrom}, ${loc.accentTo})`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/25 text-2xl backdrop-blur-xs">
                          {loc.emoji}
                        </span>
                        <div>
                          <span className="block font-mono text-[10px] font-semibold tracking-[0.2em] text-white/80 uppercase">
                            AIRPORT CODE • {loc.vibe}
                          </span>
                          <span className="font-mono text-xl font-bold tracking-wider text-white">
                            {loc.code}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                          isSelected
                            ? 'border-[#F7DC9A] bg-[#F7DC9A] text-[#0B1914]'
                            : 'border-white/35 bg-black/20'
                        }`}
                      >
                        {isSelected && <Check className="h-4 w-4 stroke-[3]" />}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-[#FAF5EC]">{loc.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#B4C8BD]">
                        {loc.subtitle}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-lg bg-white/8 px-2.5 py-1 font-medium text-[#E4EFE9]">
                          💰 {loc.budget}
                        </span>
                        <span className="rounded-lg bg-white/8 px-2.5 py-1 text-[#BCD0C5]">
                          📍 {loc.addressHint}
                        </span>
                      </div>

                      <div className="mt-4 border-t border-white/10 pt-3">
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#B7CCBF]">
                          <span>{votes} người thích điểm này</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D4A853] to-[#48B884] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 03: ACTIVITIES */}
          <div className="rounded-3xl border border-white/10 bg-[#0E221A]/75 p-5 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#D4A853] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  BƯỚC 03 • IN-FLIGHT ACTIVITIES
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF5EC] sm:text-3xl">
                  Hoạt động bạn muốn chơi cùng nhau
                </h2>
              </div>
              <span className="rounded-full border border-[#D4A853]/35 bg-[#D4A853]/10 px-3 py-1 font-mono text-xs font-semibold text-[#F4D38B]">
                Đã chọn {selectedActivityIds.length} / {ACTIVITY_OPTIONS.length}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ACTIVITY_OPTIONS.map((act) => {
                const isSelected = selectedActivityIds.includes(act.id);
                const votes = voteStats.actVotes[act.id] ?? 0;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleActivity(act.id)}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition duration-200 ${
                      isSelected
                        ? 'border-[#D4A853] bg-[#193B2C] shadow-md shadow-black/25'
                        : 'border-white/10 bg-[#0A1A14]/75 hover:border-white/25 hover:bg-[#11281E]'
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/8 text-2xl">
                      {act.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#FAF5EC]">{act.name}</h3>
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                            isSelected
                              ? 'border-[#D4A853] bg-[#D4A853] text-[#0B1914]'
                              : 'border-white/25'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#A3B9AD]">
                        {act.description}
                      </p>
                      <span className="mt-2 inline-block font-mono text-[10px] text-[#D4A853]/90">
                        ★ {votes} lượt chọn
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* STEP 04: PASSENGER CHECK-IN & LIVE BOARDING PASS */}
        <section
          ref={ticketSectionRef}
          className="mt-14 scroll-mt-20 rounded-3xl border border-[#D4A853]/25 bg-gradient-to-b from-[#10261D]/90 to-[#0B1B14]/95 p-5 shadow-2xl shadow-black/45 backdrop-blur-md sm:p-9"
        >
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#D4A853] uppercase">
              <Ticket className="h-3.5 w-3.5" />
              BƯỚC 04 • CHECK-IN & NHẬN VÉ
            </span>
            <h2 className="mt-1.5 font-serif text-3xl font-bold text-[#FAF5EC] sm:text-4xl">
              Xuất Christmas Boarding Pass Của Bạn
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#B3C8BC]">
              Nhập tên của bạn để in trực tiếp lên vé, đóng dấu xác nhận rồi tải ảnh hoặc copy gửi vào nhóm chat nhé!
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left Form */}
            <form
              onSubmit={handleConfirmTicket}
              className="space-y-5 rounded-2xl border border-white/10 bg-[#0A1812]/80 p-5 sm:p-6 lg:col-span-5"
            >
              <div>
                <label
                  htmlFor="passenger-name"
                  className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D4A853] uppercase"
                >
                  Tên / Biệt danh của bạn *
                </label>
                <input
                  id="passenger-name"
                  type="text"
                  maxLength={32}
                  value={passengerName}
                  onChange={(e) => {
                    setPassengerName(e.target.value);
                    setIsConfirmed(false);
                  }}
                  placeholder="Vd: Linh Chi, Tuấn Kiệt..."
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#12281F] px-4 py-3 text-sm text-white placeholder-[#799486] outline-none transition focus:border-[#D4A853] focus:ring-2 focus:ring-[#D4A853]/25"
                />
              </div>

              <div>
                <span className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D4A853] uppercase">
                  Trạng thái tham gia
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {(
                    [
                      { id: 'going', label: '🎄 Chắc chắn có mặt — Lên tàu thôi!' },
                      { id: 'maybe', label: '✨ 90% sẽ đi — Đang sắp xếp lịch' },
                      { id: 'declined', label: '⛄ Tiếc quá mình bận mất rồi' },
                    ] as Array<{ id: RsvpStatus; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStatus(opt.id);
                        setIsConfirmed(false);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        status === opt.id
                          ? 'border-[#D4A853] bg-[#1A3B2D] text-[#FAF5EC]'
                          : 'border-white/10 bg-[#10221A] text-[#A8BFB2] hover:border-white/25'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {status === opt.id && (
                        <Check className="h-4 w-4 text-[#D4A853]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="passenger-note"
                  className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D4A853] uppercase"
                >
                  Lời nhắn gửi hội bạn (tùy chọn)
                </label>
                <textarea
                  id="passenger-note"
                  rows={3}
                  maxLength={120}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setIsConfirmed(false);
                  }}
                  placeholder="Vd: Mình sẽ mang theo bánh quy gừng và loa bluetooth nhé!"
                  className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-[#12281F] px-4 py-2.5 text-sm text-white placeholder-[#799486] outline-none transition focus:border-[#D4A853] focus:ring-2 focus:ring-[#D4A853]/25"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C83232] to-[#A62121] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition hover:from-[#DA3C3C] hover:to-[#B82828] active:scale-[0.99]"
              >
                <Sparkles className="h-4.5 w-4.5" />
                <span>
                  {isConfirmed ? 'Đã Đóng Dấu Vé — Cập Nhật Lại' : 'Xác Nhận & Đóng Dấu Vé'}
                </span>
              </button>
            </form>

            {/* Right Live Boarding Pass + Export Controls */}
            <div className="lg:col-span-7">
              <BoardingPassCard
                ref={ticketRef}
                passengerName={passengerName}
                selectedTime={selectedTime}
                selectedLocation={selectedLocation}
                selectedActivityIds={selectedActivityIds}
                status={status}
                note={note}
                seat={seat}
                isConfirmed={isConfirmed}
                bookingCode={bookingCode}
              />

              {/* Export / Share Buttons */}
              <div className="mx-auto mt-5 grid max-w-[540px] gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={handleDownloadTicket}
                  disabled={isDownloading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4A853]/45 bg-[#D4A853]/15 px-4 py-3 text-xs font-bold text-[#F7DC9A] transition hover:bg-[#D4A853]/25 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{isDownloading ? 'Đang xuất ảnh...' : 'Tải ảnh vé PNG'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 py-3 text-xs font-bold text-[#FAF5EC] transition hover:bg-white/15"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy gửi nhóm chat</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 py-3 text-xs font-bold text-[#FAF5EC] transition hover:bg-white/15"
                >
                  <Link2 className="h-4 w-4" />
                  <span>Copy link vé riêng</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PASSENGER MANIFEST BOARD */}
        <section className="mt-14 rounded-3xl border border-white/10 bg-[#0D2018]/75 p-5 backdrop-blur-md sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#D4A853] uppercase">
                <Users className="h-3.5 w-3.5" />
                PASSENGER MANIFEST
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF5EC]">
                Hành Khách Đã Check-in ({passengers.length})
              </h2>
            </div>
            <span className="text-xs text-[#9BB4A6]">
              Hiển thị các vé đã check-in trên trình duyệt này
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {passengers.map((p) => {
              const loc = LOCATION_OPTIONS.find((l) => l.id === p.locationId);
              const time = TIME_OPTIONS.find((t) => t.id === p.timeId);
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-white/10 bg-[#0A1812]/80 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#193B2C] font-mono text-xs font-bold text-[#F3D28B]">
                        {p.seat}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#FAF5EC]">{p.name}</p>
                        <p className="font-mono text-[10px] text-[#98B3A5]">
                          {time?.shortDate} • {loc?.emoji} {loc?.code}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.status === 'going'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : p.status === 'maybe'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {p.status === 'going'
                        ? 'Đi chắc'
                        : p.status === 'maybe'
                          ? '90% đi'
                          : 'Bận rồi'}
                    </span>
                  </div>
                  {p.note && (
                    <p className="mt-2.5 border-t border-white/10 pt-2 text-xs italic text-[#B8CCC1]">
                      “{p.note}”
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-14 text-center text-xs text-[#8BA597]">
          <p className="inline-flex items-center gap-1.5">
            <Music className="h-3.5 w-3.5 text-[#D4A853]" />
            <span>Made with holiday cheer for {EVENT_CONFIG.hostName} • Xmas Express 2026</span>
          </p>
        </footer>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4">
          <div className="rounded-full border border-[#D4A853]/45 bg-[#122B20]/95 px-5 py-2.5 text-center text-xs font-semibold text-[#FAF5EC] shadow-2xl backdrop-blur-md sm:text-sm">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
