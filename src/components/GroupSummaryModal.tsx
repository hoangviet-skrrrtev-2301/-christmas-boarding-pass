import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, BarChart3, Lock, Scale, Trophy, X } from 'lucide-react';
import {
  CategoryVoteGroup,
  GroupVoteSummary,
  UltimateVoteSummary,
} from '../utils/voteSummary';

interface GroupSummaryModalProps {
  summary: GroupVoteSummary;
  ultimateSummary: UltimateVoteSummary;
  initialTab?: 'standard' | 'ultimate';
  onClose: () => void;
}

function formatNum(val: number): string {
  return val.toFixed(2);
}

function CategoryComboStrip({
  groups,
  isWeighted,
}: {
  groups: CategoryVoteGroup[];
  isWeighted: boolean;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-1.5 text-[#F5D692]">
        <Trophy className="h-3.5 w-3.5" />
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
          LỊCH TRÌNH CHỐT ĐỦ 3 CHẶNG · ĂN — CÀ PHÊ — VUI CHƠI
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {groups.map((group, idx) => {
          const isTied = group.tiedWinners.length >= 2;
          return (
            <div
              key={group.category}
              className={`rounded-xl border p-3.5 ${
                isTied
                  ? 'border-amber-400/45 bg-amber-500/[0.08]'
                  : group.winner
                    ? 'border-[#D8B162]/45 bg-gradient-to-b from-[#173326] to-[#11241B]'
                    : 'border-dashed border-white/10 bg-white/[0.02]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#D8B162] uppercase">
                  CHẶNG {idx + 1} · {group.label}
                </span>
                {isTied ? (
                  <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                    Hòa
                  </span>
                ) : group.winner ? (
                  <span className="font-mono text-[10px] font-bold text-[#F5D692]">
                    {isWeighted
                      ? `${formatNum(group.winner.score)} đ`
                      : `${group.winner.rawVotes} phiếu`}
                  </span>
                ) : null}
              </div>

              {isTied ? (
                <p className="mt-1.5 text-xs leading-snug font-bold text-[#FAF4E8]">
                  {group.tiedWinners.map((w) => w.item.name).join(' / ')}
                </p>
              ) : group.winner ? (
                <>
                  <p className="mt-1.5 text-sm leading-snug font-bold text-[#FAF4E8]">
                    {group.winner.item.name}
                  </p>
                  {group.winner.item.address && (
                    <p className="mt-0.5 truncate text-[10.5px] text-[#9BB4A7]">
                      {group.winner.item.address}
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-1.5 text-xs italic text-[#7E998B]">Chưa có phiếu trong nhóm này</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CategoryComparisonList({
  groups,
  isWeighted,
}: {
  groups: CategoryVoteGroup[];
  isWeighted: boolean;
}) {
  return (
    <div className="space-y-4">
      <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
        ĐỐI CHIẾU CÙNG NHÓM ĐỊA ĐIỂM
      </p>

      {groups.map((group) => {
        const maxVal = isWeighted
          ? group.ranked[0]?.score || 1
          : group.ranked[0]?.rawVotes || 1;

        return (
          <div
            key={group.category}
            className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#FAF4E8] uppercase">
                {group.label}
              </span>
              <span className="text-[10.5px] text-[#8AA698]">
                {group.ranked.length > 0
                  ? `${group.ranked.length} lựa chọn được vote`
                  : 'Chưa có phiếu'}
              </span>
            </div>

            {group.ranked.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 py-3 text-center text-[11px] text-[#7E998B]">
                Chưa ai chọn địa điểm trong nhóm {group.label.toLowerCase()}.
              </p>
            ) : (
              <div className="space-y-2">
                {group.ranked.map((entry, idx) => {
                  const val = isWeighted ? entry.score : entry.rawVotes;
                  const barWidth = Math.max(12, Math.round((val / maxVal) * 100));
                  const isLead = idx === 0;
                  return (
                    <div
                      key={entry.item.id}
                      className="rounded-lg border border-white/[0.07] bg-[#0A1612]/45 px-3 py-2.5"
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
                          <span className="truncate text-xs font-bold text-[#FAF4E8] sm:text-[13px]">
                            {entry.item.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold text-[#F5D692]">
                          {isWeighted ? (
                            <>
                              {formatNum(entry.score)} đ{' '}
                              <span className="font-normal text-[#7E998B]">({entry.rawVotes})</span>
                            </>
                          ) : (
                            `${entry.rawVotes} phiếu`
                          )}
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

                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {entry.voters.map((voter) => (
                          <span
                            key={voter}
                            className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[9.5px] font-medium text-[#CFE0D7]"
                          >
                            {voter}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function GroupSummaryModal({
  summary,
  ultimateSummary,
  initialTab = 'standard',
  onClose,
}: GroupSummaryModalProps) {
  const [activeTab, setActiveTab] = useState<'standard' | 'ultimate'>(initialTab);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const maxActVotes = summary.topActivities[0]?.rawVotes || 1;
  const uWeighted = ultimateSummary.weightedSummary;
  const maxUltimateActScore = uWeighted.topActivities[0]?.score || 1;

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

        {/* TAB 1: STANDARD VOTE SUMMARY */}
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
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {summary.rankedTimes.map((entry, idx) => {
                  const isLead = idx === 0 && entry.rawVotes > 0;
                  return (
                    <div
                      key={entry.item.id}
                      className={`rounded-xl border px-3 py-2.5 ${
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

            {/* 3-STAGE COMBO: EAT — CAFE — PLAY */}
            <CategoryComboStrip groups={summary.categoryGroups} isWeighted={false} />

            {/* CATEGORY-BY-CATEGORY COMPARISON */}
            <CategoryComparisonList groups={summary.categoryGroups} isWeighted={false} />

            {/* TOP 5 ACTIVITIES */}
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#8BD3B2] uppercase">
                  TOP 5 HOẠT ĐỘNG ĐƯỢC LỰA CHỌN NHIỀU NHẤT
                </p>
                <span className="text-[11px] text-[#7E998B]">Xếp theo số phiếu</span>
              </div>

              {summary.topActivities.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/10 py-5 text-center text-xs text-[#7E998B]">
                  Chưa có hoạt động nào được bình chọn.
                </p>
              ) : (
                <div className="space-y-2">
                  {summary.topActivities.map((entry, idx) => {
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
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ULTIMATE VOTE — CLEAN 3-STAGE RESULT ONLY */}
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
              </div>
            ) : (
              <div className="space-y-6">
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

                {/* 3-STAGE COMBO: EAT — CAFE — PLAY */}
                <CategoryComboStrip groups={uWeighted.categoryGroups} isWeighted={true} />

                {/* CATEGORY-BY-CATEGORY COMPARISON */}
                <CategoryComparisonList groups={uWeighted.categoryGroups} isWeighted={true} />

                {/* TOP 5 ACTIVITIES */}
                <div>
                  <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.18em] text-[#8BD3B2] uppercase">
                    TOP 5 HOẠT ĐỘNG
                  </p>
                  <div className="space-y-2">
                    {uWeighted.topActivities.map((entry, idx) => {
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
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
