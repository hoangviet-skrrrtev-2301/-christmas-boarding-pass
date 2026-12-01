import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import {
  Check,
  Copy,
  Download,
  Link2,
  Music2,
  Shuffle,
  Snowflake,
  Sparkles,
  Ticket,
  VolumeX,
} from 'lucide-react';
import { SnowfallCanvas, SnowIntensity } from './components/SnowfallCanvas';
import { CountdownBoard } from './components/CountdownBoard';
import { BoardingPassCard } from './components/BoardingPassCard';
import {
  ACTIVITY_OPTIONS,
  DRESS_CODE,
  EVENT_CONFIG,
  GUEST_PRESETS,
  LOCATION_OPTIONS,
  LocationOption,
  RsvpStatus,
  TIME_OPTIONS,
} from './data/eventData';
import { musicBox } from './utils/musicBox';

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

export function App() {
  const [snowIntensity, setSnowIntensity] = useState<SnowIntensity>('light');
  const [musicOn, setMusicOn] = useState(false);

  const [selectedTimeId, setSelectedTimeId] = useState<string>(TIME_OPTIONS[1].id);
  const [selectedLocationIds, setSelectedLocationIds] = useState<string[]>(['bbq', 'cafe']);
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([
    'secret-santa',
    'photobooth',
    'checkin-tree',
  ]);

  const [passengerName, setPassengerName] = useState('');
  const [status, setStatus] = useState<RsvpStatus>('going');
  const [note, setNote] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const ticketRef = useRef<HTMLDivElement | null>(null);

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
    if (qLoc) {
      const validLocs = qLoc
        .split(',')
        .filter((id) => LOCATION_OPTIONS.some((l) => l.id === id));
      if (validLocs.length > 0) setSelectedLocationIds(validLocs);
    }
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
    }, 3000);
  };

  const toggleMusic = () => {
    if (musicOn) {
      musicBox.stop();
      setMusicOn(false);
    } else {
      musicBox.start();
      setMusicOn(true);
      showToast('🎵 Đang phát nhạc hộp Giáng sinh');
    }
  };

  const cycleSnow = () => {
    setSnowIntensity((prev) => {
      if (prev === 'light') return 'heavy';
      if (prev === 'heavy') return 'off';
      return 'light';
    });
  };

  const selectedTime = useMemo(
    () => TIME_OPTIONS.find((t) => t.id === selectedTimeId) ?? TIME_OPTIONS[0],
    [selectedTimeId]
  );

  // Preserve click order so the ticket reflects the user's hangout route (Chặng 1 -> Chặng 2...)
  const selectedLocations = useMemo<LocationOption[]>(() => {
    return selectedLocationIds
      .map((id) => LOCATION_OPTIONS.find((l) => l.id === id))
      .filter((loc): loc is LocationOption => Boolean(loc));
  }, [selectedLocationIds]);

  const primaryLocCode = selectedLocations[0]?.code ?? 'FLX';

  const seat = useMemo(
    () =>
      generateSeat(
        `${passengerName || 'GUEST'}-${selectedLocationIds.join(',')}-${selectedTimeId}`
      ),
    [passengerName, selectedLocationIds, selectedTimeId]
  );

  const bookingCode = useMemo(
    () => generateBookingCode(passengerName, primaryLocCode, selectedTimeId),
    [passengerName, primaryLocCode, selectedTimeId]
  );

  const toggleLocation = (id: string) => {
    setIsConfirmed(false);
    setSelectedLocationIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleActivity = (id: string) => {
    setIsConfirmed(false);
    setSelectedActivityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRandomize = () => {
    const randTime = TIME_OPTIONS[Math.floor(Math.random() * TIME_OPTIONS.length)];
    const shuffledLocs = [...LOCATION_OPTIONS].sort(() => Math.random() - 0.5);
    const chosenLocs = shuffledLocs.slice(0, 2);
    const shuffledActs = [...ACTIVITY_OPTIONS].sort(() => Math.random() - 0.5);

    setSelectedTimeId(randTime.id);
    setSelectedLocationIds(chosenLocs.map((l) => l.id));
    setSelectedActivityIds(shuffledActs.slice(0, 4).map((a) => a.id));
    setIsConfirmed(false);
    showToast(`🎲 Combo gợi ý: ${chosenLocs.map((l) => l.name).join(' → ')}`);
  };

  const handleConfirmTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName.trim()) {
      showToast('✨ Nhập tên của bạn để in lên vé nhé!');
      return;
    }
    setIsConfirmed(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#C83232', '#D8B162', '#FAF4E8', '#1E7F53'],
    });
    showToast('🎟️ Đã đóng dấu vé thành công!');
  };

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('name', passengerName.trim() || 'Bạn Thân');
    url.searchParams.set('time', selectedTimeId);
    if (selectedLocationIds.length > 0) {
      url.searchParams.set('loc', selectedLocationIds.join(','));
    } else {
      url.searchParams.delete('loc');
    }
    url.searchParams.set('act', selectedActivityIds.join(','));
    url.searchParams.set('status', status);
    if (note.trim()) url.searchParams.set('note', note.trim());
    else url.searchParams.delete('note');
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
    const locRoute =
      selectedLocations.length > 0
        ? selectedLocations.map((l) => `${l.emoji} ${l.name}`).join(' → ')
        : 'Đi đâu cũng được';
    const actList = ACTIVITY_OPTIONS.filter((a) => selectedActivityIds.includes(a.id))
      .map((a) => `${a.emoji} ${a.shortName}`)
      .join(', ');

    const lines = [
      `🎟️ XMAS EXPRESS 2026 — BOARDING PASS`,
      `👤 ${passengerName.trim() || 'Thành viên'} (Ghế ${seat}) — ${statusText}`,
      `🗓️ ${selectedTime.dayOfWeek}, ${selectedTime.dateLabel} · ${selectedTime.time}`,
      `📍 Lịch trình: ${locRoute}`,
      `🎉 Hoạt động: ${actList || 'Tùy cơ ứng biến'}`,
      note.trim() ? `💌 "${note.trim()}"` : null,
      `🔗 ${buildShareUrl()}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      showToast('📋 Đã copy chốt kèo — dán vào Zalo/Messenger nhé!');
    } catch {
      showToast('Không thể copy tự động, bạn thử lại nhé!');
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl());
      showToast('🔗 Đã copy link vé cá nhân!');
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
        backgroundColor: '#0A1612',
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
      showToast('📥 Đã tải ảnh vé PNG!');
    } catch {
      showToast('Bạn có thể chụp màn hình tấm vé nhé!');
    } finally {
      setIsDownloading(false);
    }
  };

  const snowLabel =
    snowIntensity === 'light' ? 'Tuyết nhẹ' : snowIntensity === 'heavy' ? 'Tuyết dày' : 'Tắt tuyết';

  return (
    <div className="relative min-h-screen bg-[#0A1612] text-[#F8F4EC]">
      <SnowfallCanvas intensity={snowIntensity} />

      {/* Subtle, warm ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(194,51,46,0.16),rgba(216,177,98,0.06)_45%,transparent_75%)]"
      />

      {/* Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0A1612]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B92B27] text-white">
              <Ticket className="h-4 w-4" />
            </span>
            <span className="font-serif text-base font-bold tracking-wide text-[#FAF4E8]">
              {EVENT_CONFIG.brandName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D8E5DE] transition hover:border-[#D8B162]/50 hover:text-white"
              title="Chọn ngẫu nhiên lịch trình"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#D8B162]" />
              <span className="hidden sm:inline">Chọn ngẫu nhiên</span>
            </button>

            <button
              type="button"
              onClick={cycleSnow}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D8E5DE] transition hover:border-white/25 hover:text-white"
              title="Chế độ tuyết rơi"
            >
              <Snowflake className="h-3.5 w-3.5 text-[#9FD5F5]" />
              <span className="hidden sm:inline">{snowLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                musicOn
                  ? 'border-[#D8B162]/60 bg-[#D8B162]/15 text-[#F6DA99]'
                  : 'border-white/10 bg-white/[0.04] text-[#D8E5DE] hover:border-white/25'
              }`}
              title="Bật/tắt nhạc hộp Giáng sinh"
            >
              {musicOn ? (
                <Music2 className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#8AA698]" />
              )}
              <span className="hidden sm:inline">{musicOn ? 'Đang phát' : 'Nhạc Noel'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        {/* Clean Editorial Hero */}
        <section className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#D8B162] uppercase">
            THƯ MỜI GIÁNG SINH 2026
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-[#FAF4E8] sm:text-5xl">
            {EVENT_CONFIG.heroHeadline}
          </h1>
          <p className="mt-3.5 text-sm leading-relaxed text-[#A8C0B4] sm:text-base">
            {EVENT_CONFIG.heroSubheadline}
          </p>

          <div className="mt-6 flex flex-col items-center gap-4">
            <CountdownBoard />

            <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#9BB4A7]">
              <span>Dress code:</span>
              {DRESS_CODE.map((item) => (
                <span key={item.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: item.hex,
                      border: `1px solid ${item.border ?? 'rgba(255,255,255,0.22)'}`,
                    }}
                  />
                  <span>{item.name}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Main 2-Column Interactive Studio: Choices Left + Sticky Live Boarding Pass Right */}
        <section className="mt-12 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Clean, Minimalist Selectors */}
          <div className="space-y-10 lg:col-span-7">
            {/* 01. TIME */}
            <div>
              <div className="mb-3.5 flex items-baseline justify-between">
                <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                  1. Chọn thời gian
                </h2>
                <span className="font-mono text-[11px] text-[#8AA698]">CHỌN 1</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {TIME_OPTIONS.map((item) => {
                  const active = selectedTimeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedTimeId(item.id);
                        setIsConfirmed(false);
                      }}
                      className={`relative rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-[#D8B162] bg-[#142D22] shadow-lg shadow-black/25'
                          : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-base font-bold text-[#FAF4E8]">
                          {item.shortDate}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#E5736E]">
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#8AA698]">{item.dayOfWeek}</p>
                      <p className="mt-2 text-xs font-medium text-[#D5E3DC]">{item.title}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02. MULTI-SELECT LOCATIONS */}
            <div>
              <div className="mb-3.5 flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                    2. Ghép địa điểm đi chơi
                  </h2>
                  <p className="mt-0.5 text-xs text-[#8AA698]">
                    Có thể chọn nhiều điểm theo thứ tự (vd: Đi ăn → Cà phê → Dạo phố)
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#D8B162]">
                  CHỌN NHIỀU ({selectedLocationIds.length})
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {LOCATION_OPTIONS.map((loc) => {
                  const orderIndex = selectedLocationIds.indexOf(loc.id);
                  const active = orderIndex !== -1;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => toggleLocation(loc.id)}
                      className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-[#D8B162] bg-[#142D22] shadow-lg shadow-black/25'
                          : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-xl">
                        {loc.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-bold text-[#FAF4E8]">
                            {loc.name}
                          </h3>
                          {active ? (
                            <span className="shrink-0 rounded-full bg-[#D8B162] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0A1612]">
                              Chặng {orderIndex + 1}
                            </span>
                          ) : (
                            <span className="shrink-0 font-mono text-[10px] font-semibold text-[#7A9688]">
                              {loc.code}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#95B0A2]">
                          {loc.subtitle}
                        </p>
                        <p className="mt-2 font-mono text-[11px] text-[#7D9B8C]">
                          Dự kiến {loc.budget} / người
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 03. ACTIVITIES */}
            <div>
              <div className="mb-3.5 flex items-baseline justify-between">
                <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                  3. Hoạt động muốn chơi
                </h2>
                <span className="font-mono text-[11px] text-[#D8B162]">
                  CHỌN NHIỀU ({selectedActivityIds.length})
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {ACTIVITY_OPTIONS.map((act) => {
                  const active = selectedActivityIds.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => toggleActivity(act.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-[#D8B162] bg-[#D8B162]/15 text-[#FAF4E8]'
                          : 'border-white/10 bg-white/[0.03] text-[#AFC6BA] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span>{act.emoji}</span>
                      <span>{act.name}</span>
                      {active && <Check className="h-3.5 w-3.5 text-[#D8B162]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 04. PASSENGER CHECK-IN */}
            <form
              onSubmit={handleConfirmTicket}
              className="space-y-4 border-t border-white/10 pt-8"
            >
              <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                4. Xác nhận tham gia
              </h2>

              <div>
                <p className="mb-2 text-xs text-[#8AA698]">
                  Chọn nhanh tên của bạn hoặc tự nhập bên dưới:
                </p>
                <div className="flex flex-wrap gap-2">
                  {GUEST_PRESETS.map((preset) => {
                    const active = passengerName.trim() === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setPassengerName(preset);
                          setIsConfirmed(false);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#D8B162] bg-[#D8B162]/20 text-[#FAF4E8]'
                            : 'border-white/10 bg-white/[0.03] text-[#AFC6BA] hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span>{preset}</span>
                        {active && <Check className="h-3.5 w-3.5 text-[#D8B162]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  maxLength={48}
                  value={passengerName}
                  onChange={(e) => {
                    setPassengerName(e.target.value);
                    setIsConfirmed(false);
                  }}
                  placeholder="Hoặc tự nhập tên / biệt danh *"
                  className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-[#7A9688] outline-none transition focus:border-[#D8B162]"
                />

                <input
                  type="text"
                  maxLength={90}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setIsConfirmed(false);
                  }}
                  placeholder="Lời nhắn vui (tùy chọn)..."
                  className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-[#7A9688] outline-none transition focus:border-[#D8B162]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'going', label: '🎄 Chắc chắn đi' },
                    { id: 'maybe', label: '✨ 90% sẽ đi' },
                    { id: 'declined', label: '⛄ Tiếc quá bận rồi' },
                  ] as Array<{ id: RsvpStatus; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setStatus(opt.id);
                      setIsConfirmed(false);
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      status === opt.id
                        ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
                        : 'border-white/10 bg-white/[0.03] text-[#9CB5A8] hover:border-white/25'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B92B27] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition hover:bg-[#CC332E] active:scale-[0.99] sm:w-auto"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isConfirmed ? 'Cập Nhật & Đóng Dấu Lại' : 'Đóng Dấu Boarding Pass'}</span>
              </button>
            </form>
          </div>

          {/* RIGHT: Sticky Live Boarding Pass */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
                LIVE PREVIEW
              </span>
              <span className="text-xs text-[#8AA698]">Tự động cập nhật khi bạn chọn</span>
            </div>

            <BoardingPassCard
              ref={ticketRef}
              passengerName={passengerName}
              selectedTime={selectedTime}
              selectedLocations={selectedLocations}
              selectedActivityIds={selectedActivityIds}
              status={status}
              note={note}
              seat={seat}
              isConfirmed={isConfirmed}
              bookingCode={bookingCode}
            />

            {/* Export Actions */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleDownloadTicket}
                disabled={isDownloading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8B162]/40 bg-[#D8B162]/15 px-3 py-2.5 text-xs font-semibold text-[#F6DA99] transition hover:bg-[#D8B162]/25 disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isDownloading ? 'Đang tải...' : 'Tải PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/10"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy gửi nhóm</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/10"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Copy link</span>
              </button>
            </div>
          </div>
        </section>

        <footer className="mt-20 border-t border-white/[0.07] pt-6 text-center text-xs text-[#6E8A7C]">
          XMAS EXPRESS 2026 · {EVENT_CONFIG.hostName}
        </footer>
      </main>

      {/* Minimal Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4">
          <div className="rounded-full border border-[#D8B162]/40 bg-[#12291F]/95 px-4 py-2 text-xs font-medium text-[#FAF4E8] shadow-xl backdrop-blur-md">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
