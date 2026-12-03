import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Heart,
  ImagePlus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { GUEST_PROFILES, resolveGuestProfile } from '../data/eventData';
import { compressImageFile } from '../utils/imageCompress';

export interface MemoryPost {
  id: string;
  author: string;
  authorKey: string;
  note: string;
  hasImage: boolean;
  imageUrl: string | null;
  likes?: string[];
  createdAt: string;
}

interface MemoryWallSectionProps {
  selectedGuestName: string;
  initialFilterMember?: string;
  isAdmin?: boolean;
  onNotify: (message: string) => void;
}

const LOCAL_MEMORIES_KEY = 'xmas-express-keke-2026-v2-memories';
const LOCAL_VOTER_KEY = 'xmas-express-keke-2026-device-voter';
const MAX_PHOTOS_PER_MEMBER = 15;
const INITIAL_VISIBLE_COUNT = 8;
const LOAD_MORE_STEP = 12;

function getMemoryVoterKey(guestName: string): string {
  const clean = normalizeKey(guestName);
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

function normalizeKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
}

function loadLocalMemories(): MemoryPost[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_MEMORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MemoryPost[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalMemories(list: MemoryPost[]) {
  try {
    window.localStorage.setItem(LOCAL_MEMORIES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors on local fallback
  }
}

function formatMemoryDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function MemoryWallSection({
  selectedGuestName,
  initialFilterMember,
  isAdmin = false,
  onNotify,
}: MemoryWallSectionProps) {
  const [memories, setMemories] = useState<MemoryPost[]>(() => loadLocalMemories());
  const [isLoading, setIsLoading] = useState(false);
  const [filterAuthorKey, setFilterAuthorKey] = useState<string>(() => {
    if (!initialFilterMember || initialFilterMember === 'all') return 'all';
    const profile = resolveGuestProfile(initialFilterMember);
    return normalizeKey(profile ? profile.name : initialFilterMember);
  });
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);

  const [showComposer, setShowComposer] = useState(false);
  const [authorName, setAuthorName] = useState<string>(selectedGuestName || '');
  const [noteText, setNoteText] = useState('');
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(false);
  const [isDownloadingPhoto, setIsDownloadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lightboxTouchStartXRef = useRef<number | null>(null);

  const voterKey = useMemo(() => getMemoryVoterKey(selectedGuestName), [selectedGuestName]);

  useEffect(() => {
    if (selectedGuestName) {
      setAuthorName(selectedGuestName);
    }
  }, [selectedGuestName]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [filterAuthorKey]);

  const fetchMemories = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch('/api/memories', { cache: 'no-store' });
      if (!res.ok) throw new Error('API unavailable');
      const data = (await res.json()) as {
        storage: 'cloud' | 'none' | 'error';
        entries?: MemoryPost[];
      };
      if (data.storage === 'cloud' && Array.isArray(data.entries)) {
        setMemories(data.entries);
        saveLocalMemories(data.entries);
      } else {
        setMemories(loadLocalMemories());
      }
    } catch {
      setMemories(loadLocalMemories());
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMemories(true);
  }, [fetchMemories]);

  // Count photos already uploaded by each member (for quota display)
  const photoCountByAuthor = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of memories) {
      if (item.hasImage) {
        map.set(item.authorKey, (map.get(item.authorKey) ?? 0) + 1);
      }
    }
    return map;
  }, [memories]);

  const totalPostsByAuthor = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of memories) {
      map.set(item.authorKey, (map.get(item.authorKey) ?? 0) + 1);
    }
    return map;
  }, [memories]);

  const currentAuthorKey = authorName ? normalizeKey(authorName) : '';
  const currentAuthorPhotoCount = currentAuthorKey
    ? photoCountByAuthor.get(currentAuthorKey) ?? 0
    : 0;
  const remainingPhotoSlots = Math.max(
    0,
    MAX_PHOTOS_PER_MEMBER - currentAuthorPhotoCount - pendingImages.length
  );

  const filteredMemories = useMemo(() => {
    if (filterAuthorKey === 'all') return memories;
    return memories.filter((m) => m.authorKey === filterAuthorKey);
  }, [memories, filterAuthorKey]);

  const visibleMemories = useMemo(
    () => filteredMemories.slice(0, visibleCount),
    [filteredMemories, visibleCount]
  );

  const remainingHiddenCount = Math.max(0, filteredMemories.length - visibleCount);

  const photoMemories = useMemo(
    () => filteredMemories.filter((m) => m.hasImage && m.imageUrl),
    [filteredMemories]
  );

  const activeLightboxIndex = useMemo(
    () => (lightboxId ? photoMemories.findIndex((m) => m.id === lightboxId) : -1),
    [lightboxId, photoMemories]
  );
  const activeLightboxItem = activeLightboxIndex >= 0 ? photoMemories[activeLightboxIndex] : null;

  const goLightboxPrev = useCallback(() => {
    if (photoMemories.length <= 1 || activeLightboxIndex < 0) return;
    const prevIdx = (activeLightboxIndex - 1 + photoMemories.length) % photoMemories.length;
    setLightboxId(photoMemories[prevIdx].id);
  }, [activeLightboxIndex, photoMemories]);

  const goLightboxNext = useCallback(() => {
    if (photoMemories.length <= 1 || activeLightboxIndex < 0) return;
    const nextIdx = (activeLightboxIndex + 1) % photoMemories.length;
    setLightboxId(photoMemories[nextIdx].id);
  }, [activeLightboxIndex, photoMemories]);

  useEffect(() => {
    if (!lightboxId) {
      setIsSlideshowPlaying(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxId(null);
      if (e.key === 'ArrowRight') goLightboxNext();
      if (e.key === 'ArrowLeft') goLightboxPrev();
      if (e.key === ' ') {
        e.preventDefault();
        setIsSlideshowPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxId, goLightboxNext, goLightboxPrev]);

  // Auto-advance Slideshow every 4.2 seconds when playing
  useEffect(() => {
    if (!lightboxId || !isSlideshowPlaying || photoMemories.length <= 1) return;
    const timer = window.setInterval(() => {
      goLightboxNext();
    }, 4200);
    return () => window.clearInterval(timer);
  }, [lightboxId, isSlideshowPlaying, photoMemories.length, goLightboxNext]);

  const handleToggleLikeMemory = async (post: MemoryPost) => {
    setMemories((prev) => {
      const next = prev.map((item) => {
        if (item.id !== post.id) return item;
        const likes = Array.isArray(item.likes) ? [...item.likes] : [];
        const idx = likes.indexOf(voterKey);
        if (idx >= 0) likes.splice(idx, 1);
        else likes.push(voterKey);
        return { ...item, likes };
      });
      saveLocalMemories(next);
      return next;
    });

    try {
      const res = await fetch('/api/memories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: post.id, voterKey }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          entries?: MemoryPost[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setMemories(data.entries);
          saveLocalMemories(data.entries);
        }
      }
    } catch {
      // keep optimistic update
    }
  };

  const handleDownloadMemoryPhoto = async (post: MemoryPost) => {
    if (!post.imageUrl || isDownloadingPhoto) return;
    setIsDownloadingPhoto(true);
    try {
      const res = await fetch(post.imageUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const slug = normalizeKey(post.author) || 'keke';
      link.download = `keke-noel-2026-${slug}-${post.id.slice(-4)}.jpg`;
      link.href = blobUrl;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      onNotify('Đã tải ảnh kỷ niệm về máy!');
    } catch {
      onNotify('Không thể tải ảnh tự động, bạn có thể nhấn giữ ảnh để lưu nhé');
    } finally {
      setIsDownloadingPhoto(false);
    }
  };

  const handleStartSlideshow = () => {
    if (photoMemories.length === 0) return;
    setLightboxId(photoMemories[0].id);
    setIsSlideshowPlaying(true);
  };

  const handleSelectFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    if (!authorName.trim()) {
      onNotify('Hãy chọn tên của bạn trước khi thêm ảnh nhé');
      return;
    }

    const slotsLeft = Math.max(
      0,
      MAX_PHOTOS_PER_MEMBER - currentAuthorPhotoCount - pendingImages.length
    );
    if (slotsLeft <= 0) {
      onNotify(`Mỗi người tối đa ${MAX_PHOTOS_PER_MEMBER} ảnh kỷ niệm nhé!`);
      return;
    }

    const accepted = files.slice(0, slotsLeft);
    if (files.length > slotsLeft) {
      onNotify(`Bạn còn ${slotsLeft} lượt ảnh nữa (tối đa ${MAX_PHOTOS_PER_MEMBER} ảnh/người)`);
    }

    setIsCompressing(true);
    try {
      const compressed: string[] = [];
      for (const file of accepted) {
        const dataUrl = await compressImageFile(file);
        compressed.push(dataUrl);
      }
      setPendingImages((prev) => [...prev, ...compressed]);
    } catch {
      onNotify('Có ảnh không đọc được — bạn thử chọn định dạng JPG/PNG nhé');
    } finally {
      setIsCompressing(false);
    }
  };

  const handlePublishMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = authorName.trim();
    const cleanNote = noteText.trim();

    if (!cleanAuthor) {
      onNotify('Hãy chọn tên của bạn trước khi đăng kỷ niệm nhé');
      return;
    }
    if (!cleanNote && pendingImages.length === 0) {
      onNotify('Hãy chọn ít nhất 1 ảnh hoặc viết vài dòng lưu niệm nhé');
      return;
    }

    setIsUploading(true);
    try {
      const payloads: Array<{ author: string; note: string; imageDataUrl: string }> =
        pendingImages.length > 0
          ? pendingImages.map((img, idx) => ({
              author: cleanAuthor,
              note: idx === 0 ? cleanNote : '',
              imageDataUrl: img,
            }))
          : [{ author: cleanAuthor, note: cleanNote, imageDataUrl: '' }];

      let latestCloudEntries: MemoryPost[] | null = null;
      let usedCloud = false;
      let uploadedCount = 0;

      for (let i = 0; i < payloads.length; i++) {
        const item = payloads[i];
        const res = await fetch('/api/memories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });

        const data = (await res.json()) as {
          storage?: 'cloud' | 'none' | 'error';
          error?: string;
          entries?: MemoryPost[];
        };

        if (!res.ok) {
          if (usedCloud && latestCloudEntries) {
            setMemories(latestCloudEntries);
            saveLocalMemories(latestCloudEntries);
          }
          if (pendingImages.length > 0 && uploadedCount > 0) {
            setPendingImages((prev) => prev.slice(uploadedCount));
          }
          onNotify(data.error || 'Không thể đăng kỷ niệm lúc này, thử lại nhé');
          setIsUploading(false);
          return;
        }

        uploadedCount += 1;
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          usedCloud = true;
          latestCloudEntries = data.entries;
        }
      }

      if (usedCloud && latestCloudEntries) {
        setMemories(latestCloudEntries);
        saveLocalMemories(latestCloudEntries);
      } else {
        const created: MemoryPost[] = payloads.map((item, idx) => ({
          id: `local_${Date.now()}_${idx}`,
          author: item.author,
          authorKey: normalizeKey(item.author),
          note: item.note,
          hasImage: Boolean(item.imageDataUrl),
          imageUrl: item.imageDataUrl || null,
          createdAt: new Date().toISOString(),
        }));
        setMemories((prev) => {
          const next = [...created, ...prev];
          saveLocalMemories(next);
          return next;
        });
      }

      setNoteText('');
      setPendingImages([]);
      setShowComposer(false);
      onNotify(
        payloads.length > 1
          ? `Đã lưu ${payloads.length} ảnh kỷ niệm vào album Nhóm Keke!`
          : 'Đã lưu kỷ niệm vào album chung của Nhóm Keke!'
      );
    } catch {
      onNotify('Mạng hơi chập chờn — bạn thử bấm đăng lại nhé');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMemory = async (post: MemoryPost) => {
    if (!window.confirm(`Xóa kỷ niệm này của "${post.author}"?`)) return;

    setMemories((prev) => {
      const next = prev.filter((item) => item.id !== post.id);
      saveLocalMemories(next);
      return next;
    });

    if (lightboxId === post.id) setLightboxId(null);

    try {
      const res = await fetch(`/api/memories?id=${encodeURIComponent(post.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          entries?: MemoryPost[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setMemories(data.entries);
          saveLocalMemories(data.entries);
        }
      }
    } catch {
      // already removed locally
    }
    onNotify('Đã xóa kỷ niệm khỏi album');
  };

  return (
    <section id="memory-wall" className="scroll-mt-20">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
            ALBUM KỶ NIỆM SAU BUỔI HẸN
          </span>
          <h2 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8] sm:text-2xl">
            Góc Lưu Giữ Kỷ Niệm Nhóm Keke
          </h2>
          <p className="mt-1 text-xs text-[#8AA698]">
            Đăng ảnh &amp; note sau buổi đi chơi để cả hội cùng xem lại (tối đa{' '}
            {MAX_PHOTOS_PER_MEMBER} ảnh/người)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchMemories(false)}
            disabled={isLoading}
            aria-label="Làm mới album"
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#C5D8CE] transition hover:border-white/25 hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Làm mới</span>
          </button>

          {photoMemories.length > 0 && (
            <button
              type="button"
              onClick={handleStartSlideshow}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[#D8B162]/45 bg-[#D8B162]/12 px-3.5 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/22 active:scale-95"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Slideshow</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#D8B162] px-4 py-1.5 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-95 sm:flex-initial"
          >
            {showComposer ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showComposer ? 'Đóng khung đăng' : 'Đăng ảnh & note'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Upload & Note Composer (compact mobile layout) */}
      <AnimatePresence initial={false}>
        {showComposer && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handlePublishMemory}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3.5 rounded-2xl border border-[#D8B162]/35 bg-[#10241B] p-3.5 sm:p-5">
              {/* Step A: Pick Author */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                    CHỌN NGƯỜI ĐĂNG
                  </span>
                  {authorName && (
                    <span className="font-mono text-[10.5px] text-[#A8C2B5]">
                      Đã dùng:{' '}
                      <strong className="text-[#F5D692]">
                        {currentAuthorPhotoCount + pendingImages.length}/{MAX_PHOTOS_PER_MEMBER}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
                  {GUEST_PROFILES.map((profile) => {
                    const active = authorName.trim() === profile.name;
                    const count = photoCountByAuthor.get(normalizeKey(profile.name)) ?? 0;
                    return (
                      <button
                        key={profile.slug}
                        type="button"
                        onClick={() => {
                          setAuthorName(profile.name);
                          setPendingImages([]);
                        }}
                        className={`inline-flex min-h-[36px] items-center justify-between gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition sm:min-h-0 sm:rounded-full sm:px-3 ${
                          active
                            ? 'border-[#D8B162] bg-[#183829] text-[#FAF4E8]'
                            : 'border-white/10 bg-white/[0.03] text-[#AFC6BA] hover:border-white/25'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: profile.accentHex }}
                          />
                          <span className="truncate">{profile.tabLabel}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[9.5px] text-[#8AA698]">
                          {count}/{MAX_PHOTOS_PER_MEMBER}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step B: Pick Photos — Compact 4-col mobile / 6-col desktop thumbnail grid */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleSelectFiles(e)}
                  className="hidden"
                />

                {pendingImages.length > 0 && (
                  <div className="mb-2.5 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {pendingImages.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square overflow-hidden rounded-xl border border-[#D8B162]/40 bg-black/30"
                      >
                        <img
                          src={src}
                          alt={`Ảnh xem trước ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPendingImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Xóa ảnh này"
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {remainingPhotoSlots > 0 ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isCompressing}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#D8B162]/45 bg-white/[0.025] px-4 py-2.5 text-xs font-semibold text-[#E6D4AC] transition hover:border-[#D8B162] hover:bg-[#D8B162]/10 disabled:opacity-60"
                  >
                    <ImagePlus className="h-4 w-4 text-[#D8B162]" />
                    <span>
                      {isCompressing
                        ? 'Đang nén ảnh...'
                        : pendingImages.length > 0
                          ? `Chọn thêm ảnh (còn ${remainingPhotoSlots} lượt)`
                          : `Chọn ảnh từ máy (còn ${remainingPhotoSlots}/${MAX_PHOTOS_PER_MEMBER} ảnh)`}
                    </span>
                  </button>
                ) : (
                  authorName && (
                    <p className="text-xs text-amber-300/90">
                      Bạn đã dùng hết {MAX_PHOTOS_PER_MEMBER}/{MAX_PHOTOS_PER_MEMBER} lượt ảnh —
                      vẫn có thể đăng thêm note chữ hoặc xóa bớt ảnh cũ.
                    </p>
                  )
                )}
              </div>

              {/* Step C: Write Memory Note */}
              <div>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Viết vài dòng cảm xúc hoặc kỷ niệm đáng nhớ gửi Nhóm Keke..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none transition focus:border-[#D8B162] sm:text-sm"
                />
                <div className="mt-1 flex items-center justify-between text-[10.5px] text-[#7E998B]">
                  <span>Đăng kèm ảnh hoặc chỉ đăng note chữ đều được</span>
                  <span className="font-mono">{noteText.length}/320</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUploading || isCompressing}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#D8B162] px-5 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] disabled:opacity-60 sm:ml-auto sm:flex sm:w-auto"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>
                  {isUploading
                    ? 'Đang tải lên...'
                    : pendingImages.length > 1
                      ? `Đăng ${pendingImages.length} ảnh vào Album`
                      : 'Đăng vào Album chung'}
                </span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Single-Row Horizontally Scrollable Filter Strip on Mobile */}
      <div className="-mx-4 mt-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0">
        <button
          type="button"
          onClick={() => setFilterAuthorKey('all')}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
            filterAuthorKey === 'all'
              ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
              : 'border-white/10 bg-white/[0.025] text-[#9BB4A7] hover:border-white/25'
          }`}
        >
          Tất cả ({memories.length})
        </button>

        {GUEST_PROFILES.map((profile) => {
          const key = normalizeKey(profile.name);
          const count = totalPostsByAuthor.get(key) ?? 0;
          const active = filterAuthorKey === key;
          return (
            <button
              key={profile.slug}
              type="button"
              onClick={() => setFilterAuthorKey(key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
                  : 'border-white/10 bg-white/[0.025] text-[#9BB4A7] hover:border-white/25'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: profile.accentHex }}
              />
              <span>{profile.tabLabel}</span>
              {count > 0 && <span className="font-mono text-[10px] text-[#D8B162]">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Active personal album banner when filtered to a specific member (e.g. via QR scan) */}
      {filterAuthorKey !== 'all' && (() => {
        const activeProfile = GUEST_PROFILES.find(
          (p) => normalizeKey(p.name) === filterAuthorKey
        );
        return (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8B162]/35 bg-[#D8B162]/[0.07] px-3.5 py-2.5 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: activeProfile?.accentHex ?? '#D8B162' }}
              />
              <span className="truncate text-[#FAF4E8]">
                Đang xem Góc Kỷ Niệm của{' '}
                <strong className="text-[#F5D692]">
                  {activeProfile?.name ?? initialFilterMember ?? 'Thành viên'}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFilterAuthorKey('all')}
              className="shrink-0 font-semibold text-[#D8B162] underline-offset-4 hover:underline"
            >
              Xem tất cả cả nhóm
            </button>
          </div>
        );
      })()}

      {/* Compact 2-Column Mobile / 3-4 Column Desktop Gallery Grid */}
      {filteredMemories.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-6 py-10 text-center">
          <Camera className="mx-auto h-7 w-7 text-[#7E998B]" />
          <p className="mt-2.5 text-sm font-medium text-[#C2D4CA]">
            {memories.length === 0
              ? 'Album kỷ niệm đang chờ những bức ảnh đầu tiên của Nhóm Keke.'
              : 'Thành viên này chưa đăng kỷ niệm nào.'}
          </p>
          <button
            type="button"
            onClick={() => setShowComposer(true)}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl border border-[#D8B162]/45 bg-[#D8B162]/12 px-4 py-2 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/20"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Đăng ảnh &amp; note ngay</span>
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4">
            {visibleMemories.map((post) => {
              const profile = resolveGuestProfile(post.author);

              // Compact visual photo tile (tap to inspect full-size & caption in Lightbox)
              if (post.hasImage && post.imageUrl) {
                return (
                  <article
                    key={post.id}
                    className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.09] bg-black/40 transition hover:border-[#D8B162]/55"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxId(post.id)}
                      className="relative h-full w-full text-left"
                    >
                      <img
                        src={post.imageUrl}
                        alt={`Kỷ niệm của ${post.author}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 pt-8 pb-2.5 sm:px-3">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: profile?.accentHex ?? '#D8B162' }}
                            />
                            <span className="truncate text-[11px] font-bold text-[#FAF4E8]">
                              {profile?.tabLabel ?? post.author}
                            </span>
                          </div>
                          {(post.likes?.length ?? 0) > 0 && (
                            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-black/55 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-rose-300">
                              <Heart className="h-2.5 w-2.5 fill-current" />
                              <span>{post.likes?.length}</span>
                            </span>
                          )}
                        </div>
                        {post.note && (
                          <p className="mt-0.5 line-clamp-1 text-[10.5px] text-[#DCE6E0]">
                            {post.note}
                          </p>
                        )}
                      </div>
                    </button>

                    {/* Admin-only desktop quick delete */}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDeleteMemory(post);
                        }}
                        title="Xóa ảnh này (Admin)"
                        className="absolute top-2 right-2 hidden rounded-full bg-black/65 p-1.5 text-white/75 opacity-0 transition hover:bg-rose-600 hover:text-white group-hover:opacity-100 sm:flex"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </article>
                );
              }

              // Text-only note card spans full width on mobile so notes remain clean & easy to read
              return (
                <article
                  key={post.id}
                  className="col-span-2 flex flex-col justify-between rounded-2xl border border-[#D8B162]/20 bg-white/[0.03] p-3.5 sm:col-span-1 sm:p-4"
                >
                  <p className="font-serif text-xs leading-relaxed italic whitespace-pre-wrap text-[#FAF4E8] sm:text-sm">
                    “{post.note}”
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: profile?.accentHex ?? '#D8B162' }}
                      />
                      <span className="truncate text-[11px] font-bold text-[#FAF4E8]">
                        {profile?.tabLabel ?? post.author}
                      </span>
                      <span className="font-mono text-[9.5px] text-[#7E998B]">
                        · {formatMemoryDate(post.createdAt)}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {(() => {
                        const likes = post.likes ?? [];
                        const liked = likes.includes(voterKey);
                        return (
                          <button
                            type="button"
                            onClick={() => void handleToggleLikeMemory(post)}
                            aria-label={liked ? 'Bỏ thả tim' : 'Thả tim'}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold transition active:scale-90 ${
                              liked
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'text-[#7A9688] hover:text-rose-300'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                            {likes.length > 0 && <span>{likes.length}</span>}
                          </button>
                        );
                      })()}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteMemory(post)}
                          title="Xóa ghi chú này (Admin)"
                          className="rounded-md p-1 text-[#7A9688] transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination Controls so even 60 photos never make mobile endless */}
          {(remainingHiddenCount > 0 || visibleCount > INITIAL_VISIBLE_COUNT) && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {remainingHiddenCount > 0 && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8B162]/45 bg-[#D8B162]/12 px-4 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/22"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Xem thêm ({remainingHiddenCount} kỷ niệm)</span>
                </button>
              )}

              {visibleCount > INITIAL_VISIBLE_COUNT && (
                <button
                  type="button"
                  onClick={() => {
                    setVisibleCount(INITIAL_VISIBLE_COUNT);
                    document
                      .getElementById('memory-wall')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-[#C5D8CE] transition hover:border-white/25 hover:text-white"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Thu gọn</span>
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Fullscreen Photo Lightbox Viewer with Touch Swipe */}
      <AnimatePresence>
        {activeLightboxItem && activeLightboxItem.imageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxId(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-3 backdrop-blur-md sm:p-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                lightboxTouchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (lightboxTouchStartXRef.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? lightboxTouchStartXRef.current;
                const dx = endX - lightboxTouchStartXRef.current;
                lightboxTouchStartXRef.current = null;
                if (dx < -45) goLightboxNext();
                if (dx > 45) goLightboxPrev();
              }}
              className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D8B162]/30 bg-[#0D1E17] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#FAF4E8]">
                    {activeLightboxItem.author}
                  </p>
                  <p className="font-mono text-[10px] text-[#8AA698]">
                    {formatMemoryDate(activeLightboxItem.createdAt)} · Ảnh{' '}
                    {activeLightboxIndex + 1}/{photoMemories.length}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {/* Heart Like Toggle */}
                  {(() => {
                    const likes = activeLightboxItem.likes ?? [];
                    const liked = likes.includes(voterKey);
                    return (
                      <button
                        type="button"
                        onClick={() => void handleToggleLikeMemory(activeLightboxItem)}
                        aria-label={liked ? 'Bỏ thả tim' : 'Thả tim ảnh này'}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-bold transition active:scale-90 ${
                          liked
                            ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
                            : 'border-white/10 text-[#9BB4A7] hover:border-rose-400/40 hover:text-rose-300'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                        <span>{likes.length}</span>
                      </button>
                    );
                  })()}

                  {/* Play / Pause Slideshow */}
                  {photoMemories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setIsSlideshowPlaying((p) => !p)}
                      aria-label={isSlideshowPlaying ? 'Tạm dừng Slideshow' : 'Phát Slideshow'}
                      title={isSlideshowPlaying ? 'Tạm dừng Slideshow' : 'Phát Slideshow'}
                      className={`rounded-lg border p-1.5 transition ${
                        isSlideshowPlaying
                          ? 'border-[#D8B162]/60 bg-[#D8B162]/20 text-[#F5D692]'
                          : 'border-white/10 text-[#9BB4A7] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {isSlideshowPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>
                  )}

                  {/* Download Original Photo */}
                  <button
                    type="button"
                    onClick={() => void handleDownloadMemoryPhoto(activeLightboxItem)}
                    disabled={isDownloadingPhoto}
                    aria-label="Tải ảnh về máy"
                    title="Tải ảnh gốc về máy"
                    className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-[#D8B162]/50 hover:text-[#F5D692] disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteMemory(activeLightboxItem)}
                      aria-label="Xóa ảnh này (Admin)"
                      className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxId(null)}
                    aria-label="Đóng ảnh"
                    className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Subtle Slideshow progress line when auto-playing */}
              {isSlideshowPlaying && photoMemories.length > 1 && (
                <div className="h-0.5 w-full overflow-hidden bg-white/10">
                  <motion.div
                    key={activeLightboxItem.id}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 4.2, ease: 'linear' }}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-full bg-gradient-to-r from-[#D8B162] to-[#F5D692]"
                  />
                </div>
              )}

              <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black/60">
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={`Kỷ niệm của ${activeLightboxItem.author}`}
                  className="max-h-[68dvh] w-auto max-w-full object-contain select-none"
                />

                {photoMemories.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goLightboxPrev}
                      aria-label="Ảnh trước"
                      className="absolute left-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-[#D8B162] hover:bg-black/80 sm:left-3 sm:h-10 sm:w-10"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goLightboxNext}
                      aria-label="Ảnh tiếp theo"
                      className="absolute right-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-[#D8B162] hover:bg-black/80 sm:right-3 sm:h-10 sm:w-10"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {activeLightboxItem.note && (
                <div className="border-t border-white/10 px-4 py-3 sm:px-5 sm:py-3.5">
                  <p className="text-xs leading-relaxed whitespace-pre-wrap text-[#E8EFEA] sm:text-sm">
                    {activeLightboxItem.note}
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
