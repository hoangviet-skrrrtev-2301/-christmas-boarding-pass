export type DayPeriod = 'morning' | 'afternoon' | 'evening' | 'late-night';

export interface TimeOfDayAtmosphere {
  period: DayPeriod;
  badge: string;
  /** Subtle ambient top-sky radial gradient layered behind the Hero (keeps deep pine luxury palette intact) */
  skyGradient: string;
  showStars: boolean;
  showCrescent: boolean;
  getGreeting: (guestLabel?: string) => string;
}

export function getTimeOfDayAtmosphere(date: Date = new Date()): TimeOfDayAtmosphere {
  const h = date.getHours();

  if (h >= 5 && h < 12) {
    return {
      period: 'morning',
      badge: 'SÁNG ĐÔNG HÀ NỘI',
      skyGradient:
        'radial-gradient(ellipse 75% 42% at 50% 0%, rgba(242, 214, 152, 0.16) 0%, rgba(196, 155, 90, 0.06) 45%, transparent 78%)',
      showStars: false,
      showCrescent: false,
      getGreeting: (name) =>
        name
          ? `Chào buổi sáng ${name} — chúc một ngày đông ấm áp và nhẹ nhàng.`
          : 'Chào buổi sáng Nhóm Keke — chúc cả nhà một ngày đông thật ấm áp.',
    };
  }

  if (h >= 12 && h < 18) {
    return {
      period: 'afternoon',
      badge: 'CHIỀU ĐÔNG SE LẠNH',
      skyGradient:
        'radial-gradient(ellipse 75% 42% at 50% 0%, rgba(217, 146, 86, 0.16) 0%, rgba(154, 72, 48, 0.07) 45%, transparent 78%)',
      showStars: false,
      showCrescent: false,
      getGreeting: (name) =>
        name
          ? `Chiều đông se lạnh rồi, ${name} tranh thủ chốt lịch hẹn cùng cả nhóm nhé.`
          : 'Chiều đông se lạnh rồi — cùng chốt lịch hẹn Giáng Sinh Nhóm Keke nhé.',
    };
  }

  if (h >= 18 && h < 22) {
    return {
      period: 'evening',
      badge: 'TỐI GIÁNG SINH',
      skyGradient:
        'radial-gradient(ellipse 75% 44% at 50% 0%, rgba(216, 177, 98, 0.12) 0%, rgba(24, 72, 54, 0.12) 48%, transparent 80%)',
      showStars: true,
      showCrescent: false,
      getGreeting: (name) =>
        name
          ? `Chào buổi tối ${name} — chuyến tàu Giáng Sinh Nhóm Keke đang chờ bạn lên toa.`
          : 'Chào buổi tối Nhóm Keke — sẵn sàng lên chuyến tàu Giáng Sinh chưa?',
    };
  }

  return {
    period: 'late-night',
    badge: 'ĐÊM ĐÔNG TĨNH LẶNG',
    skyGradient:
      'radial-gradient(ellipse 75% 46% at 50% 0%, rgba(148, 182, 212, 0.13) 0%, rgba(26, 48, 72, 0.10) 46%, transparent 80%)',
    showStars: true,
    showCrescent: true,
    getGreeting: (name) =>
      name
        ? `Đêm khuya rồi, ${name} nhớ giữ ấm và đừng thức muộn quá nhé.`
        : 'Đêm khuya tĩnh lặng rồi — cả nhà nhớ giữ ấm và đừng thức muộn quá nhé.',
  };
}
