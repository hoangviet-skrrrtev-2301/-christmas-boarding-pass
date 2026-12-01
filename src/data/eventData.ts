export interface TimeOption {
  id: string;
  dateLabel: string;
  shortDate: string;
  dayOfWeek: string;
  time: string;
  title: string;
  gate: string;
}

export interface LocationOption {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  budget: string;
  emoji: string;
}

export interface ActivityOption {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
}

export interface DressCodeItem {
  name: string;
  hex: string;
  border?: string;
}

export const EVENT_CONFIG = {
  brandName: 'XMAS EXPRESS',
  flightNumber: 'NOEL-26',
  originCode: 'HOME',
  originCity: 'NHÓM BẠN THÂN',
  hostName: 'Hội Bạn Thân',
  targetCountdownISO: '2026-12-24T19:00:00+07:00',
  heroHeadline: 'Giáng Sinh Này Đi Đâu?',
  heroSubheadline:
    'Chọn thời gian, địa điểm và hoạt động bạn thích để nhận ngay tấm Christmas Boarding Pass mang tên mình.',
};

export const DRESS_CODE: DressCodeItem[] = [
  { name: 'Đỏ', hex: '#C2332E' },
  { name: 'Trắng kem', hex: '#FAF4E8', border: '#D4C5AA' },
  { name: 'Xanh thông', hex: '#1B4332' },
  { name: 'Nâu be', hex: '#C69F73' },
];

export const TIME_OPTIONS: TimeOption[] = [
  {
    id: 'dec-23',
    dateLabel: '23 Tháng 12, 2026',
    shortDate: '23 DEC',
    dayOfWeek: 'Thứ Tư',
    time: '19:00',
    title: 'Đón Noel sớm, đỡ đông',
    gate: 'G23',
  },
  {
    id: 'dec-24',
    dateLabel: '24 Tháng 12, 2026',
    shortDate: '24 DEC',
    dayOfWeek: 'Thứ Năm',
    time: '18:30',
    title: 'Đêm Giáng Sinh chính hội',
    gate: 'G24',
  },
  {
    id: 'dec-25',
    dateLabel: '25 Tháng 12, 2026',
    shortDate: '25 DEC',
    dayOfWeek: 'Thứ Sáu',
    time: '16:30',
    title: 'Chiều Noel đón hoàng hôn',
    gate: 'G25',
  },
  {
    id: 'dec-26',
    dateLabel: '26 Tháng 12, 2026',
    shortDate: '26 DEC',
    dayOfWeek: 'Thứ Bảy',
    time: '19:30',
    title: 'Cuối tuần chơi tới khuya',
    gate: 'G26',
  },
];

export const LOCATION_OPTIONS: LocationOption[] = [
  {
    id: 'cafe',
    code: 'CAF',
    name: 'Cà Phê Concept Noel',
    subtitle: 'Cây thông lớn, cacao nóng & bánh quy gừng',
    budget: '~100k',
    emoji: '☕',
  },
  {
    id: 'bbq',
    code: 'BBQ',
    name: 'Tiệc Nướng / Lẩu',
    subtitle: 'Quây quần bếp nướng ấm cúng đêm đông',
    budget: '~300k',
    emoji: '🍖',
  },
  {
    id: 'home',
    code: 'HOM',
    name: 'Home Party',
    subtitle: 'Nấu ăn chung, bật nhạc & xem phim Noel',
    budget: '~180k',
    emoji: '🏡',
  },
  {
    id: 'street',
    code: 'STR',
    name: 'Dạo Phố & Nhà Thờ',
    subtitle: 'Ngắm phố lên đèn, ăn vặt & chụp ảnh film',
    budget: '~120k',
    emoji: '✨',
  },
];

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { id: 'secret-santa', name: 'Đổi quà Secret Santa', shortName: 'Secret Santa', emoji: '🎁' },
  { id: 'photobooth', name: 'Chụp Photobooth', shortName: 'Photobooth', emoji: '📸' },
  { id: 'boardgame', name: 'Boardgame / Ma Sói', shortName: 'Boardgame', emoji: '🎲' },
  { id: 'movie', name: 'Xem phim Giáng Sinh', shortName: 'Phim Noel', emoji: '🎬' },
  { id: 'drinks', name: 'Cacao nóng / Mulled Wine', shortName: 'Cacao & Wine', emoji: '🍷' },
  { id: 'karaoke', name: 'Hát Acoustic / Karaoke', shortName: 'Karaoke', emoji: '🎤' },
];

export type RsvpStatus = 'going' | 'maybe' | 'declined';
