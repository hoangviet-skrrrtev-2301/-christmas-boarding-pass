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

export interface GuestPreset {
  name: string;
  emoji: string;
  vipPerk: string;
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
    'Tự ghép lịch trình nhiều điểm đến, bốc thử thách Noel và nhận ngay tấm Christmas Boarding Pass mang tên mình.',
};

export const DRESS_CODE: DressCodeItem[] = [
  { name: 'Đỏ', hex: '#C2332E' },
  { name: 'Trắng kem', hex: '#FAF4E8', border: '#D4C5AA' },
  { name: 'Xanh thông', hex: '#1B4332' },
  { name: 'Nâu be', hex: '#C69F73' },
];

export const GUEST_PRESETS: GuestPreset[] = [
  {
    name: 'Chị Gái Thỏ Hữu Duyên',
    emoji: '🐰',
    vipPerk: 'Ưu tiên góc chụp ảnh đẹp nhất & được cả hội nhường miếng ngon nhất',
  },
  {
    name: 'Em Linh Mèo Lý Trí',
    emoji: '🐱',
    vipPerk: 'Giám đốc tài chính & cố vấn sáng suốt chốt kèo không trượt phát nào',
  },
  {
    name: 'Em Gái Phương Linh',
    emoji: '🎀',
    vipPerk: 'Toàn quyền làm DJ chọn playlist nhạc Giáng sinh xuyên suốt buổi hẹn',
  },
  {
    name: 'Em Sơn Meo Meo',
    emoji: '🐾',
    vipPerk: 'Miễn phí 1 ly đồ uống nóng giữ ấm & đặc quyền không cần đau đầu chọn quán',
  },
  {
    name: 'Hà Vy - Mẹ Bé Xoài',
    emoji: '🥭',
    vipPerk: 'Ghế siêu êm hạng Thương gia & đặc quyền về sớm chăm Bé Xoài không bị phạt',
  },
];

export const DEFAULT_VIP_PERK =
  'Vé Thương Gia đặc biệt — miễn phí 100% tiếng cười & bộ ảnh Giáng sinh cực xinh';

export function getVipPerkForName(name: string): { emoji: string; perk: string } {
  const normalized = name.trim().toLowerCase();
  const matched = GUEST_PRESETS.find((g) => g.name.toLowerCase() === normalized);
  if (matched) {
    return { emoji: matched.emoji, perk: matched.vipPerk };
  }
  return { emoji: '✨', perk: DEFAULT_VIP_PERK };
}

export const CHRISTMAS_MISSIONS: string[] = [
  'Chụp 1 tấm ảnh 0.5x siêu lầy lội cùng cả hội',
  'Khen thật lòng 1 điều ở người ngồi bên trái bạn',
  'Đề xuất 1 món ăn hoặc tráng miệng mà cả bàn phải thử',
  'Kể 1 kỷ niệm đáng nhớ nhất của bạn trong năm 2026',
  'Bắt nhịp hát 1 câu nhạc Giáng sinh lúc cả nhóm nâng ly',
  'Làm phó nháy có tâm chụp cho mỗi người 1 tấm ảnh thật xinh',
  'Chia sẻ 1 mục tiêu nhỏ mà bạn muốn làm trong năm 2027',
  'Tặng 1 cái high-five hoặc cái ôm Giáng sinh cho cả hội',
  'Đoán xem ai sẽ là người đến muộn nhất hôm đi chơi',
  'Gợi ý 1 bộ phim hoặc bài hát cực hợp vibe đêm Noel',
  'Bật 1 bài nhạc Giáng sinh bất kỳ để mở màn buổi tụ tập',
  'Gửi 1 câu chúc siêu có tâm cho cả hội trước khi ra về',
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
    id: 'bbq',
    code: 'BBQ',
    name: 'Đi Ăn Nướng / Lẩu',
    subtitle: 'Quây quần bếp nướng xèo xèo ấm cúng đêm đông',
    budget: '~300k',
    emoji: '🍖',
  },
  {
    id: 'cafe',
    code: 'CAF',
    name: 'Quán Cà Phê Noel',
    subtitle: 'Cây thông lớn, cacao nóng & góc sống ảo',
    budget: '~100k',
    emoji: '☕',
  },
  {
    id: 'street',
    code: 'STR',
    name: 'Dạo Phố & Nhà Thờ',
    subtitle: 'Ngắm phố lên đèn, ăn vặt & chụp ảnh film',
    budget: '~120k',
    emoji: '✨',
  },
  {
    id: 'home',
    code: 'HOM',
    name: 'Home Party',
    subtitle: 'Tự nấu ăn chung, bật nhạc & quẩy tới khuya',
    budget: '~180k',
    emoji: '🏡',
  },
  {
    id: 'cinema',
    code: 'CIN',
    name: 'Rạp Chiếu Phim',
    subtitle: 'Xem phim mùa lễ hội kèm bắp nước ấm áp',
    budget: '~150k',
    emoji: '🎬',
  },
  {
    id: 'pub',
    code: 'BAR',
    name: 'Hidden Bar / Rooftop',
    subtitle: 'Nhâm nhi cocktail đêm đông, nhạc acoustic chill',
    budget: '~250k',
    emoji: '🍸',
  },
];

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { id: 'secret-santa', name: 'Đổi quà Secret Santa', shortName: 'Secret Santa', emoji: '🎁' },
  { id: 'photobooth', name: 'Chụp Photobooth', shortName: 'Photobooth', emoji: '📸' },
  { id: 'boardgame', name: 'Boardgame / Ma Sói', shortName: 'Boardgame', emoji: '🎲' },
  { id: 'checkin-tree', name: 'Chụp ảnh cây thông', shortName: 'Chụp ảnh Noel', emoji: '📷' },
  { id: 'movie', name: 'Xem phim Giáng Sinh', shortName: 'Phim Noel', emoji: '🎬' },
  { id: 'drinks', name: 'Cacao nóng / Mulled Wine', shortName: 'Cacao & Wine', emoji: '🍷' },
  { id: 'karaoke', name: 'Hát Acoustic / Karaoke', shortName: 'Karaoke', emoji: '🎤' },
  { id: 'dessert', name: 'Ăn bánh ngọt / tráng miệng', shortName: 'Bánh ngọt', emoji: '🧁' },
  { id: 'cookies', name: 'Trang trí bánh quy gừng', shortName: 'Bánh quy gừng', emoji: '🍪' },
  { id: 'year-recap', name: 'Tổng kết năm & tâm sự', shortName: 'Tổng kết năm', emoji: '💬' },
  { id: 'bowling', name: 'Bowling / Bida giải trí', shortName: 'Bowling / Bida', emoji: '🎳' },
  { id: 'night-ride', name: 'Lượn phố đêm hóng gió', shortName: 'Lượn phố đêm', emoji: '🛵' },
];

export type RsvpStatus = 'going' | 'maybe' | 'declined';

export interface CrewCheckIn {
  id: string;
  name: string;
  status: RsvpStatus;
  timeId: string;
  locationIds: string[];
  activityIds: string[];
  note: string;
  mission: string;
  vipPerk: string;
  seat: string;
  updatedAt: string;
}
