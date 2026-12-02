import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, BarChart3, ChevronDown, Lock, Scale, Trophy, X } from 'lucide-react';
import { DIFFICULTY_TIERS, TIME_MULTIPLIER_POOL } from '../data/eventData';
import { GroupVoteSummary, UltimateVoteSummary } from '../utils/voteSummary';

interface GroupSummaryModalProps {
  summary: GroupVoteSummary;
  ultimateSummary: UltimateVoteSummary;
  initialTab?: 'standard' | 'ultimate';
  onClose: () => void;
}

const OPERATIONAL_RULES: string[] = [
  'Thử thách được ghi nhận trước khi chốt phiếu và không thể đổi lại sau khi biết kết quả.',
  'Thử thách bí mật #3 (B11–B15) chỉ được tính vào hệ số D khi thành viên đã chốt kèo và thực sự nhận thử thách.',
  'Thứ tự nộp phiếu được tính theo thời điểm máy chủ ghi nhận, không tính thời điểm mở trang.',
  'Sau khi gửi, lựa chọn của mỗi thành viên sẽ được khóa cố định — không thể sửa lại.',
  'Nếu bất khả kháng không thể hoàn thành thử thách, chuyển sang thử thách thay thế cấp Dễ (×1.00).',
  'Nếu 2 địa điểm dẫn đầu hòa điểm trọng số S, cả nhóm tổ chức 1 lượt Ultimate Vote phụ chỉ giữa các điểm hòa.',
];

function formatNum(val: number): string {
  return val.toFixed(2);
}

export function GroupSummaryModal({
  summary,
  ultimateSummary,
  initialTab = 'standard',
  onClose,
}: GroupSummaryModalProps) {
  const [activeTab, setActiveTab] = useState<'standard' | 'ultimate'>(initialTab);
  const [showRules, setShowRules] = useState(!ultimateSummary.isRevealed);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const maxLocVotes = summary.topLocations[0]?.rawVotes || 1;
  const maxActVotes = summary.topActivities[0]?.rawVotes || 1;

  const uWeighted = ultimateSummary.weightedSummary;
  const maxUltimateLocScore = uWeighted.topLocations[0]?.score || 1;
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

            {/* TOP 4 LOCATIONS */}
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
                  TOP 4 ĐỊA ĐIỂM ĐƯỢC VOTE CAO NHẤT
                </p>
                <span className="text-[11px] text-[#7E998B]">
                  Trên {summary.activeVoters} người vote
                </span>
              </div>

              {summary.topLocations.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/10 py-5 text-center text-xs text-[#7E998B]">
                  Chưa có địa điểm nào được bình chọn.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {summary.topLocations.map((entry, idx) => {
                    const barWidth = Math.max(12, Math.round((entry.rawVotes / maxLocVotes) * 100));
                    return (
                      <div
                        key={entry.item.id}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                                idx === 0
                                  ? 'bg-[#D8B162] text-[#0A1612]'
                                  : 'bg-white/10 text-[#E2ECE7]'
                              }`}
                            >
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#FAF4E8]">
                                {entry.item.name}
                              </p>
                              {entry.item.address && (
                                <p className="truncate text-[10.5px] text-[#8AA698]">
                                  {entry.item.address}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 text-right font-mono">
                            <span className="text-sm font-bold text-[#F5D692]">
                              {entry.rawVotes}
                            </span>
                            <span className="text-[10px] text-[#8AA698]"> phiếu</span>
                          </div>
                        </div>

                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              idx === 0
                                ? 'bg-gradient-to-r from-[#D8B162] to-[#F5D692]'
                                : 'bg-gradient-to-r from-[#2D7A58] to-[#52B788]'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1.5">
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
                </div>
              )}
            </div>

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

        {/* TAB 2: ULTIMATE VOTE (WEIGHTED ENGINE W_i = D_i * T_i) */}
        {activeTab === 'ultimate' && (
          <div className="space-y-6 p-5 sm:p-6">
            {/* Formula Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8B162]/25 bg-[#D8B162]/[0.06] px-4 py-3">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                  CƠ CHẾ PHÂN ĐỊNH CHIẾN THUẬT
                </p>
                <p className="mt-0.5 text-xs text-[#E4DFD3]">
                  Trọng số cá nhân{' '}
                  <span className="font-mono font-bold text-[#F5D692]">W = D × T</span> · Tổng điểm{' '}
                  <span className="font-mono font-bold text-[#F5D692]">S = Σ (V × W)</span>
                </p>
              </div>
              <span className="rounded-lg border border-white/10 bg-[#0A1612]/60 px-2.5 py-1 font-mono text-[10.5px] text-[#C8D9D0]">
                T ∈ [{TIME_MULTIPLIER_POOL[0].toFixed(2)} →{' '}
                {TIME_MULTIPLIER_POOL[TIME_MULTIPLIER_POOL.length - 1].toFixed(2)}]
              </span>
            </div>

            {/* LOCKED SUSPENSE STATE (< 6/6) */}
            {!ultimateSummary.isRevealed ? (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#D8B162]/35 bg-gradient-to-b from-[#152A20] to-[#0E1E17] p-5 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B162]/40 bg-[#D8B162]/12 text-[#F5D692]">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 font-serif text-lg font-bold text-[#FAF4E8]">
                    Hệ Số Thời Gian (T) Đang Được Niêm Phong
                  </h4>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#A7C0B3]">
                    6 hệ số ngẫu nhiên (0.90 → 1.20) đã được máy chủ xáo trộn và gán theo thứ tự
                    nộp phiếu. Kết quả Ultimate Vote sẽ tự động mở khóa ngay khi đủ{' '}
                    <strong className="text-[#F5D692]">6/6 thành viên</strong> chốt phiếu.
                  </p>

                  <div className="mx-auto mt-4 max-w-xs">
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
                            idx < ultimateSummary.totalSubmitted
                              ? 'bg-[#D8B162]'
                              : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Partial preview of recorded D_i while T_i stays sealed */}
                {ultimateSummary.memberWeights.length > 0 && (
                  <div>
                    <p className="mb-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#9BB4A7] uppercase">
                      HỆ SỐ ĐỘ KHÓ (D) ĐÃ GHI NHẬN
                    </p>
                    <div className="space-y-2">
                      {ultimateSummary.memberWeights.map((m) => (
                        <div
                          key={m.memberId}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#D8B162]">
                                Lượt #{m.submissionOrder}
                              </span>
                              <span className="truncate text-xs font-bold text-[#FAF4E8]">
                                {m.name}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {m.challenges.map((ch) => (
                                <span
                                  key={ch.slotLabel}
                                  className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-[#AFC5B9]"
                                >
                                  {ch.slotLabel}: {ch.difficulty.label} ×
                                  {formatNum(ch.difficulty.multiplier)}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="shrink-0 text-right font-mono">
                            <p className="text-xs font-bold text-[#FAF4E8]">
                              D = {formatNum(m.difficultyMultiplier)}
                            </p>
                            <p className="text-[10px] text-[#8AA698]">T = Đang niêm phong</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* REVEALED STATE (6/6 COMPLETE!) */
              <div className="space-y-6">
                {/* Winner or Rule 6 Tie-Breaker Alert */}
                {ultimateSummary.tiedTopLocations.length >= 2 ? (
                  <div className="rounded-2xl border border-amber-400/50 bg-amber-500/10 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                      <div>
                        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                          QUY TẮC #6 · HÒA ĐIỂM TRỌNG SỐ
                        </p>
                        <h4 className="mt-1 font-serif text-lg font-bold text-[#FAF4E8]">
                          Cần Tổ Chức Lượt Ultimate Vote Phụ!
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#E7DFC9]">
                          Các địa điểm sau đang hòa nhau ở vị trí dẫn đầu với cùng{' '}
                          <strong className="font-mono text-amber-200">
                            {formatNum(ultimateSummary.tiedTopLocations[0].score)} điểm
                          </strong>
                          :
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {ultimateSummary.tiedTopLocations.map((loc) => (
                            <span
                              key={loc.item.id}
                              className="rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-[#FAF4E8]"
                            >
                              {loc.item.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : uWeighted.topLocations[0] ? (
                  <div className="rounded-2xl border border-[#D8B162]/55 bg-gradient-to-r from-[#1D392A] via-[#172F23] to-[#272014] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 text-[#F5D692]">
                          <Trophy className="h-4 w-4" />
                          <span className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
                            ĐIỂM ĐẾN CHIẾN THẮNG ULTIMATE VOTE
                          </span>
                        </div>
                        <h4 className="mt-1.5 font-serif text-xl font-bold text-[#FAF4E8]">
                          {uWeighted.topLocations[0].item.name}
                        </h4>
                        {uWeighted.topLocations[0].item.address && (
                          <p className="mt-0.5 text-xs text-[#B6CCB9]">
                            {uWeighted.topLocations[0].item.address}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 rounded-xl border border-[#D8B162]/45 bg-[#0A1612]/55 px-3.5 py-2 text-right font-mono">
                        <p className="text-lg font-bold text-[#F5D692]">
                          {formatNum(uWeighted.topLocations[0].score)}
                        </p>
                        <p className="text-[9.5px] text-[#9BB4A7]">
                          ĐIỂM ({uWeighted.topLocations[0].rawVotes} PHIẾU)
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* TOP 4 WEIGHTED LOCATIONS */}
                <div>
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
                      TOP 4 ĐỊA ĐIỂM · ĐIỂM TRỌNG SỐ (S)
                    </p>
                    <span className="text-[11px] text-[#7E998B]">S = Σ (V × D × T)</span>
                  </div>
                  <div className="space-y-2.5">
                    {uWeighted.topLocations.map((entry, idx) => {
                      const barWidth = Math.max(
                        12,
                        Math.round((entry.score / maxUltimateLocScore) * 100)
                      );
                      return (
                        <div
                          key={entry.item.id}
                          className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                                  idx === 0
                                    ? 'bg-[#D8B162] text-[#0A1612]'
                                    : 'bg-white/10 text-[#E2ECE7]'
                                }`}
                              >
                                #{idx + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-[#FAF4E8]">
                                  {entry.item.name}
                                </p>
                                <p className="text-[10.5px] text-[#8AA698]">
                                  {entry.rawVotes} phiếu · {entry.voters.join(', ')}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0 text-right font-mono">
                              <span className="text-sm font-bold text-[#F5D692]">
                                {formatNum(entry.score)}
                              </span>
                              <span className="text-[10px] text-[#8AA698]"> đ</span>
                            </div>
                          </div>
                          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                idx === 0
                                  ? 'bg-gradient-to-r from-[#D8B162] to-[#F5D692]'
                                  : 'bg-gradient-to-r from-[#2D7A58] to-[#52B788]'
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* TOP 5 WEIGHTED ACTIVITIES */}
                <div>
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#8BD3B2] uppercase">
                      TOP 5 HOẠT ĐỘNG · ĐIỂM TRỌNG SỐ
                    </p>
                    <span className="text-[11px] text-[#7E998B]">Theo trọng số W</span>
                  </div>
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

                {/* MEMBER WEIGHT BREAKDOWN TABLE */}
                <div>
                  <div className="mb-2.5 flex items-baseline justify-between">
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
                      BẢNG TRỌNG SỐ CÁ NHÂN (W = D × T)
                    </p>
                    <span className="text-[11px] text-[#7E998B]">Xếp theo thứ tự nộp</span>
                  </div>
                  <div className="space-y-2">
                    {ultimateSummary.memberWeights.map((m) => (
                      <div
                        key={m.memberId}
                        className={`rounded-xl border px-3.5 py-3 ${
                          m.status === 'declined'
                            ? 'border-white/[0.06] bg-white/[0.015] opacity-65'
                            : 'border-white/[0.09] bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="rounded bg-[#D8B162]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#F5D692]">
                              #{m.submissionOrder}
                            </span>
                            <span className="truncate text-xs font-bold text-[#FAF4E8] sm:text-sm">
                              {m.name}
                            </span>
                            {m.status === 'declined' && (
                              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9.5px] text-rose-300">
                                Không tính vote
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-[#B8CEC2]">
                              D:{formatNum(m.difficultyMultiplier)}
                            </span>
                            <span className="text-[#6F8D7E]">×</span>
                            <span className="text-sky-300">
                              T:{m.timeMultiplier !== null ? formatNum(m.timeMultiplier) : '—'}
                            </span>
                            <span className="text-[#6F8D7E]">=</span>
                            <span className="rounded-md bg-[#D8B162]/20 px-2 py-0.5 font-bold text-[#F5D692]">
                              {m.finalWeight !== null ? formatNum(m.finalWeight) : '—'}
                            </span>
                          </div>
                        </div>

                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {m.challenges.map((ch) => (
                            <span
                              key={ch.slotLabel}
                              className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-[#9BB4A7]"
                            >
                              {ch.slotLabel}: {ch.difficulty.label} ×
                              {formatNum(ch.difficulty.multiplier)}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* COLLECTIVE GROUP MISSION BONUS (Informational only — never added to individual W_i) */}
            {ultimateSummary.leadingGroupMission && (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
                    NHIỆM VỤ MỞ KHÓA TẬP THỂ
                  </span>
                  <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                    {ultimateSummary.leadingGroupMission.meta.difficultyLabel} · +
                    {ultimateSummary.leadingGroupMission.meta.bonus.toFixed(2)} thưởng chung
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#E3EFE9]">
                  {ultimateSummary.leadingGroupMission.meta.text}
                </p>
                <p className="mt-1 text-[10.5px] text-[#8AA698]">
                  Thử thách nhóm tính là phần thưởng chung cho cả hội (kể cả thành viên online),
                  không cộng vào trọng số phiếu cá nhân.
                </p>
              </div>
            )}

            {/* REFERENCE TABLE & 6 OPERATIONAL RULES (Collapsible) */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setShowRules((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#C8DCD1] uppercase">
                  Bảng hệ số &amp; 6 quy tắc vận hành Ultimate Vote
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#8AA698] transition-transform ${
                    showRules ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showRules && (
                <div className="space-y-4 border-t border-white/10 px-4 py-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {Object.values(DIFFICULTY_TIERS).map((tier) => (
                      <div
                        key={tier.key}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-center"
                      >
                        <p className="text-[10.5px] text-[#9BB4A7]">{tier.label}</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-[#F5D692]">
                          ×{formatNum(tier.multiplier)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <ol className="list-decimal space-y-1.5 pl-4 text-[11.5px] leading-relaxed text-[#A7C0B3]">
                    {OPERATIONAL_RULES.map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
