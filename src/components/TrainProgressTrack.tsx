import { CrewCheckIn, resolveGuestProfile } from '../data/eventData';

interface TrainProgressTrackProps {
  crewList: CrewCheckIn[];
}

export function TrainProgressTrack({ crewList }: TrainProgressTrackProps) {
  const filledCount = Math.min(crewList.length, 6);
  const isFullCrew = filledCount >= 6;

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between text-[11px] text-[#8AA698]">
        <span>Tiến độ lên tàu của Nhóm Keke</span>
        <span className="font-mono font-semibold text-[#D8B162]">
          {filledCount} / 6 toa sáng đèn
        </span>
      </div>

      {/* Christmas Express Locomotive + 6 Passenger Carriages */}
      <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#07110D]/70 px-3 pt-4 pb-3 sm:px-5">
        <div className="flex items-end gap-1 sm:gap-1.5">
          {/* 6 Passenger Carriages (left to right, coupled behind locomotive on right) */}
          {Array.from({ length: 6 }).map((_, idx) => {
            const member = crewList[idx];
            const lit = Boolean(member);
            const profile = member ? resolveGuestProfile(member.name) : null;
            const accent = profile?.accentHex ?? '#A62626';

            return (
              <div key={idx} className="flex min-w-0 flex-1 items-end">
                <div className="w-full">
                  {/* Carriage Roof + Body */}
                  <div
                    title={member ? `${member.name} đã lên toa #${idx + 1}` : `Toa #${idx + 1} đang chờ`}
                    className={`relative rounded-t-md rounded-b-[3px] border px-1 py-1.5 transition-all duration-500 sm:px-2 sm:py-2 ${
                      lit
                        ? isFullCrew
                          ? 'border-[#F5D692]/80 bg-gradient-to-b from-[#203D2D] to-[#12261C] shadow-[0_0_16px_rgba(245,214,146,0.28)]'
                          : 'border-[#D8B162]/65 bg-gradient-to-b from-[#1C3628] to-[#102219] shadow-[0_0_10px_rgba(216,177,98,0.18)]'
                        : 'border-white/[0.08] bg-white/[0.025]'
                    }`}
                  >
                    {/* Snow cap & accent stripe on lit roof */}
                    <div
                      className="absolute inset-x-0.5 -top-[2px] h-[2px] rounded-full transition-opacity duration-500"
                      style={{
                        backgroundColor: lit ? '#FAF4E8' : 'rgba(255,255,255,0.08)',
                        opacity: lit ? 0.8 : 0.4,
                      }}
                    />

                    {/* Twin Glowing Cabin Windows */}
                    <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
                      <div
                        className={`h-2.5 rounded-[2px] transition-all duration-500 sm:h-3 ${
                          lit
                            ? 'bg-gradient-to-b from-[#FFF3C4] to-[#E9B957] shadow-[0_0_8px_rgba(255,236,168,0.75)]'
                            : 'bg-white/[0.06]'
                        }`}
                      />
                      <div
                        className={`h-2.5 rounded-[2px] transition-all duration-500 sm:h-3 ${
                          lit
                            ? 'bg-gradient-to-b from-[#FFF3C4] to-[#E9B957] shadow-[0_0_8px_rgba(255,236,168,0.75)]'
                            : 'bg-white/[0.06]'
                        }`}
                      />
                    </div>

                    {/* Lower carriage trim ribbon */}
                    <div
                      className="mt-1.5 h-[3px] w-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: lit ? accent : 'rgba(255,255,255,0.07)',
                      }}
                    />
                  </div>

                  {/* Carriage Wheels */}
                  <div className="mt-0.5 flex justify-around px-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        lit ? 'bg-[#D8B162]' : 'bg-white/15'
                      }`}
                    />
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        lit ? 'bg-[#D8B162]' : 'bg-white/15'
                      }`}
                    />
                  </div>

                  {/* Tiny Member Label — clean #1..#6 on narrow phones, full tabLabel on sm+ */}
                  <p
                    className={`mt-1 truncate text-center font-mono text-[9px] sm:text-[9.5px] ${
                      lit ? 'font-bold text-[#F5D692]' : 'text-[#5A7567]'
                    }`}
                  >
                    <span className="sm:hidden">{lit ? `#${idx + 1}` : `${idx + 1}`}</span>
                    <span className="hidden sm:inline">
                      {profile ? profile.tabLabel : member ? member.name : `Toa ${idx + 1}`}
                    </span>
                  </p>
                </div>

                {/* Golden Coupler */}
                <div
                  className={`mb-5 h-[2px] w-1 shrink-0 sm:w-1.5 ${
                    lit ? 'bg-[#D8B162]/75' : 'bg-white/15'
                  }`}
                />
              </div>
            );
          })}

          {/* Leading Steam Locomotive (facing right) */}
          <div className="mb-3.5 shrink-0">
            <div className="relative flex items-end">
              {/* Warm headlight cone when Full Crew 6/6 */}
              {isFullCrew && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 bottom-2 h-6 w-8 rounded-r-full bg-gradient-to-r from-[#FFF3C4]/55 to-transparent blur-[2px]"
                />
              )}

              <svg
                viewBox="0 0 46 30"
                className="h-7 w-11 sm:h-8 sm:w-13"
                aria-label="Đầu tàu Giáng sinh"
              >
                {/* Chimney */}
                <rect
                  x="29"
                  y="3"
                  width="5"
                  height="8"
                  rx="1"
                  fill={filledCount > 0 ? '#D8B162' : '#354A40'}
                />
                {/* Steam puff when boarded */}
                {filledCount > 0 && (
                  <>
                    <circle cx="30" cy="1.8" r="1.5" fill="#FAF4E8" opacity="0.55" />
                    <circle cx="26" cy="2.5" r="1.1" fill="#FAF4E8" opacity="0.35" />
                  </>
                )}
                {/* Cab */}
                <rect
                  x="2"
                  y="7"
                  width="15"
                  height="16"
                  rx="2"
                  fill={filledCount > 0 ? '#A62626' : '#1E3128'}
                  stroke={filledCount > 0 ? '#F5D692' : '#354A40'}
                  strokeWidth="1"
                />
                {/* Cab Window */}
                <rect
                  x="5"
                  y="10"
                  width="9"
                  height="6"
                  rx="1"
                  fill={filledCount > 0 ? '#FFF3C4' : '#2E443A'}
                />
                {/* Boiler */}
                <rect
                  x="17"
                  y="11"
                  width="21"
                  height="12"
                  rx="2"
                  fill={filledCount > 0 ? '#183829' : '#1A2C24'}
                  stroke={filledCount > 0 ? '#D8B162' : '#354A40'}
                  strokeWidth="1"
                />
                {/* Cowcatcher */}
                <polygon
                  points="38,16 44,23 38,23"
                  fill={filledCount > 0 ? '#D8B162' : '#354A40'}
                />
                {/* Headlight */}
                <circle
                  cx="39"
                  cy="14"
                  r="2"
                  fill={isFullCrew ? '#FFF7D1' : filledCount > 0 ? '#F5D692' : '#40584D'}
                />
                {/* Wheels */}
                <circle cx="9" cy="25" r="3" fill={filledCount > 0 ? '#D8B162' : '#354A40'} />
                <circle cx="22" cy="25" r="3" fill={filledCount > 0 ? '#D8B162' : '#354A40'} />
                <circle cx="33" cy="25" r="2.5" fill={filledCount > 0 ? '#D8B162' : '#354A40'} />
              </svg>
            </div>
          </div>
        </div>

        {/* Continuous Snowy Railway Rail Line */}
        <div
          className={`mt-1 h-[2px] w-full rounded-full transition-all duration-500 ${
            isFullCrew
              ? 'bg-gradient-to-r from-[#D8B162]/40 via-[#F5D692] to-[#D8B162]/40'
              : 'bg-gradient-to-r from-white/5 via-white/20 to-white/5'
          }`}
        />
      </div>
    </div>
  );
}
