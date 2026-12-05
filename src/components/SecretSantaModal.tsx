import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Eye, EyeOff, Gift, Plus, RefreshCw, RotateCcw, Sparkles, X } from 'lucide-react';
import { CrewCheckIn, GUEST_PROFILES, resolveGuestProfile } from '../data/eventData';

interface SantaParticipant {
  key: string;
  name: string;
  status: string;
}

interface SantaStatus {
  drawn: boolean;
  participants: SantaParticipant[];
  revealedKeys: string[];
  drawnAt: string | null;
}

interface SantaMatch {
  giverName: string;
  receiverName: string;
  receiverStatus?: string;
  receiverWishlist: string;
}

interface SecretSantaModalProps {
  crewList: CrewCheckIn[];
  selectedGuestName: string;
  isAdmin: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

const LOCAL_SANTA_KEY = 'xmas-express-keke-2026-v2-local-santa';

function normalizeKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
}

export function SecretSantaModal({
  crewList,
  selectedGuestName,
  isAdmin,
  onClose,
  onNotify,
}: SecretSantaModalProps) {
  const [santaStatus, setSantaStatus] = useState<SantaStatus>({
    drawn: false,
    participants: [],
    revealedKeys: [],
    drawnAt: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedMatch, setRevealedMatch] = useState<SantaMatch | null>(null);
  const [confirmingName, setConfirmingName] = useState<string | null>(null);
  const [adminToggledOnKeys, setAdminToggledOnKeys] = useState<string[]>([]);
  const [adminToggledOffKeys, setAdminToggledOffKeys] = useState<string[]>([]);
  const [adminCustomMembers, setAdminCustomMembers] = useState<string[]>([]);
  const [customMemberInput, setCustomMemberInput] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Online members who still ticked 'secret-santa' (skipped by default for regular users)
  const onlineTickedFromCrew = useMemo(() => {
    return crewList.filter(
      (c) =>
        c.status === 'online' &&
        Array.isArray(c.activityIds) &&
        c.activityIds.includes('secret-santa')
    );
  }, [crewList]);

  // Default eligible roster: ONLY in-person members ('going' / 'maybe') who opted in to 'secret-santa'.
  const defaultEligibleKeys = useMemo(() => {
    const set = new Set<string>();
    for (const c of crewList) {
      if (c.status === 'declined' || c.status === 'online') continue;
      if (Array.isArray(c.activityIds) && c.activityIds.includes('secret-santa')) {
        set.add(normalizeKey(c.name));
      }
    }
    return set;
  }, [crewList]);

  // Full selectable candidate pool for Admin (all 6 GUEST_PROFILES + any custom check-ins + custom added names)
  const adminCandidatePool = useMemo(() => {
    const map = new Map<
      string,
      { key: string; name: string; label: string; status: string; checkedIn: boolean; wishlist: string }
    >();

    for (const g of GUEST_PROFILES) {
      const key = normalizeKey(g.name);
      const checkin = crewList.find((c) => normalizeKey(c.name) === key);
      map.set(key, {
        key,
        name: checkin?.name || g.name,
        label: g.tabLabel,
        status: checkin?.status || 'going',
        checkedIn: Boolean(checkin),
        wishlist: checkin?.wishlist || '',
      });
    }

    for (const c of crewList) {
      const key = normalizeKey(c.name);
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: c.name,
          label: resolveGuestProfile(c.name)?.tabLabel ?? c.name,
          status: c.status,
          checkedIn: true,
          wishlist: c.wishlist || '',
        });
      }
    }

    for (const customName of adminCustomMembers) {
      const key = normalizeKey(customName);
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: customName,
          label: customName,
          status: 'going',
          checkedIn: false,
          wishlist: '',
        });
      }
    }

    return Array.from(map.values());
  }, [crewList, adminCustomMembers]);

  // Active draw roster (Admin can toggle anyone ON/OFF freely; regular users see default in-person eligible)
  const activeDrawRoster = useMemo(() => {
    if (!isAdmin) {
      return crewList
        .filter((c) => defaultEligibleKeys.has(normalizeKey(c.name)))
        .map((c) => ({
          key: normalizeKey(c.name),
          name: c.name,
          status: c.status,
          wishlist: c.wishlist || '',
        }));
    }

    return adminCandidatePool
      .filter((item) => {
        if (adminToggledOffKeys.includes(item.key)) return false;
        if (adminToggledOnKeys.includes(item.key)) return true;
        return defaultEligibleKeys.has(item.key);
      })
      .map((item) => ({
        key: item.key,
        name: item.name,
        status: item.status,
        wishlist: item.wishlist,
      }));
  }, [
    isAdmin,
    crewList,
    defaultEligibleKeys,
    adminCandidatePool,
    adminToggledOnKeys,
    adminToggledOffKeys,
  ]);

  const optedOutFromCrew = useMemo(() => {
    const activeKeySet = new Set(activeDrawRoster.map((m) => m.key));
    return crewList.filter((c) => !activeKeySet.has(normalizeKey(c.name)));
  }, [crewList, activeDrawRoster]);

  const toggleAdminMember = (key: string) => {
    const currentlyActive = activeDrawRoster.some((m) => m.key === key);
    if (currentlyActive) {
      setAdminToggledOnKeys((prev) => prev.filter((k) => k !== key));
      setAdminToggledOffKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    } else {
      setAdminToggledOffKeys((prev) => prev.filter((k) => k !== key));
      setAdminToggledOnKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    }
  };

  const handleAddCustomAdminMember = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customMemberInput.trim();
    if (!clean) return;
    const key = normalizeKey(clean);
    setAdminCustomMembers((prev) =>
      prev.some((n) => normalizeKey(n) === key) ? prev : [...prev, clean]
    );
    setAdminToggledOffKeys((prev) => prev.filter((k) => k !== key));
    setAdminToggledOnKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setCustomMemberInput('');
  };

  const fetchStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/secret-santa', { cache: 'no-store' });
      if (!res.ok) throw new Error('Unavailable');
      const data = (await res.json()) as {
        storage: 'cloud' | 'none' | 'error';
      } & SantaStatus;
      if (data.storage === 'cloud') {
        setSantaStatus({
          drawn: Boolean(data.drawn),
          participants: Array.isArray(data.participants) ? data.participants : [],
          revealedKeys: Array.isArray(data.revealedKeys) ? data.revealedKeys : [],
          drawnAt: data.drawnAt ?? null,
        });
      } else {
        const localRaw = window.localStorage.getItem(LOCAL_SANTA_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw) as SantaStatus;
          setSantaStatus(parsed);
        }
      }
    } catch {
      try {
        const localRaw = window.localStorage.getItem(LOCAL_SANTA_KEY);
        if (localRaw) setSantaStatus(JSON.parse(localRaw) as SantaStatus);
      } catch {
        // ignore
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  const canDrawNow =
    activeDrawRoster.length >= 2 && (crewList.length >= 6 || isAdmin);

  const handleDraw = async () => {
    if (!canDrawNow || isDrawing) return;
    setIsDrawing(true);
    try {
      const payload = isAdmin
        ? {
            action: 'draw',
            customParticipants: activeDrawRoster.map((m) => ({
              name: m.name,
              status: m.status,
            })),
          }
        : {
            action: 'draw',
            includeOnline: false,
          };

      const res = await fetch('/api/secret-santa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        storage?: 'cloud' | 'none';
        error?: string;
      } & Partial<SantaStatus>;

      if (!res.ok) {
        onNotify(data.error || 'Chưa thể bốc thăm Secret Santa lúc này');
        return;
      }

      if (data.storage === 'cloud') {
        setSantaStatus({
          drawn: Boolean(data.drawn),
          participants: data.participants ?? [],
          revealedKeys: data.revealedKeys ?? [],
          drawnAt: data.drawnAt ?? null,
        });
        onNotify(
          `Đã bốc thăm Secret Santa cho ${data.participants?.length ?? activeDrawRoster.length} thành viên!`
        );
      } else {
        // Local fallback single-cycle derangement
        const shuffled = [...activeDrawRoster].sort(() => Math.random() - 0.5);
        const pairings: Record<string, { receiverName: string; receiverWishlist: string }> = {};
        shuffled.forEach((giver, i) => {
          const receiver = shuffled[(i + 1) % shuffled.length];
          pairings[normalizeKey(giver.name)] = {
            receiverName: receiver.name,
            receiverWishlist: receiver.wishlist || '',
          };
        });
        const localState = {
          drawn: true,
          participants: shuffled.map((p) => ({
            key: normalizeKey(p.name),
            name: p.name,
            status: p.status,
          })),
          revealedKeys: [] as string[],
          drawnAt: new Date().toISOString(),
          pairings,
        };
        window.localStorage.setItem(LOCAL_SANTA_KEY, JSON.stringify(localState));
        setSantaStatus(localState);
        onNotify(`Đã bốc thăm Secret Santa cho ${shuffled.length} thành viên!`);
      }
    } catch {
      onNotify('Không thể kết nối máy chủ bốc thăm, bạn thử lại nhé');
    } finally {
      setIsDrawing(false);
    }
  };

  const handleRevealForMember = async (memberName: string) => {
    setIsRevealing(true);
    setConfirmingName(null);
    try {
      const res = await fetch('/api/secret-santa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reveal', memberName }),
      });
      const data = (await res.json()) as {
        storage?: 'cloud' | 'none';
        error?: string;
        match?: SantaMatch;
      } & Partial<SantaStatus>;

      if (!res.ok) {
        onNotify(data.error || 'Không thể mở thiệp bí mật lúc này');
        return;
      }

      if (data.storage === 'cloud' && data.match) {
        setRevealedMatch(data.match);
        setSantaStatus((prev) => ({
          ...prev,
          revealedKeys: data.revealedKeys ?? prev.revealedKeys,
        }));
      } else {
        const localRaw = window.localStorage.getItem(LOCAL_SANTA_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw) as SantaStatus & {
            pairings?: Record<string, { receiverName: string; receiverWishlist: string }>;
          };
          const key = normalizeKey(memberName);
          const pair = parsed.pairings?.[key];
          if (pair) {
            if (!parsed.revealedKeys.includes(key)) {
              parsed.revealedKeys.push(key);
              window.localStorage.setItem(LOCAL_SANTA_KEY, JSON.stringify(parsed));
            }
            setSantaStatus(parsed);
            setRevealedMatch({
              giverName: memberName,
              receiverName: pair.receiverName,
              receiverWishlist: pair.receiverWishlist,
            });
          }
        }
      }
    } catch {
      onNotify('Mạng hơi chập chờn — thử mở lại thiệp nhé');
    } finally {
      setIsRevealing(false);
    }
  };

  const handleResetDraw = async () => {
    if (!window.confirm('Xóa kết quả bốc thăm Secret Santa hiện tại để bốc lại?')) return;
    setRevealedMatch(null);
    setConfirmingName(null);
    try {
      window.localStorage.removeItem(LOCAL_SANTA_KEY);
      await fetch('/api/secret-santa', { method: 'DELETE' });
      setSantaStatus({
        drawn: false,
        participants: [],
        revealedKeys: [],
        drawnAt: null,
      });
      onNotify('Đã đặt lại lượt bốc thăm Secret Santa');
    } catch {
      onNotify('Chưa thể đặt lại lúc này');
    }
  };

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
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D8B162]/40 bg-[#0D1E17] text-[#FAF4E8] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#0D1E17]/95 px-5 py-4 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-1.5 text-[#D8B162]">
              <Gift className="h-4 w-4" />
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
                NHÓM KEKE · SECRET SANTA 2026
              </span>
            </div>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8]">
              Bốc Thăm Ông Già Noel Bí Mật
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp Secret Santa"
            className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-white/25 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-[#9BB4A7]">
              <RefreshCw className="h-4 w-4 animate-spin text-[#D8B162]" />
              <span>Đang tải trạng thái Secret Santa...</span>
            </div>
          ) : !santaStatus.drawn ? (
            /* PHASE 1: NOT YET DRAWN */
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                    THÀNH VIÊN THAM GIA ĐỔI QUÀ ({activeDrawRoster.length})
                  </span>
                  <span className="font-mono text-[10px] text-[#8AA698]">
                    Đã check-in {crewList.length}/6
                  </span>
                </div>

                {activeDrawRoster.length === 0 ? (
                  <p className="mt-2.5 text-xs text-[#8AA698]">
                    Chưa có ai trong danh sách đổi quà Secret Santa.
                  </p>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {activeDrawRoster.map((m) => {
                      const profile = resolveGuestProfile(m.name);
                      return (
                        <span
                          key={m.key}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B162]/35 bg-[#153124] px-2.5 py-1 text-xs font-semibold text-[#FAF4E8]"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: profile?.accentHex ?? '#D8B162' }}
                          />
                          <span>{profile?.tabLabel ?? m.name}</span>
                          {m.status === 'online' && (
                            <span className="font-mono text-[9px] text-sky-300">(Online)</span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}

                {!isAdmin && optedOutFromCrew.length > 0 && (
                  <p className="mt-3 border-t border-white/[0.07] pt-2.5 text-[11px] text-[#8AA698]">
                    Không nằm trong vòng bốc thăm:{' '}
                    {optedOutFromCrew
                      .map((m) => {
                        const label = resolveGuestProfile(m.name)?.tabLabel ?? m.name;
                        return m.status === 'online' ? `${label} (Online)` : label;
                      })
                      .join(', ')}
                  </p>
                )}
              </div>

              {/* Admin-only flexible participant picker: toggle any of the 6 members OR add custom names */}
              {isAdmin ? (
                <div className="space-y-3 rounded-xl border border-[#D8B162]/30 bg-[#D8B162]/[0.05] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#F5D692] uppercase">
                      TÙY CHỈNH DANH SÁCH (ADMIN)
                    </span>
                    <span className="text-[10.5px] text-[#B8CBBF]">Bấm để thêm / bỏ</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {adminCandidatePool.map((cand) => {
                      const active = activeDrawRoster.some((m) => m.key === cand.key);
                      const profile = resolveGuestProfile(cand.name);
                      return (
                        <button
                          key={cand.key}
                          type="button"
                          onClick={() => toggleAdminMember(cand.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition active:scale-95 ${
                            active
                              ? 'border-[#D8B162]/70 bg-[#1B3C2D] text-[#FAF4E8]'
                              : 'border-white/12 bg-white/[0.03] text-[#8AA698] hover:border-white/25 hover:text-[#D6E5DD]'
                          }`}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: active
                                ? (profile?.accentHex ?? '#D8B162')
                                : 'rgba(138, 166, 152, 0.45)',
                            }}
                          />
                          <span>{cand.label}</span>
                          {cand.status === 'online' && cand.checkedIn && (
                            <span className="font-mono text-[9px] text-sky-300">(Online)</span>
                          )}
                          {!cand.checkedIn && (
                            <span className="font-mono text-[9px] text-[#9EB6A9]/75">
                              (Chưa chốt)
                            </span>
                          )}
                          {active && <Check className="h-3 w-3 text-[#F5D692]" />}
                        </button>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleAddCustomAdminMember}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={customMemberInput}
                      onChange={(e) => setCustomMemberInput(e.target.value)}
                      placeholder="Thêm tên thành viên khác..."
                      maxLength={50}
                      className="min-w-0 flex-1 rounded-lg border border-white/12 bg-[#0A1812] px-3 py-1.5 text-xs text-[#FAF4E8] placeholder-[#6E8B7C] outline-none focus:border-[#D8B162]/60"
                    />
                    <button
                      type="submit"
                      disabled={!customMemberInput.trim()}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D8B162]/50 bg-[#D8B162]/18 px-3 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/28 disabled:opacity-45"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Thêm</span>
                    </button>
                  </form>
                </div>
              ) : (
                onlineTickedFromCrew.length > 0 && (
                  <p className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2 text-[11px] leading-relaxed text-[#9BB4A7]">
                    Thành viên Online (
                    {onlineTickedFromCrew
                      .map((m) => resolveGuestProfile(m.name)?.tabLabel ?? m.name)
                      .join(', ')}
                    ) tạm bỏ qua mặc định vì ở xa — Admin có thể tự chốt gộp nếu nhóm gửi quà xa.
                  </p>
                )
              )}

              <p className="text-xs leading-relaxed text-[#A7C0B3]">
                Hệ thống tự động ghép vòng tròn ngẫu nhiên giữa các thành viên{' '}
                <strong className="text-[#FAF4E8]">đi trực tiếp</strong> có chọn hoạt động{' '}
                <strong className="text-[#FAF4E8]">Đổi quà Secret Santa</strong>.
              </p>

              {canDrawNow ? (
                <button
                  type="button"
                  onClick={() => void handleDraw()}
                  disabled={isDrawing}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D8B162] px-5 py-2.5 text-xs font-bold text-[#0A1612] shadow-lg transition hover:bg-[#E7C378] active:scale-[0.99] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {isDrawing
                      ? 'Đang xáo trộn vòng Secret Santa...'
                      : `Bốc Thăm Bí Mật (${activeDrawRoster.length} Thành Viên)`}
                  </span>
                </button>
              ) : activeDrawRoster.length < 2 ? (
                <div className="rounded-xl border border-dashed border-[#D8B162]/35 bg-[#D8B162]/[0.05] px-4 py-3 text-center text-xs text-[#E6D4AC]">
                  {isAdmin
                    ? 'Hãy bấm chọn ít nhất 2 thành viên phía trên để bắt đầu bốc thăm Secret Santa.'
                    : 'Cần ít nhất 2 thành viên đi trực tiếp chọn hoạt động Đổi quà Secret Santa để bắt đầu bốc thăm.'}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#D8B162]/35 bg-[#D8B162]/[0.05] px-4 py-3 text-center text-xs text-[#E6D4AC]">
                  Đang chờ đủ <strong>6/6 thành viên</strong> chốt vé để chốt chính xác danh sách
                  người tham gia Secret Santa trước khi bốc thăm.
                </div>
              )}
            </div>
          ) : revealedMatch ? (
            /* PHASE 2B: PERSONAL SECRET REVEAL CARD */
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#DFC9A1] bg-gradient-to-b from-[#FFFDF7] to-[#F5E8CE] p-5 text-center text-[#1B2620] shadow-xl">
                <p className="font-mono text-[9.5px] font-bold tracking-[0.2em] text-[#8C6420] uppercase">
                  THIỆP BÍ MẬT DÀNH RIÊNG CHO {revealedMatch.giverName.toUpperCase()}
                </p>
                <p className="mt-3 text-xs text-[#59685F]">
                  Bạn là Ông Già Noel bí mật sẽ tặng quà cho:
                </p>
                <h4 className="mt-1.5 font-serif text-2xl font-bold text-[#A62626]">
                  {revealedMatch.receiverName}
                </h4>

                <div className="mt-4 rounded-xl border border-[#DFC9A1] bg-[#FAF2E1] p-3.5 text-left">
                  <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#8C6420] uppercase">
                    WISHLIST GỢI Ý CỦA NGƯỜI ẤY
                  </p>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-[#222019]">
                    {revealedMatch.receiverWishlist.trim() ||
                      'Bạn ấy chưa ghi Wishlist trên vé — xem thêm ở Góc Wishlist hoặc tạo một bất ngờ thật đáng yêu nhé!'}
                  </p>
                </div>

                <p className="mt-3 text-[11px] italic text-[#6F6554]">
                  Giữ bí mật đến đêm trao quà Giáng sinh nhé!
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRevealedMatch(null)}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/12"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Ẩn thiệp lại (Xong rồi)</span>
              </button>
            </motion.div>
          ) : (
            /* PHASE 2A: PICK YOUR OWN NAME TO REVEAL PRIVATELY */
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.07] px-4 py-3 text-xs leading-relaxed text-[#D8EAE1]">
                Đã bốc thăm thành công cho{' '}
                <strong className="text-[#F5D692]">{santaStatus.participants.length} thành viên</strong>
                ! Chọn <strong>đúng tên của bạn</strong> bên dưới để xem mình tặng quà cho ai (nhớ
                đừng mở nhầm tên người khác nha).
              </div>

              {confirmingName ? (
                <div className="rounded-2xl border border-[#D8B162]/45 bg-[#142B20] p-4 text-center">
                  <p className="text-xs text-[#C7DBD0]">Xác nhận mở thiệp bí mật của:</p>
                  <p className="mt-1 font-serif text-lg font-bold text-[#F5D692]">
                    {confirmingName}
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingName(null)}
                      className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[#C8DBD1] hover:bg-white/10"
                    >
                      Quay lại
                    </button>
                    <button
                      type="button"
                      disabled={isRevealing}
                      onClick={() => void handleRevealForMember(confirmingName)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] hover:bg-[#E7C378] disabled:opacity-60"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{isRevealing ? 'Đang mở...' : 'Đúng là tôi — Mở thiệp'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {santaStatus.participants.map((p) => {
                    const profile = resolveGuestProfile(p.name);
                    const hasOpened = santaStatus.revealedKeys.includes(p.key);
                    const isSelectedUser =
                      selectedGuestName.trim().toLowerCase() === p.name.toLowerCase();
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => setConfirmingName(p.name)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition ${
                          isSelectedUser
                            ? 'border-[#D8B162]/70 bg-[#173427] text-[#FAF4E8]'
                            : 'border-white/10 bg-white/[0.03] text-[#DCE8E2] hover:border-[#D8B162]/45 hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: profile?.accentHex ?? '#D8B162' }}
                          />
                          <span className="truncate text-xs font-bold">
                            {profile?.tabLabel ?? p.name}
                          </span>
                        </div>
                        {hasOpened ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300">
                            <Check className="h-2.5 w-2.5" />
                            <span>Đã xem</span>
                          </span>
                        ) : (
                          <span className="shrink-0 font-mono text-[10px] text-[#D8B162]">
                            Mở thiệp →
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {isAdmin && (
                <div className="border-t border-white/10 pt-3 text-right">
                  <button
                    type="button"
                    onClick={() => void handleResetDraw()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/20"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Bốc thăm lại (Admin)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
