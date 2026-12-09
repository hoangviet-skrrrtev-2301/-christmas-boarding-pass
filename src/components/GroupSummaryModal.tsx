import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  ChevronDown,
  ExternalLink,
  Lock,
  Scale,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  LOCATION_CATEGORY_META,
  LOCATION_CATEGORY_ORDER,
  VenueSuggestion,
  resolveGuestProfile,
} from '../data/eventData';
import { GroupVoteSummary, UltimateVoteSummary } from '../utils/voteSummary';

interface GroupSummaryModalProps {
  summary: GroupVoteSummary;
  ultimateSummary: UltimateVoteSummary;
  suggestions: VenueSuggestion[];
  isAdmin?: boolean;
  isTogglingReveal?: boolean;
  onAdminSetUltimateReveal?: (reveal: boolean) => void;
  onDeleteSuggestion?: (suggestion: VenueSuggestion) => void;
  initialTab?: 'standard' | 'ultimate';
  onClose: () => void;
}

const DEFAULT_CAT_VISIBLE = 3;
const DEFAULT_ACT_VISIBLE = 5;

function formatNum(val: number): string {
  return val.toFixed(2);
}

function MemberSuggestionsBlock({
  suggestions,
  onDeleteSuggestion,
}: {
  suggestions: VenueSuggestion[];
  onDeleteSuggestion?: (suggestion: VenueSuggestion) => void;
}) {
  if (suggestions.length === 0) return null;

  return (
    <div className="border-t border-white/10 pt-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
          GỢI Ý THÊM TỪ THÀNH VIÊN ({suggestions.length})
        </p>
        <span className="text-[11px] text-[#7E998B]">Ăn · Cà phê · Vui chơi · Hoạt động</span>
      </div>

      <div className="space-y-3">
        {LOCATION_CATEGORY_ORDER.map((category) => {
          const items = suggestions.filter((s) => s.category === category);
          if (items.length === 0) return null;
          const meta = LOCATION_CATEGORY_META[category];

          return (
            <div
              key={category}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5"
            >
              <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.14em] text-[#C6D9CE] uppercase">
                {meta.label}
              </p>
              <div className="space-y-2">
                {items.map((item) => {
                  const profile = resolveGuestProfile(item.suggestedBy);
                  const mapsHref =
                    item.mapUrl ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      item.address ? `${item.name}, ${item.address}` : item.name
                    )}`;

                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#0A1612]/45 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#FAF4E8] sm:text-sm">{item.name}</p>
                        {item.address && (
                          <p className="mt-0.5 text-[11px] text-[#9BB4A7]">{item.address}</p>
                        )}
                        <p className="mt-1 text-[10px] text-[#7E998B]">
                          Gợi ý bởi:{' '}
                          <span className="font-semibold text-[#CFE0D7]">
                            {profile?.tabLabel ?? item.suggestedBy}
                          </span>
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {item.tiktokUrl && (
                          <a
                            href={item.tiktokUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-pink-400/25 bg-pink-500/10 px-2 py-1 text-[10.5px] font-semibold text-pink-200 transition hover:bg-pink-500/20"
                          >
                            <span>TikTok</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-[#D8B162]/30 bg-[#D8B162]/10 px-2 py-1 text-[10.5px] font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/20"
                        >
                          <span>Maps</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                        {onDeleteSuggestion && (
                          <button
                            type="button"
                            onClick={() => onDeleteSuggestion(item)}
                            title="Xóa gợi ý này"
                            className="rounded-md p-1 text-[#7A9688] transition hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {(() => {
          const actItems = suggestions.filter((s) => s.category === 'activity');
          if (actItems.length === 0) return null;
          return (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
              <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.14em] text-[#8BD3B2] uppercase">
                Hoạt động
              </p>
              <div className="space-y-2">
                {actItems.map((item) => {
                  const profile = resolveGuestProfile(item.suggestedBy);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#0A1612]/45 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#FAF4E8] sm:text-sm">{item.name}</p>
                        <p className="mt-0.5 text-[10px] text-[#7E998B]">
                          Gợi ý bởi:{' '}
                          <span className="font-semibold text-[#CFE0D7]">
                            {profile?.tabLabel ?? item.suggestedBy}
                          </span>
                        </p>
                      </div>
                      {onDeleteSuggestion && (
                        <button
                          type="button"
                          onClick={() => onDeleteSuggestion(item)}
                          title="Xóa gợi ý này"
                          className="shrink-0 rounded-md p-1 text-[#7A9688] transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

export function GroupSummaryModal({
  summary,
  ultimateSummary,
  suggestions,
  isAdmin = false,
  isTogglingReveal = false,
  onAdminSetUltimateReveal,
  onDeleteSuggestion,
  initialTab = 'standard',
  onClose,
}: GroupSummaryModalProps) {
  const [activeTab, setActiveTab] = useState<'standard' | 'ultimate'>(initialTab);
  const [expandedStdCats, setExpandedStdCats] = useState<Record<string, boolean>>({});
  const [expandedStdActs, setExpandedStdActs] = useState(false);
  const [expandedUltCats, setExpandedUltCats] = useState<Record<string, boolean>>({});
  const [expandedUltActs, setExpandedUltActs] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const maxActVotes = summary.allActivities[0]?.rawVotes || 1;
  const visibleStdActs = expandedStdActs
    ? summary.allActivities
    : summary.allActivities.slice(0, DEFAULT_ACT_VISIBLE);

  const uWeighted = ultimateSummary.weightedSummary;
  const maxUltimateActScore = uWeighted.allActivities[0]?.score || 1;
  const visibleUltActs = expandedUltActs
    ? uWeighted.allActivities
    : uWeighted.allActivities.slice(0, DEFAULT_ACT_VISIBLE);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 px-4 py-5 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D8B162]/35 bg-[#0D1E17] text-[#FAF4E8] shadow-[0_28px_80px_rgba(0,0,0,0.8)]"
      >
        {/* Sticky Modal Header + Mode Switcher */}
        <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0D1E17]/95 px-5 py-4 backdrop-blur-md sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#D8B162]" />
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#D8B162] uppercase">
                  NHÓM KEKE · BẢNG TỔNG KẾT
                </span>
              </div>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8] sm:text-2xl">
                Kết Quả Bình Chọn Giáng Sinh 2026
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng tổng kết"
              className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 2-Tab Switcher: Standard Votes vs Ultimate Vote */}
          <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('standard')}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                activeTab === 'standard'
                  ? 'bg-[#183528] text-[#FAF4E8] shadow-sm ring-1 ring-[#D8B162]/45'
                  : 'text-[#8AA698] hover:text-[#DCE8E2]'
              }`}
            >
              Phiếu thường
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ultimate')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                activeTab === 'ultimate'
                  ? 'bg-gradient-to-r from-[#2A2616] to-[#1D3527] text-[#F5D692] shadow-sm ring-1 ring-[#D8B162]/60'
                  : 'text-[#8AA698] hover:text-[#F5D692]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Ultimate Vote</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] ${
                  ultimateSummary.isRevealed
                    ? 'bg-[#D8B162]/20 text-[#F5D692]'
                    : 'bg-white/10 text-[#9BB4A7]'
                }`}
              >
                {ultimateSummary.isRevealed
                  ? 'Đã mở'
                  : `${ultimateSummary.totalSubmitted}/${ultimateSummary.requiredForReveal}`}
              </span>
            </button>
          </div>
        </div>

        {/* TAB 1: STANDARD VOTE SUMMARY — TOP 4 OVERALL LOCATIONS & TOP 5 ACTIVITIES */}
        {activeTab === 'standard' && (
          <div className="space-y-6 p-5 sm:p-6">
            {/* Quick Stat Overview */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8AA698] uppercase">
                  ĐÃ CHECK-IN
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-[#FAF4E8]">
                  {summary.totalCheckedIn}
                  <span className="text-xs font-normal text-[#7E998B]">/6</span>
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#9BB4A7]">
                  {summary.goingCount} trực tiếp
                  {summary.onlineCount > 0 ? ` · ${summary.onlineCount} online` : ''}
                </p>
              </div>

              <div className="rounded-xl border border-[#D8B162]/30 bg-[#D8B162]/[0.07] px-3.5 py-3">
                <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#D8B162] uppercase">
                  NGÀY DẪN ĐẦU
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-[#FAF4E8]">
                  {summary.topTime ? summary.topTime.item.shortDate : '—'}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#E6D4AC]">
                  {summary.topTime
                    ? `${summary.topTime.item.dayOfWeek} · ${summary.topTime.rawVotes} phiếu`
                    : 'Chưa có phiếu'}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8AA698] uppercase">
                  TRẠNG THÁI
                </p>
                <p className="mt-1 text-sm font-bold text-emerald-300">
                  {summary.totalCheckedIn >= 6 ? 'Full Crew 6/6' : 'Đang tổng hợp'}
                </p>
                <p className="mt-1 text-[10.5px] text-[#9BB4A7]">
                  {summary.activeVoters} người tham gia vote
                </p>
              </div>
            </div>

            {/* Date Breakdown Strip */}
            <div>
              <p className="mb-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#9BB4A7] uppercase">
                BÌNH CHỌN NGÀY HẸN
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {summary.rankedTimes.map((entry, idx) => {
                  const isLead = idx === 0 && entry.rawVotes > 0;
                  const spanLastMobile =
                    summary.rankedTimes.length % 2 === 1 &&
                    idx === summary.rankedTimes.length - 1;
                  return (
                    <div
                      key={entry.item.id}
                      className={`rounded-xl border px-3 py-2.5 ${
                        spanLastMobile ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        isLead
                          ? 'border-[#D8B162]/55 bg-[#183528]'
                          : 'border-white/[0.08] bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#FAF4E8]">
                          {entry.item.shortDate}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            isLead ? 'text-[#F5D692]' : 'text-[#8AA698]'
                          }`}
                        >
                          {entry.rawVotes} phiếu
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-[#8AA698]">{entry.item.dayOfWeek}</p>
                      {entry.voters.length > 0 && (
                        <p className="mt-1 truncate text-[10px] text-[#C4D7CD]">
                          {entry.voters.join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ALL VOTED LOCATIONS BY CATEGORY (Quán ăn / Quán cà phê / Vui chơi) — Top 3 + Xem thêm */}
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
                  ĐỊA ĐIỂM ĐƯỢC BÌNH CHỌN THEO NHÓM
                </p>
                <span className="text-[11px] text-[#7E998B]">
                  Trên {summary.activeVoters} người vote
                </span>
              </div>

              <div className="space-y-4">
                {summary.categoryGroups.map((group) => {
                  const isExpanded = Boolean(expandedStdCats[group.category]);
                  const visibleItems = isExpanded
                    ? group.ranked
                    : group.ranked.slice(0, DEFAULT_CAT_VISIBLE);
                  const hiddenCount = Math.max(0, group.ranked.length - DEFAULT_CAT_VISIBLE);
                  const maxCatVotes = group.ranked[0]?.rawVotes || 1;

                  return (
                    <div
                      key={group.category}
                      className="rounded-xl border border-white/[0.09] bg-white/[0.02] p-3.5"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                          {group.label}
                        </span>
                        <span className="text-[10.5px] text-[#8AA698]">
                          {group.ranked.length > 0
                            ? `${group.ranked.length} địa điểm được chọn`
                            : 'Chưa có lựa chọn'}
                        </span>
                      </div>

                      {group.ranked.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-white/10 py-3 text-center text-[11px] text-[#7E998B]">
                          Chưa có thành viên chọn nhóm {group.label.toLowerCase()}.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {visibleItems.map((entry, idx) => {
                            const barWidth = Math.max(
                              12,
                              Math.round((entry.rawVotes / maxCatVotes) * 100)
                            );
                            const isLead = idx === 0;
                            return (
                              <div
                                key={entry.item.id}
                                className={`rounded-lg border px-3 py-2.5 ${
                                  isLead
                                    ? 'border-[#D8B162]/40 bg-[#152E22]'
                                    : 'border-white/[0.07] bg-[#0A1612]/45'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2.5">
                                  <div className="flex min-w-0 items-center gap-2">
                                    <span
                                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                        isLead
                                          ? 'bg-[#D8B162] text-[#0A1612]'
                                          : 'bg-white/10 text-[#E2ECE7]'
                                      }`}
                                    >
                                      #{idx + 1}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate text-xs font-bold text-[#FAF4E8] sm:text-[13.5px]">
                                        {entry.item.name}
                                      </p>
                                      {entry.item.address && (
                                        <p className="truncate text-[10px] text-[#8AA698]">
                                          {entry.item.address}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="shrink-0 text-right font-mono">
                                    <span className="text-xs font-bold text-[#F5D692] sm:text-sm">
                                      {entry.rawVotes}
                                    </span>
                                    <span className="text-[10px] text-[#8AA698]"> phiếu</span>
                                  </div>
                                </div>

                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      isLead
                                        ? 'bg-gradient-to-r from-[#D8B162] to-[#F5D692]'
                                        : 'bg-gradient-to-r from-[#2D7A58] to-[#52B788]'
                                    }`}
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>

                                <div className="mt-1.5 flex flex-wrap gap-1">
                                  {entry.voters.map((voter) => (
                                    <span
                                      key={voter}
                                      className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-[#CFE0D7]"
                                    >
                                      {voter}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })}

                          {hiddenCount > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedStdCats((prev) => ({
                                  ...prev,
                                  [group.category]: !prev[group.category],
                                }))
                              }
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] py-1.5 text-[11px] font-semibold text-[#D8B162] transition hover:border-[#D8B162]/40 hover:bg-white/[0.06]"
                            >
                              <span>
                                {isExpanded ? 'Thu gọn' : `Xem thêm (+${hiddenCount} địa điểm)`}
                              </span>
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ALL VOTED ACTIVITIES — Top 5 + Xem thêm */}
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#8BD3B2] uppercase">
                  HOẠT ĐỘNG ĐƯỢC BÌNH CHỌN ({summary.allActivities.length})
                </p>
                <span className="text-[11px] text-[#7E998B]">Xếp theo số phiếu</span>
              </div>

              {summary.allActivities.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/10 py-5 text-center text-xs text-[#7E998B]">
                  Chưa có hoạt động nào được bình chọn.
                </p>
              ) : (
                <div className="space-y-2">
                  {visibleStdActs.map((entry, idx) => {
                    const barWidth = Math.max(12, Math.round((entry.rawVotes / maxActVotes) * 100));
                    return (
                      <div
                        key={entry.item.id}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                idx === 0
                                  ? 'bg-[#52B788] text-[#08150F]'
                                  : 'bg-white/10 text-[#DCE7E1]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span className="truncate text-xs font-bold text-[#FAF4E8] sm:text-sm">
                              {entry.item.name}
                            </span>
                          </div>

                          <span className="shrink-0 font-mono text-xs font-bold text-[#9CE0BE]">
                            {entry.rawVotes} phiếu
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#2D7A58] to-[#8BD3B2] transition-all duration-500"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>

                        <p className="mt-1.5 text-[10.5px] text-[#9BB4A7]">
                          Chọn bởi: {entry.voters.join(', ')}
                        </p>
                      </div>
                    );
                  })}

                  {summary.allActivities.length > DEFAULT_ACT_VISIBLE && (
                    <button
                      type="button"
                      onClick={() => setExpandedStdActs((v) => !v)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs font-semibold text-[#8BD3B2] transition hover:border-[#8BD3B2]/45 hover:bg-white/[0.06]"
                    >
                      <span>
                        {expandedStdActs
                          ? 'Thu gọn hoạt động'
                          : `Xem thêm (+${summary.allActivities.length - DEFAULT_ACT_VISIBLE} hoạt động)`}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          expandedStdActs ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Dedicated Separate Section: Member Venue Suggestions */}
            <MemberSuggestionsBlock
              suggestions={suggestions}
              onDeleteSuggestion={onDeleteSuggestion}
            />
          </div>
        )}

        {/* TAB 2: ULTIMATE VOTE — GROUPED COMPARISON (QUÁN ĂN / QUÁN CÀ PHÊ / VUI CHƠI) */}
        {activeTab === 'ultimate' && (
          <div className="space-y-6 p-5 sm:p-6">
            {!ultimateSummary.isRevealed ? (
              <div className="rounded-2xl border border-[#D8B162]/35 bg-gradient-to-b from-[#152A20] to-[#0E1E17] px-5 py-8 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B162]/40 bg-[#D8B162]/12 text-[#F5D692]">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="mt-3.5 font-serif text-lg font-bold text-[#FAF4E8]">
                  Chờ Đủ 6/6 Thành Viên Chốt Kèo
                </h4>
                <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-[#A7C0B3]">
                  Kết quả Ultimate Vote sẽ tự động mở khóa ngay khi toàn bộ{' '}
                  <strong className="text-[#F5D692]">6 thành viên Nhóm Keke</strong> hoàn tất đóng
                  dấu vé.
                </p>

                <div className="mx-auto mt-5 max-w-xs">
                  <div className="flex justify-between font-mono text-[10.5px] text-[#9BB4A7]">
                    <span>TIẾN ĐỘ MỞ KHÓA</span>
                    <span className="font-bold text-[#F5D692]">
                      {ultimateSummary.totalSubmitted} / {ultimateSummary.requiredForReveal}
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-6 gap-1.5">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-2 rounded-full ${
                          idx < ultimateSummary.totalSubmitted ? 'bg-[#D8B162]' : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {isAdmin && onAdminSetUltimateReveal && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      disabled={isTogglingReveal || ultimateSummary.totalSubmitted === 0}
                      onClick={() => onAdminSetUltimateReveal(true)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#D8B162] px-5 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-[0.99] disabled:opacity-50"
                    >
                      <Unlock className="h-3.5 w-3.5" />
                      <span>
                        {isTogglingReveal
                          ? 'Đang mở khóa...'
                          : ultimateSummary.totalSubmitted === 0
                            ? 'Chưa có ai chốt phiếu'
                            : `Mở khóa Ultimate Vote ngay (Admin · ${ultimateSummary.totalSubmitted}/6)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {isAdmin &&
                  ultimateSummary.totalSubmitted < ultimateSummary.requiredForReveal &&
                  onAdminSetUltimateReveal && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8B162]/35 bg-[#D8B162]/[0.07] px-3.5 py-2.5 text-xs">
                      <span className="text-[#E6D4AC]">
                        Đang mở sớm bởi Admin ({ultimateSummary.totalSubmitted}/
                        {ultimateSummary.requiredForReveal} phiếu)
                      </span>
                      <button
                        type="button"
                        disabled={isTogglingReveal}
                        onClick={() => onAdminSetUltimateReveal(false)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-[#FAF4E8] transition hover:border-white/30 disabled:opacity-50"
                      >
                        <Lock className="h-3 w-3" />
                        <span>Khóa lại</span>
                      </button>
                    </div>
                  )}

                {/* Per-Category Tie-Breaker Alert */}
                {ultimateSummary.tiedCategoryGroups.length > 0 && (
                  <div className="rounded-2xl border border-amber-400/50 bg-amber-500/10 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                          HÒA ĐIỂM TRONG NHÓM — CẦN VOTE PHỤ
                        </p>
                        {ultimateSummary.tiedCategoryGroups.map((group) => (
                          <div key={group.category} className="text-xs leading-relaxed text-[#E7DFC9]">
                            <strong className="text-[#FAF4E8]">{group.label}:</strong>{' '}
                            {group.tiedWinners.map((w) => w.item.name).join(' vs ')}{' '}
                            <span className="font-mono text-amber-200">
                              ({formatNum(group.tiedWinners[0].score)} đ)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Per-Category Weighted Results: Quán ăn → Quán cà phê → Vui chơi (Top 3 + Xem thêm) */}
                <div className="space-y-4">
                  {uWeighted.categoryGroups.map((group) => {
                    const maxVal = group.ranked[0]?.score || 1;
                    const isExpanded = Boolean(expandedUltCats[group.category]);
                    const visibleItems = isExpanded
                      ? group.ranked
                      : group.ranked.slice(0, DEFAULT_CAT_VISIBLE);
                    const hiddenCount = Math.max(0, group.ranked.length - DEFAULT_CAT_VISIBLE);
                    const stdGroup = summary.categoryGroups.find(
                      (g) => g.category === group.category
                    );

                    return (
                      <div
                        key={group.category}
                        className="rounded-xl border border-white/[0.09] bg-white/[0.02] p-3.5"
                      >
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                            {group.label}
                          </span>
                          <span className="text-[10.5px] text-[#8AA698]">
                            {group.ranked.length > 0
                              ? `${group.ranked.length} lựa chọn`
                              : 'Chưa có lựa chọn'}
                          </span>
                        </div>

                        {group.ranked.length === 0 ? (
                          <p className="rounded-lg border border-dashed border-white/10 py-3 text-center text-[11px] text-[#7E998B]">
                            Chưa có thành viên chọn nhóm {group.label.toLowerCase()}.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {visibleItems.map((entry, idx) => {
                              const barWidth = Math.max(
                                12,
                                Math.round((entry.score / maxVal) * 100)
                              );
                              const isLead = idx === 0;
                              const stdRankIdx = stdGroup
                                ? stdGroup.ranked.findIndex((r) => r.item.id === entry.item.id)
                                : -1;
                              const climbedRanks = stdRankIdx > idx ? stdRankIdx - idx : 0;

                              return (
                                <div
                                  key={entry.item.id}
                                  className={`rounded-lg border px-3 py-2.5 ${
                                    isLead
                                      ? 'border-[#D8B162]/45 bg-[#152E22]'
                                      : 'border-white/[0.07] bg-[#0A1612]/45'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                      <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                          isLead
                                            ? 'bg-[#D8B162] text-[#0A1612]'
                                            : 'bg-white/10 text-[#DCE7E1]'
                                        }`}
                                      >
                                        #{idx + 1}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <p className="truncate text-xs font-bold text-[#FAF4E8] sm:text-[13.5px]">
                                            {entry.item.name}
                                          </p>
                                          {climbedRanks > 0 && (
                                            <span className="shrink-0 rounded-full border border-amber-300/40 bg-amber-400/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                                              {isLead
                                                ? `↑ Lật kèo từ #${stdRankIdx + 1}`
                                                : `↑ #${stdRankIdx + 1}`}
                                            </span>
                                          )}
                                        </div>
                                        <p className="truncate text-[10px] text-[#8AA698]">
                                          {entry.rawVotes} phiếu · {entry.voters.join(', ')}
                                        </p>
                                      </div>
                                    </div>
                                    <span className="shrink-0 font-mono text-xs font-bold text-[#F5D692]">
                                      {formatNum(entry.score)} đ
                                    </span>
                                  </div>

                                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${
                                        isLead
                                          ? 'bg-gradient-to-r from-[#D8B162] to-[#F5D692]'
                                          : 'bg-gradient-to-r from-[#2D7A58] to-[#52B788]'
                                      }`}
                                      style={{ width: `${barWidth}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}

                            {hiddenCount > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedUltCats((prev) => ({
                                    ...prev,
                                    [group.category]: !prev[group.category],
                                  }))
                                }
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] py-1.5 text-[11px] font-semibold text-[#D8B162] transition hover:border-[#D8B162]/40 hover:bg-white/[0.06]"
                              >
                                <span>
                                  {isExpanded ? 'Thu gọn' : `Xem thêm (+${hiddenCount} địa điểm)`}
                                </span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* ALL VOTED ACTIVITIES (Top 5 + Xem thêm) */}
                <div>
                  <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.18em] text-[#8BD3B2] uppercase">
                    HOẠT ĐỘNG ({uWeighted.allActivities.length})
                  </p>
                  <div className="space-y-2">
                    {visibleUltActs.map((entry, idx) => {
                      const barWidth = Math.max(
                        12,
                        Math.round((entry.score / maxUltimateActScore) * 100)
                      );
                      return (
                        <div
                          key={entry.item.id}
                          className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                  idx === 0
                                    ? 'bg-[#52B788] text-[#08150F]'
                                    : 'bg-white/10 text-[#DCE7E1]'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="truncate text-xs font-bold text-[#FAF4E8]">
                                {entry.item.name}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-xs font-bold text-[#9CE0BE]">
                              {formatNum(entry.score)} đ{' '}
                              <span className="font-normal text-[#7E998B]">
                                ({entry.rawVotes})
                              </span>
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#2D7A58] to-[#8BD3B2]"
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}

                    {uWeighted.allActivities.length > DEFAULT_ACT_VISIBLE && (
                      <button
                        type="button"
                        onClick={() => setExpandedUltActs((v) => !v)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs font-semibold text-[#8BD3B2] transition hover:border-[#8BD3B2]/45 hover:bg-white/[0.06]"
                      >
                        <span>
                          {expandedUltActs
                            ? 'Thu gọn hoạt động'
                            : `Xem thêm (+${uWeighted.allActivities.length - DEFAULT_ACT_VISIBLE} hoạt động)`}
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            expandedUltActs ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </div>

                {/* Collective Group Mission */}
                {ultimateSummary.leadingGroupMission && (
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
                        THỬ THÁCH CHUNG CỦA NHÓM KEKE
                      </span>
                      <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                        {ultimateSummary.leadingGroupMission.meta.difficultyLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#E3EFE9]">
                      {ultimateSummary.leadingGroupMission.meta.text}
                    </p>
                  </div>
                )}

                {/* Dedicated Separate Section: Member Venue Suggestions */}
                <MemberSuggestionsBlock
                  suggestions={suggestions}
                  onDeleteSuggestion={onDeleteSuggestion}
                />
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
