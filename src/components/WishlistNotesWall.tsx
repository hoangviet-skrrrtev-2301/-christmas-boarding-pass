import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Gift,
  Heart,
  Plus,
  RefreshCw,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { CrewCheckIn, GUEST_PROFILES, resolveGuestProfile } from '../data/eventData';

export interface FreeNoteEntry {
  id: string;
  author: string;
  wishlist?: string;
  note?: string;
  likes?: string[];
  createdAt: string;
}

interface UnifiedNoteCard {
  id: string;
  author: string;
  wishlist: string;
  note: string;
  likes: string[];
  source: 'free' | 'ticket';
  createdAt: string;
}

interface WishlistNotesWallProps {
  crewList: CrewCheckIn[];
  selectedGuestName: string;
  isAdmin?: boolean;
  onOpenSecretSanta: () => void;
  onNotify: (message: string) => void;
}

const LOCAL_NOTES_KEY = 'xmas-express-keke-2026-v2-free-notes';
const LOCAL_VOTER_KEY = 'xmas-express-keke-2026-device-voter';
const BASIC_VISIBLE_COUNT = 6; // 3x2 grid on desktop
const EXPAND_STEP = 6;

function getVoterKey(guestName: string): string {
  const clean = guestName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
  if (clean) return clean;
  try {
    let existing = window.localStorage.getItem(LOCAL_VOTER_KEY);
    if (!existing) {
      existing = `guest_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(LOCAL_VOTER_KEY, existing);
    }
    return existing;
  } catch {
    return 'guest_default';
  }
}

function loadLocalNotes(): FreeNoteEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_NOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as FreeNoteEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalNotes(list: FreeNoteEntry[]) {
  try {
    window.localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

// Gentle organic post-it tilts (stays neatly framed inside the 2x3 mobile / 3x2 desktop board)
const NOTE_TILTS = [
  '-rotate-[1.1deg]',
  'rotate-[0.9deg]',
  '-rotate-[0.7deg]',
  'rotate-[1.1deg]',
  '-rotate-[0.9deg]',
  'rotate-[0.7deg]',
];

const TAPE_TILTS = [
  '-rotate-[2.5deg]',
  'rotate-[2deg]',
  '-rotate-[1.5deg]',
  'rotate-[2.5deg]',
  '-rotate-[2deg]',
  'rotate-[1.5deg]',
];

export function WishlistNotesWall({
  crewList,
  selectedGuestName,
  isAdmin = false,
  onOpenSecretSanta,
  onNotify,
}: WishlistNotesWallProps) {
  const [freeNotes, setFreeNotes] = useState<FreeNoteEntry[]>(() => loadLocalNotes());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [showComposer, setShowComposer] = useState(false);
  const [authorName, setAuthorName] = useState<string>(selectedGuestName || '');
  const [wishlistInput, setWishlistInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [visibleCount, setVisibleCount] = useState<number>(BASIC_VISIBLE_COUNT);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (selectedGuestName) {
      setAuthorName(selectedGuestName);
    }
  }, [selectedGuestName]);

  const fetchFreeNotes = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const res = await fetch('/api/notes', { cache: 'no-store' });
      if (!res.ok) throw new Error('Notes API unavailable');
      const data = (await res.json()) as {
        storage: 'cloud' | 'none' | 'error';
        entries?: FreeNoteEntry[];
      };
      if (data.storage === 'cloud' && Array.isArray(data.entries)) {
        setFreeNotes(data.entries);
        saveLocalNotes(data.entries);
      } else {
        setFreeNotes(loadLocalNotes());
      }
    } catch {
      setFreeNotes(loadLocalNotes());
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchFreeNotes(true);
  }, [fetchFreeNotes]);

  // Combine freeform notes + ticket notes (sorted newest-first)
  const allNotes = useMemo<UnifiedNoteCard[]>(() => {
    const fromFree: UnifiedNoteCard[] = freeNotes
      .filter((n) => Boolean(n.wishlist?.trim()) || Boolean(n.note?.trim()))
      .map((n) => ({
        id: n.id,
        author: n.author,
        wishlist: (n.wishlist || '').trim(),
        note: (n.note || '').trim(),
        likes: Array.isArray(n.likes) ? n.likes : [],
        source: 'free',
        createdAt: n.createdAt || '',
      }));

    const fromTickets: UnifiedNoteCard[] = crewList
      .filter((m) => Boolean(m.wishlist?.trim()) || Boolean(m.note?.trim()))
      .map((m) => ({
        id: `ticket_${m.id}`,
        author: m.name,
        wishlist: (m.wishlist || '').trim(),
        note: (m.note || '').trim(),
        likes: [],
        source: 'ticket',
        createdAt: m.updatedAt || '',
      }));

    return [...fromFree, ...fromTickets].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [freeNotes, crewList]);

  const visibleNotes = useMemo(
    () => allNotes.slice(0, visibleCount),
    [allNotes, visibleCount]
  );
  const remainingCount = Math.max(0, allNotes.length - visibleCount);

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = authorName.trim();
    const cleanWish = wishlistInput.trim();
    const cleanNote = noteInput.trim();

    if (!cleanAuthor) {
      onNotify('Hãy chọn tên của bạn trước khi dán note nhé');
      return;
    }
    if (!cleanWish && !cleanNote) {
      onNotify('Hãy viết Wishlist hoặc Lời nhắn trước khi dán note nhé');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: cleanAuthor,
          wishlist: cleanWish,
          note: cleanNote,
        }),
      });

      const data = (await res.json()) as {
        storage?: 'cloud' | 'none' | 'error';
        error?: string;
        entries?: FreeNoteEntry[];
      };

      if (!res.ok) {
        onNotify(data.error || 'Chưa thể dán note lúc này, bạn thử lại nhé');
        return;
      }

      if (data.storage === 'cloud' && Array.isArray(data.entries)) {
        setFreeNotes(data.entries);
        saveLocalNotes(data.entries);
      } else {
        const localItem: FreeNoteEntry = {
          id: `local_note_${Date.now()}`,
          author: cleanAuthor,
          wishlist: cleanWish,
          note: cleanNote,
          createdAt: new Date().toISOString(),
        };
        setFreeNotes((prev) => {
          const next = [localItem, ...prev];
          saveLocalNotes(next);
          return next;
        });
      }

      setWishlistInput('');
      setNoteInput('');
      setShowComposer(false);
      onNotify('Đã dán tờ note mới lên bảng Nhóm Keke!');
    } catch {
      const localItem: FreeNoteEntry = {
        id: `local_note_${Date.now()}`,
        author: cleanAuthor,
        wishlist: cleanWish,
        note: cleanNote,
        createdAt: new Date().toISOString(),
      };
      setFreeNotes((prev) => {
        const next = [localItem, ...prev];
        saveLocalNotes(next);
        return next;
      });
      setWishlistInput('');
      setNoteInput('');
      setShowComposer(false);
      onNotify('Đã dán tờ note mới lên bảng!');
    } finally {
      setIsSaving(false);
    }
  };

  const voterKey = useMemo(() => getVoterKey(selectedGuestName), [selectedGuestName]);

  const handleToggleLikeNote = async (card: UnifiedNoteCard) => {
    if (card.source !== 'free') return;

    // Optimistic update
    setFreeNotes((prev) => {
      const next = prev.map((item) => {
        if (item.id !== card.id) return item;
        const likes = Array.isArray(item.likes) ? [...item.likes] : [];
        const idx = likes.indexOf(voterKey);
        if (idx >= 0) likes.splice(idx, 1);
        else likes.push(voterKey);
        return { ...item, likes };
      });
      saveLocalNotes(next);
      return next;
    });

    try {
      const res = await fetch('/api/notes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: card.id, voterKey }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          entries?: FreeNoteEntry[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setFreeNotes(data.entries);
          saveLocalNotes(data.entries);
        }
      }
    } catch {
      // optimistic state stays
    }
  };

  const handleDeleteFreeNote = async (card: UnifiedNoteCard) => {
    if (card.source !== 'free') return;
    if (!window.confirm(`Xóa tờ note này của "${card.author}"?`)) return;

    setFreeNotes((prev) => {
      const next = prev.filter((item) => item.id !== card.id);
      saveLocalNotes(next);
      return next;
    });

    try {
      const res = await fetch(`/api/notes?id=${encodeURIComponent(card.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          entries?: FreeNoteEntry[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setFreeNotes(data.entries);
          saveLocalNotes(data.entries);
        }
      }
    } catch {
      // already deleted locally
    }
    onNotify('Đã gỡ tờ note khỏi bảng');
  };

  return (
    <div id="wishlist-wall" className="scroll-mt-20">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
            SECRET SANTA &amp; LỜI NHẮN NOEL
          </span>
          <h2 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8] sm:text-2xl">
            Góc Wishlist &amp; Lời Nhắn Nhóm Keke
            {allNotes.length > 0 && (
              <span className="ml-2 font-mono text-sm font-semibold text-[#D8B162]">
                ({allNotes.length})
              </span>
            )}
          </h2>
          <p className="mt-1 text-xs text-[#8AA698]">
            Dán tự do điều ước Giáng sinh hoặc lời nhắn bất cứ lúc nào — kể cả khi chưa chốt vé
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => void fetchFreeNotes(false)}
            disabled={isRefreshing}
            aria-label="Làm mới bảng note"
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#C5D8CE] transition hover:border-white/25 hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Làm mới</span>
          </button>

          <button
            type="button"
            onClick={onOpenSecretSanta}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D8B162]/45 bg-[#D8B162]/12 px-3 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/22 active:scale-95 sm:flex-initial sm:px-3.5"
          >
            <Gift className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Secret Santa</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#D8B162] px-3 py-1.5 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-95 sm:flex-initial sm:px-4"
          >
            {showComposer ? (
              <X className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Plus className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">{showComposer ? 'Đóng' : 'Dán note mới'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Freeform Note Composer */}
      <AnimatePresence initial={false}>
        {showComposer && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmitNote}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3.5 rounded-2xl border border-[#D8B162]/35 bg-[#10241B] p-4 sm:p-5">
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                  CHỌN TÊN THÀNH VIÊN
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
                  {GUEST_PROFILES.map((profile) => {
                    const active = authorName.trim() === profile.name;
                    return (
                      <button
                        key={profile.slug}
                        type="button"
                        onClick={() => setAuthorName(profile.name)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition sm:min-h-0 sm:rounded-full ${
                          active
                            ? 'border-[#D8B162] bg-[#183829] text-[#FAF4E8]'
                            : 'border-white/10 bg-white/[0.03] text-[#AFC6BA] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: profile.accentHex }}
                        />
                        <span className="truncate">{profile.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <input
                  type="text"
                  maxLength={160}
                  value={wishlistInput}
                  onChange={(e) => setWishlistInput(e.target.value)}
                  placeholder="Wishlist Giáng sinh / gợi ý quà Secret Santa (tùy chọn)..."
                  className="w-full rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none transition focus:border-[#D8B162] sm:text-sm"
                />

                <textarea
                  rows={2}
                  maxLength={240}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Viết lời nhắn, ghi chú tự do gửi Nhóm Keke (tùy chọn)..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none transition focus:border-[#D8B162] sm:text-sm"
                />
              </div>

              <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center">
                <span className="text-[11px] text-[#7E998B]">
                  Có thể điền 1 trong 2 hoặc cả 2 ô trên
                </span>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#D8B162] px-5 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] disabled:opacity-60"
                >
                  <StickyNote className="h-3.5 w-3.5" />
                  <span>{isSaving ? 'Đang dán note...' : 'Dán lên bảng note'}</span>
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Notes Grid: Strict 3x2 Basic View (6 notes) + Expand / Collapse */}
      {allNotes.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#D8B162]/25 bg-white/[0.02] px-6 py-9 text-center">
          <p className="text-xs leading-relaxed text-[#9BB4A7] sm:text-sm">
            Bảng note đang trống — bấm <strong className="text-[#F5D692]">Dán tờ note mới</strong>{' '}
            để ghi Wishlist hoặc đôi dòng nhắn nhủ gửi cả hội nhé.
          </p>
        </div>
      ) : (
        <>
        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#081510]/70 p-3 sm:mt-6 sm:p-5">
          <div className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-4 lg:grid-cols-3">
            {visibleNotes.map((card, idx) => {
              const profile = resolveGuestProfile(card.author);
              const accent = profile?.accentHex ?? '#A62626';
              const isExpanded = Boolean(expandedCardIds[card.id]);
              const isLongText = card.note.length > 100 || card.wishlist.length > 75;
              const tiltClass = NOTE_TILTS[idx % NOTE_TILTS.length];
              const tapeTiltClass = TAPE_TILTS[idx % TAPE_TILTS.length];

              return (
                <div
                  key={card.id}
                  className={`relative flex h-full min-w-0 flex-col justify-between rounded-xl border border-[#DFC9A1]/85 bg-gradient-to-b from-[#FFFDF7] to-[#F6EBD4] p-2.5 pt-3.5 text-[#1E2420] shadow-[0_10px_22px_-12px_rgba(0,0,0,0.75)] transition-transform duration-250 hover:z-10 hover:-translate-y-0.5 hover:rotate-0 sm:p-4 sm:pt-5 ${tiltClass}`}
                >
                  {/* Delicate paper tape at top center */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-10 -translate-x-1/2 rounded-[2px] border border-white/30 bg-[#E9D7B1]/90 shadow-sm sm:-top-2 sm:h-3.5 sm:w-14 ${tapeTiltClass}`}
                  />

                  <div className="min-w-0">
                    {/* Author header */}
                    <div className="flex items-center justify-between gap-1.5 border-b border-dashed border-[#D7C098] pb-1.5 sm:gap-2 sm:pb-2.5">
                      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5"
                          style={{ backgroundColor: accent }}
                        />
                        <p className="truncate text-[11px] font-extrabold text-[#182620] sm:text-xs">
                          {profile?.tabLabel ?? card.author}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {card.source === 'ticket' ? (
                          <span className="rounded bg-[#E9DAB9] px-1 py-0.5 font-mono text-[7.5px] font-bold text-[#7A643F] uppercase sm:px-1.5 sm:text-[8.5px]">
                            Trên vé
                          </span>
                        ) : isAdmin ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteFreeNote(card)}
                            title="Xóa tờ note này (Admin)"
                            className="rounded p-0.5 text-[#99825E] transition hover:bg-rose-500/15 hover:text-rose-700 sm:p-1"
                          >
                            <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* Note content (compact 2x3 mobile / 3x2 desktop) */}
                    <div className="mt-2 space-y-2 sm:mt-3 sm:space-y-2.5">
                      {card.wishlist && (
                        <div
                          className="min-w-0 rounded-lg bg-[#F1E4C9]/75 px-2 py-1.5 sm:px-3 sm:py-2"
                          style={{ borderLeft: `2.5px solid ${accent}` }}
                        >
                          <p
                            className="font-mono text-[7.5px] font-bold tracking-[0.14em] uppercase sm:text-[8.5px] sm:tracking-[0.16em]"
                            style={{ color: accent }}
                          >
                            WISHLIST
                          </p>
                          <p
                            className={`mt-0.5 text-[11px] leading-snug font-semibold break-words text-[#231E15] sm:text-xs sm:leading-relaxed ${
                              !isExpanded ? 'line-clamp-2 sm:line-clamp-3' : ''
                            }`}
                          >
                            {card.wishlist}
                          </p>
                        </div>
                      )}

                      {card.note && (
                        <div className="min-w-0 px-0.5">
                          <p className="font-mono text-[7.5px] font-bold tracking-[0.14em] text-[#836F4D] uppercase sm:text-[8.5px] sm:tracking-[0.16em]">
                            LỜI NHẮN
                          </p>
                          <p
                            className={`mt-0.5 font-serif text-[11.5px] leading-snug italic break-words whitespace-pre-wrap text-[#2B3730] sm:mt-1 sm:text-[13px] sm:leading-relaxed ${
                              !isExpanded ? 'line-clamp-3 sm:line-clamp-4' : ''
                            }`}
                          >
                            “{card.note}”
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-dashed border-[#DFCA9F] pt-1.5 sm:mt-3 sm:pt-2">
                    {isLongText ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCardIds((prev) => ({ ...prev, [card.id]: !isExpanded }))
                        }
                        className="font-mono text-[9px] font-bold text-[#8A6728] hover:underline sm:text-[10px]"
                      >
                        {isExpanded ? 'Thu gọn' : 'Đọc thêm'}
                      </button>
                    ) : (
                      <span />
                    )}

                    {card.source === 'free' && (() => {
                      const liked = card.likes.includes(voterKey);
                      return (
                        <button
                          type="button"
                          onClick={() => void handleToggleLikeNote(card)}
                          aria-label={liked ? 'Bỏ thả tim' : 'Thả tim tờ note này'}
                          className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold transition active:scale-90 sm:gap-1 sm:px-2 sm:text-[10.5px] ${
                            liked
                              ? 'bg-[#A62626]/12 text-[#A62626]'
                              : 'text-[#8B7653] hover:bg-[#E9DAC0] hover:text-[#A62626]'
                          }`}
                        >
                          <Heart className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${liked ? 'fill-current' : ''}`} />
                          <span>{card.likes.length > 0 ? card.likes.length : ''}</span>
                        </button>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

          {/* 3x2 Expand / Collapse Controls */}
          {(remainingCount > 0 || visibleCount > BASIC_VISIBLE_COUNT) && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {remainingCount > 0 && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + EXPAND_STEP)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8B162]/45 bg-[#D8B162]/12 px-4 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/22"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Mở rộng thêm ({remainingCount} tờ note)</span>
                </button>
              )}

              {visibleCount > BASIC_VISIBLE_COUNT && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(BASIC_VISIBLE_COUNT)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-[#C5D8CE] transition hover:border-white/25 hover:text-white"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Thu gọn về 6 note</span>
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
