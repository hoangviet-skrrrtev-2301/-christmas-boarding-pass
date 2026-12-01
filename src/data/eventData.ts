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
}

export interface ActivityOption {
  id: string;
  name: string;
  shortName: string;
}

export interface DressCodeItem {
  name: string;
  hex: string;
  border?: string;
}

export interface GuestProfile {
  slug: string;
  name: string;
  seat: string;
  ticketClass: string;
  accentHex: string;
  greeting: string;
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
    'Chọn tên của bạn để mở lời nhắn riêng, ghép lịch trình đi chơi và nhận tấm Christmas Boarding Pass.',
};

export const DRESS_CODE: DressCodeItem[] = [
  { name: 'Đỏ', hex: '#A62626' },
  { name: 'Trắng kem', hex: '#FAF4E8', border: '#D4C5AA' },
  { name: 'Xanh thông', hex: '#1B4332' },
  { name: 'Nâu be', hex: '#C69F73' },
];

export const GUEST_PROFILES: GuestProfile[] = [
  {
    slug: 'tho-huu-duyen',
    name: 'Chị Gái Thỏ Hữu Duyên',
    seat: '01A',
    ticketClass: 'FIRST CLASS · HỮU DUYÊN',
    accentHex: '#A62626',
    greeting:
      'Noel năm nay hữu duyên nhất định phải gặp nhau thật rực rỡ và chụp thật nhiều ảnh đẹp nhé chị gái ơi.',
    vipPerk: 'Ưu tiên góc chụp ảnh đẹp nhất bàn & đặc quyền chọn món đầu tiên.',
  },
  {
    slug: 'linh-meo-ly-tri',
    name: 'Em Linh Mèo Lý Trí',
    seat: '02A',
    ticketClass: 'EXECUTIVE · LÝ TRÍ',
    accentHex: '#1D4B3B',
    greeting:
      'Tạm gác mọi tính toán lý trí sang một bên, tối Noel này chỉ cần ăn ngon và cười thật thoải mái thôi em nhé.',
    vipPerk: 'Cố vấn trưởng chốt kèo chuẩn xác & đặc quyền duyệt ngân sách cả hội.',
  },
  {
    slug: 'phuong-linh',
    name: 'Em Gái Phương Linh',
    seat: '03A',
    ticketClass: 'ROYAL SUITE · PHƯƠNG LINH',
    accentHex: '#8C2D46',
    greeting:
      'Lên đồ thật xinh để đi đón Giáng sinh và làm một bộ ảnh kỷ niệm cuối năm 2026 nha em gái.',
    vipPerk: 'Toàn quyền làm DJ chọn playlist nhạc Giáng sinh xuyên suốt buổi hẹn.',
  },
  {
    slug: 'son-meo-meo',
    name: 'Em Sơn Meo Meo',
    seat: '04A',
    ticketClass: 'VIP LOUNGE · MEO MEO',
    accentHex: '#233B57',
    greeting:
      'Chuyến tàu Giáng sinh đã giữ sẵn ghế đẹp, chỉ chờ Em Sơn Meo Meo check-in là cả hội xuất phát.',
    vipPerk: 'Miễn phí 1 ly đồ uống nóng giữ ấm & miễn luôn nghĩa vụ đau đầu chọn quán.',
  },
  {
    slug: 'ha-vy-me-be-xoai',
    name: 'Hà Vy - Mẹ Bé Xoài',
    seat: '05A',
    ticketClass: 'PRIORITY CARE · MẸ BÉ XOÀI',
    accentHex: '#965922',
    greeting:
      'Gửi Mẹ Bé Xoài một buổi tối Giáng sinh thật ấm áp, thư giãn và đầy ắp tiếng cười cùng cả nhóm.',
    vipPerk: 'Ghế ngồi êm nhất bàn & đặc quyền về sớm chăm Bé Xoài không bị phạt.',
  },
];

export const DEFAULT_GUEST_PROFILE: GuestProfile = {
  slug: 'vip',
  name: 'Hành Khách VIP',
  seat: '12A',
  ticketClass: 'VIP BOARDING PASS',
  accentHex: '#A62626',
  greeting: 'Chào mừng bạn lên chuyến tàu Giáng sinh 2026 cùng hội bạn thân.',
  vipPerk: 'Vé Thương Gia — miễn phí 100% tiếng cười & bộ ảnh Giáng sinh mang về.',
};

export function resolveGuestProfile(nameOrSlug: string): GuestProfile | null {
  const key = nameOrSlug.trim().toLowerCase();
  if (!key) return null;
  return (
    GUEST_PROFILES.find(
      (g) => g.name.toLowerCase() === key || g.slug.toLowerCase() === key
    ) ?? null
  );
}

export const CHRISTMAS_MISSIONS: string[] = [
  'Chụp 1 tấm ảnh 0.5x cùng cả hội',
  'Khen thật lòng 1 điều ở người ngồi bên trái bạn',
  'Đề xuất 1 món ăn hoặc tráng miệng cả bàn phải thử',
  'Kể 1 kỷ niệm đáng nhớ nhất của bạn trong năm 2026',
  'Bắt nhịp hát 1 câu nhạc Giáng sinh lúc nâng ly',
  'Làm phó nháy chụp riêng cho mỗi người 1 tấm ảnh đẹp',
  'Chia sẻ 1 mục tiêu nhỏ bạn muốn làm trong năm 2027',
  'Đoán xem ai sẽ là người đến muộn nhất hôm đi chơi',
  'Gợi ý 1 bộ phim hoặc bài hát hợp không khí đêm Noel',
  'Gửi 1 câu chúc có tâm cho cả hội trước khi ra về',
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
    subtitle: 'Quây quần bếp nướng ấm cúng đêm đông',
    budget: '~300k',
  },
  {
    id: 'cafe',
    code: 'CAF',
    name: 'Quán Cà Phê Noel',
    subtitle: 'Cây thông lớn, cacao nóng & góc chụp ảnh',
    budget: '~100k',
  },
  {
    id: 'street',
    code: 'STR',
    name: 'Dạo Phố & Nhà Thờ',
    subtitle: 'Ngắm phố lên đèn, ăn vặt & chụp ảnh film',
    budget: '~120k',
  },
  {
    id: 'home',
    code: 'HOM',
    name: 'Home Party',
    subtitle: 'Nấu ăn chung, bật nhạc & quẩy tới khuya',
    budget: '~180k',
  },
  {
    id: 'cinema',
    code: 'CIN',
    name: 'Rạp Chiếu Phim',
    subtitle: 'Xem phim mùa lễ hội kèm bắp nước ấm áp',
    budget: '~150k',
  },
  {
    id: 'pub',
    code: 'BAR',
    name: 'Hidden Bar / Rooftop',
    subtitle: 'Nhâm nhi cocktail đêm đông, nhạc nhẹ chill',
    budget: '~250k',
  },
];

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { id: 'secret-santa', name: 'Đổi quà Secret Santa', shortName: 'Secret Santa' },
  { id: 'photobooth', name: 'Chụp Photobooth', shortName: 'Photobooth' },
  { id: 'boardgame', name: 'Boardgame / Ma Sói', shortName: 'Boardgame' },
  { id: 'checkin-tree', name: 'Chụp ảnh cây thông', shortName: 'Chụp ảnh Noel' },
  { id: 'movie', name: 'Xem phim Giáng Sinh', shortName: 'Phim Noel' },
  { id: 'drinks', name: 'Cacao nóng / Mulled Wine', shortName: 'Cacao & Wine' },
  { id: 'karaoke', name: 'Hát Acoustic / Karaoke', shortName: 'Karaoke' },
  { id: 'dessert', name: 'Ăn bánh ngọt / tráng miệng', shortName: 'Bánh ngọt' },
  { id: 'cookies', name: 'Trang trí bánh quy gừng', shortName: 'Bánh quy gừng' },
  { id: 'year-recap', name: 'Tổng kết năm & tâm sự', shortName: 'Tổng kết năm' },
  { id: 'bowling', name: 'Bowling / Bida giải trí', shortName: 'Bowling / Bida' },
  { id: 'night-ride', name: 'Lượn phố đêm hóng gió', shortName: 'Lượn phố đêm' },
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
