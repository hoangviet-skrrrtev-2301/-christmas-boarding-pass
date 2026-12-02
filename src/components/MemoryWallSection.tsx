import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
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
  createdAt: string;
}

interface MemoryWallSectionProps {
  selectedGuestName: string;
  onNotify: (message: string) => void;
}

const LOCAL_MEMORIES_KEY = 'xmas-express-keke-2026-v2-memories';
const MAX_PHOTOS_PER_MEMBER = 10;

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

export function MemoryWallSection({ selectedGuestName, onNotify }: MemoryWallSectionProps) {
  const [memories, setMemories] = useState<MemoryPost[]>(() => loadLocalMemories());
  const [isLoading, setIsLoading] = useState(false);
  const [filterAuthorKey, setFilterAuthorKey] = useState<string>('all');

  const [showComposer, setShowComposer] = useState(false);
  const [authorName, setAuthorName] = useState<string>(selectedGuestName || '');
  const [noteText, setNoteText] = useState('');
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (selectedGuestName) {
      setAuthorName(selectedGuestName);
    }
  }, [selectedGuestName]);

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

  const photoMemories = useMemo(
    () => filteredMemories.filter((m) => m.hasImage && m.imageUrl),
    [filteredMemories]
  );

  const activeLightboxIndex = useMemo(
    () => (lightboxId ? photoMemories.findIndex((m) => m.id === lightboxId) : -1),
    [lightboxId, photoMemories]
  );
  const activeLightboxItem = activeLightboxIndex >= 0 ? photoMemories[activeLightboxIndex] : null;

  useEffect(() => {
    if (!lightboxId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxId(null);
      if (e.key === 'ArrowRight' && photoMemories.length > 1) {
        const nextIdx = (activeLightboxIndex + 1) % photoMemories.length;
        setLightboxId(photoMemories[nextIdx].id);
      }
      if (e.key === 'ArrowLeft' && photoMemories.length > 1) {
        const prevIdx = (activeLightboxIndex - 1 + photoMemories.length) % photoMemories.length;
        setLightboxId(photoMemories[prevIdx].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxId, activeLightboxIndex, photoMemories]);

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
      // Upload either each selected image (with the note attached to the first photo) or 1 text-only note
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
        // Local fallback when running without cloud Redis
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
        }
      }
    } catch {
      // already removed locally
    }
    onNotify('Đã xóa kỷ niệm khỏi album');
  };

  return (
    <section id="memory-wall" className="mt-20 scroll-mt-20 border-t border-white/10 pt-12">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
            ALBUM KỶ NIỆM SAU BUỔI HẸN
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF4E8]">
            Góc Lưu Giữ Kỷ Niệm Nhóm Keke
          </h2>
          <p className="mt-1 text-xs text-[#8AA698]">
            Đăng ảnh &amp; viết vài dòng note sau buổi đi chơi để cả 6 thành viên cùng xem lại (tối đa{' '}
            {MAX_PHOTOS_PER_MEMBER} ảnh/người)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchMemories(false)}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#C5D8CE] transition hover:border-white/25 hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-95"
          >
            {showComposer ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showComposer ? 'Đóng khung đăng' : 'Đăng ảnh & note'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Upload & Note Composer */}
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
            <div className="mt-5 space-y-4 rounded-2xl border border-[#D8B162]/35 bg-[#10241B] p-4 sm:p-5">
              {/* Step A: Pick Author */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                    CHỌN NGƯỜI ĐĂNG
                  </span>
                  {authorName && (
                    <span className="font-mono text-[10.5px] text-[#A8C2B5]">
                      Ảnh đã đăng:{' '}
                      <strong className="text-[#F5D692]">
                        {currentAuthorPhotoCount + pendingImages.length}/{MAX_PHOTOS_PER_MEMBER}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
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
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#D8B162] bg-[#183829] text-[#FAF4E8]'
                            : 'border-white/10 bg-white/[0.03] text-[#AFC6BA] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: profile.accentHex }}
                        />
                        <span>{profile.tabLabel}</span>
                        <span className="font-mono text-[10px] text-[#8AA698]">
                          ({count}/{MAX_PHOTOS_PER_MEMBER})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step B: Pick Photos (up to remaining quota) */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleSelectFiles(e)}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  {pendingImages.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative h-20 w-20 overflow-hidden rounded-xl border border-[#D8B162]/40 bg-black/30"
                    >
                      <img src={src} alt={`Ảnh xem trước ${idx + 1}`} className="h-full w-full object-cover" />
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

                  {remainingPhotoSlots > 0 ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isCompressing}
                      className="flex h-20 min-w-[136px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#D8B162]/45 bg-white/[0.025] px-4 text-xs font-medium text-[#E6D4AC] transition hover:border-[#D8B162] hover:bg-[#D8B162]/10 disabled:opacity-60"
                    >
                      <ImagePlus className="h-4 w-4 text-[#D8B162]" />
                      <span>
                        {isCompressing
                          ? 'Đang nén ảnh...'
                          : `Thêm ảnh (còn ${remainingPhotoSlots})`}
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
              </div>

              {/* Step C: Write Memory Note */}
              <div>
                <textarea
                  rows={3}
                  maxLength={320}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Viết vài dòng cảm xúc, review buổi đi chơi hoặc lời nhắn gửi Nhóm Keke..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#0A1612]/60 px-4 py-3 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none transition focus:border-[#D8B162] sm:text-sm"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#7E998B]">
                  <span>Có thể đăng kèm ảnh hoặc chỉ đăng note chữ tùy ý</span>
                  <span className="font-mono">{noteText.length}/320</span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isUploading || isCompressing}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#D8B162] px-5 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] disabled:opacity-60"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{isUploading ? 'Đang lưu vào album...' : 'Đăng vào Album chung'}</span>
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filter Bar so Everyone Can Browse All or Pick Any Friend */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setFilterAuthorKey('all')}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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

      {/* Shared Gallery Grid */}
      {filteredMemories.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-6 py-12 text-center">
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
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMemories.map((post) => {
            const profile = resolveGuestProfile(post.author);
            return (
              <article
                key={post.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.025] transition hover:border-[#D8B162]/45"
              >
                {post.hasImage && post.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setLightboxId(post.id)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-black/40 text-left"
                  >
                    <img
                      src={post.imageUrl}
                      alt={`Kỷ niệm của ${post.author}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                ) : null}

                <div className="flex flex-1 flex-col justify-between p-4">
                  {post.note ? (
                    <p
                      className={`leading-relaxed whitespace-pre-wrap ${
                        post.hasImage
                          ? 'text-xs text-[#E4ECE8]'
                          : 'font-serif text-sm italic text-[#FAF4E8]'
                      }`}
                    >
                      {post.hasImage ? post.note : `“${post.note}”`}
                    </p>
                  ) : (
                    <p className="text-[11px] italic text-[#7E998B]">Khoảnh khắc Giáng sinh 2026</p>
                  )}

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: profile?.accentHex ?? '#D8B162' }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#FAF4E8]">
                          {profile?.tabLabel ?? post.author}
                        </p>
                        <p className="font-mono text-[9.5px] text-[#7E998B]">
                          {formatMemoryDate(post.createdAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleDeleteMemory(post)}
                      title="Xóa kỷ niệm này"
                      className="rounded-md p-1.5 text-[#7A9688] transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Photo Lightbox Viewer */}
      <AnimatePresence>
        {activeLightboxItem && activeLightboxItem.imageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxId(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D8B162]/30 bg-[#0D1E17] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#FAF4E8]">
                    {activeLightboxItem.author}
                  </p>
                  <p className="font-mono text-[10px] text-[#8AA698]">
                    {formatMemoryDate(activeLightboxItem.createdAt)} · Ảnh{' '}
                    {activeLightboxIndex + 1}/{photoMemories.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxId(null)}
                  aria-label="Đóng ảnh"
                  className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black/60">
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={`Kỷ niệm của ${activeLightboxItem.author}`}
                  className="max-h-[68dvh] w-auto max-w-full object-contain"
                />

                {photoMemories.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (activeLightboxIndex - 1 + photoMemories.length) % photoMemories.length;
                        setLightboxId(photoMemories[prevIdx].id);
                      }}
                      aria-label="Ảnh trước"
                      className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-[#D8B162] hover:bg-black/80"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (activeLightboxIndex + 1) % photoMemories.length;
                        setLightboxId(photoMemories[nextIdx].id);
                      }}
                      aria-label="Ảnh tiếp theo"
                      className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-[#D8B162] hover:bg-black/80"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {activeLightboxItem.note && (
                <div className="border-t border-white/10 px-5 py-3.5">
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
