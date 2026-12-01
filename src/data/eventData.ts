export interface TimeOption {
  id: string;
  dateLabel: string;
  shortDate: string;
  dayOfWeek: string;
  defaultTime: string;
  title: string;
  gate: string;
}

export interface LocationOption {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  budget: string;
  address?: string;
  mapUrl?: string;
  mapEmbedUrl?: string;
  imageUrl?: string;
}

export interface ActivityOption {
  id: string;
  name: string;
  shortName: string;
  locked?: boolean;
}

export interface DressCodeItem {
  name: string;
  hex: string;
  border?: string;
}

export interface GuestProfile {
  slug: string;
  tabLabel: string;
  name: string;
  ticketClass: string;
  accentHex: string;
  greeting: string;
  vipPerk: string;
}

export const EVENT_CONFIG = {
  brandName: 'XMAS EXPRESS',
  flightNumber: 'KEKE-26',
  originCode: 'KEKE',
  originCity: 'NHÓM KEKE',
  hostName: 'Nhóm Keke',
  targetCountdownISO: '2026-12-24T19:00:00+07:00',
  heroHeadline: 'Nhóm Keke — Giáng Sinh Này Đi Đâu?',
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
    slug: 'chi-gai',
    tabLabel: 'Chị Gái',
    name: 'Chị Gái Thỏ Hữu Duyên',
    ticketClass: 'FIRST CLASS · THỎ HỮU DUYÊN',
    accentHex: '#A62626',
    greeting:
      'Noel năm nay hữu duyên nhất định phải gặp nhau thật rực rỡ và chụp thật nhiều ảnh đẹp nhé Chị Gái Thỏ Hữu Duyên.',
    vipPerk: 'Ưu tiên góc chụp ảnh đẹp nhất bàn.',
  },
  {
    slug: 'thuy-linh',
    tabLabel: 'Em TLinh',
    name: 'Em Linh Mèo Lý Trí',
    ticketClass: 'EXECUTIVE · MÈO LÝ TRÍ',
    accentHex: '#1D4B3B',
    greeting:
      'Tạm gác mọi tính toán lý trí sang một bên, tối Noel này chỉ cần ăn ngon và vui hết mình cùng Nhóm Keke nha Em Linh Mèo Lý Trí.',
    vipPerk: 'Ưu tiên chọn món đầu tiên cho cả nhóm.',
  },
  {
    slug: 'phuong-linh',
    tabLabel: 'Em Gái',
    name: 'Em Gái Phương Linh',
    ticketClass: 'ROYAL SUITE · PHƯƠNG LINH',
    accentHex: '#8C2D46',
    greeting:
      'Lên đồ thật xinh để đi đón Giáng sinh và làm một bộ ảnh kỷ niệm cuối năm cùng Nhóm Keke nha Em Gái Phương Linh.',
    vipPerk: 'Miễn phí 1 ly đồ uống nóng giữ ấm.',
  },
  {
    slug: 'meo-meo',
    tabLabel: 'Meo Meo',
    name: 'Em Sơn Meo Meo',
    ticketClass: 'VIP LOUNGE · MEO MEO',
    accentHex: '#233B57',
    greeting:
      'Chuyến tàu Giáng sinh của Nhóm Keke đã sẵn sàng, chỉ chờ Em Sơn Meo Meo check-in là cả hội xuất phát.',
    vipPerk: 'Ưu tiên chọn một hoạt động chung cho cả nhóm mà chưa từng làm trước đây.',
  },
  {
    slug: 'me-be-xoai',
    tabLabel: 'Mẹ Bé Xoài',
    name: 'Hà Vy - Mẹ Bé Xoài',
    ticketClass: 'PRIORITY CARE · MẸ BÉ XOÀI',
    accentHex: '#8C4E27',
    greeting:
      'Gửi Hà Vy - Mẹ Bé Xoài một buổi tối Giáng sinh thật ấm áp, thư giãn và đầy ắp tiếng cười cùng Nhóm Keke.',
    vipPerk: 'Ghế ngồi êm nhất bàn & đặc quyền về sớm chăm Bé Xoài không bị phạt.',
  },
  {
    slug: 'meo-cam',
    tabLabel: 'Mèo Cam',
    name: 'Mèo Cam - Mèo Pallas',
    ticketClass: 'VIP PASS · MÈO PALLAS',
    accentHex: '#C28F14',
    greeting: 'Mèo Cam của ai đó sống thật vui vẻ và hạnh phúc trong năm 2027 nhé',
    vipPerk: 'Không có',
  },
];

export const DEFAULT_GUEST_PROFILE: GuestProfile = {
  slug: 'vip',
  tabLabel: 'Keke',
  name: 'Thành Viên Keke',
  ticketClass: 'NHÓM KEKE · VIP PASS',
  accentHex: '#A62626',
  greeting: 'Chào mừng bạn lên chuyến tàu Giáng sinh 2026 cùng Nhóm Keke.',
  vipPerk: 'Vé Thương Gia Nhóm Keke — miễn phí 100% tiếng cười & ảnh đẹp mang về.',
};

export function resolveGuestProfile(nameOrSlug: string): GuestProfile | null {
  const key = nameOrSlug.trim().toLowerCase();
  if (!key) return null;
  return (
    GUEST_PROFILES.find(
      (g) =>
        g.name.toLowerCase() === key ||
        g.tabLabel.toLowerCase() === key ||
        g.slug.toLowerCase() === key
    ) ?? null
  );
}

export const SPECIAL_CRUSH_MISSION =
  'Nói về người bạn đang yêu/thích/đang để ý/từng để ý và đoán họ đang làm gì lúc này';

export const NORMAL_CHRISTMAS_MISSIONS: string[] = [
  'Tìm ra 1 cây thông/ông già Noel và chụp 1 tấm ảnh Locket cùng cả hội',
  'Khen thật lòng 1 điều ở người ngồi bên trái và bên phải bạn',
  'Đề xuất 1 món ăn hoặc tráng miệng cả bàn phải thử',
  'Kể 1 kỷ niệm đáng nhớ nhất của bạn trong năm 2026',
  'Chia sẻ 1 mục tiêu nhỏ bạn muốn làm trong năm 2027',
  'Đoán xem ai sẽ là người đến muộn nhất hôm đi chơi',
  'Gợi ý 1 bộ phim hoặc bài hát hợp không khí đêm Noel',
  'Kể lại một khoảnh khắc ngớ ngẩn, lú lẫn hoặc tự làm khó bản thân trong năm 2026',
  'Chọn 1 người bất kỳ trong nhóm, nhìn thẳng vào mắt nhau trong 15 giây; ai bật cười trước phải trả lời 1 câu hỏi "hơi nhạy cảm" do cả bàn đặt ra',
  'Xếp hạng 6 thành viên Nhóm Keke từ "lụy tình nhất" đến "vô tâm nhất" và nêu ví dụ minh họa cho người đứng đầu bảng.',
  'Rủ LQuy tham gia buổi hẹn này',
];

// High-probability crush mission:
// - On initial load (isInitial=true): ~68% chance to land directly on the crush challenge.
// - On reroll (isInitial=false): 100% guaranteed to land on the crush challenge so everyone gets it!
export function rollWeightedPersonalMission(exclude?: string, isInitial = false): string {
  if (!isInitial && exclude !== SPECIAL_CRUSH_MISSION) {
    return SPECIAL_CRUSH_MISSION;
  }
  if (Math.random() < 0.68 && exclude !== SPECIAL_CRUSH_MISSION) {
    return SPECIAL_CRUSH_MISSION;
  }
  const pool = NORMAL_CHRISTMAS_MISSIONS.filter((m) => m !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] ?? NORMAL_CHRISTMAS_MISSIONS[0];
}

export const SNOWMAN_QUOTES: string[] = [
  'Nhóm Keke Noel này nhớ mặc ấm nha!',
  'Ai bốc trúng câu crush nhớ kể thật đó!',
  'Chị Gái chọn sẵn góc chụp đẹp chưa?',
  'Thuỳ Linh nhớ duyệt menu thật ngon nha!',
  'Phương Linh có ly cacao nóng giữ ấm nè!',
  'Meo Meo nghĩ ra hoạt động mới chưa?',
  'Chúc Mẹ Bé Xoài một mùa Noel thật ấm áp!',
  'Ông già Noel đang bay qua kia kìa!',
];

export const GROUP_MISSIONS: string[] = [
  'Cả nhóm 6 người chụp 1 tấm ảnh tạo dáng Giáng sinh (gồm cả thành viên tham gia online qua video call)',
  'Mỗi người nói 1 điều khiến mình vui nhất khi ở bên Nhóm Keke trong năm 2026',
  'Cả hội cùng gọi và chấm điểm 1 món đồ uống hoặc món ăn mới chưa ai từng thử',
  'Quay 1 video ngắn 10 giây chúc Giáng sinh 2026 để Noel năm sau mở ra xem lại',
  'Cả nhóm unbox quà Giáng sinh đã được chuẩn bị',
];

export const TIME_OPTIONS: TimeOption[] = [
  {
    id: 'dec-23',
    dateLabel: '23 Tháng 12, 2026',
    shortDate: '23 DEC',
    dayOfWeek: 'Thứ Tư',
    defaultTime: '19:00',
    title: 'Đón Noel sớm',
    gate: 'G23',
  },
  {
    id: 'dec-24',
    dateLabel: '24 Tháng 12, 2026',
    shortDate: '24 DEC',
    dayOfWeek: 'Thứ Năm',
    defaultTime: '18:30',
    title: 'Đón Đêm Giáng Sinh cùng nhau',
    gate: 'G24',
  },
  {
    id: 'dec-25',
    dateLabel: '25 Tháng 12, 2026',
    shortDate: '25 DEC',
    dayOfWeek: 'Thứ Sáu',
    defaultTime: '16:30',
    title: 'Vẫn là đúng ngày - vẫn vui chơi cùng nhau',
    gate: 'G25',
  },
  {
    id: 'dec-26',
    dateLabel: '26 Tháng 12, 2026',
    shortDate: '26 DEC',
    dayOfWeek: 'Thứ Bảy',
    defaultTime: '19:30',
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
    address: 'Đang chờ cập nhật địa chỉ quán',
  },
  {
    id: 'cafe',
    code: 'CAF',
    name: 'Quán Cà Phê Noel',
    subtitle: 'Cây thông lớn, cacao nóng & góc chụp ảnh',
    budget: '~100k',
    address: 'Đang chờ cập nhật địa chỉ quán',
  },
  {
    id: 'street',
    code: 'STR',
    name: 'Dạo Phố & Nhà Thờ',
    subtitle: 'Ngắm phố lên đèn, ăn vặt & chụp ảnh film',
    budget: '~120k',
    address: 'Đang chờ cập nhật địa chỉ cụ thể',
  },
  {
    id: 'home',
    code: 'HOM',
    name: 'Home Party',
    subtitle: 'Nấu ăn chung, bật nhạc & quẩy tới khuya',
    budget: '~180k',
    address: 'Đang chờ chốt địa điểm',
  },
  {
    id: 'cinema',
    code: 'CIN',
    name: 'Rạp Chiếu Phim',
    subtitle: 'Xem phim mùa lễ hội kèm bắp nước ấm áp',
    budget: '~150k',
    address: 'Đang chờ cập nhật cụm rạp',
  },
  {
    id: 'pub',
    code: 'BAR',
    name: 'Hidden Bar / Rooftop',
    subtitle: 'Nhâm nhi cocktail đêm đông, nhạc nhẹ chill',
    budget: '~250k',
    address: 'Đang chờ cập nhật địa chỉ quán',
  },
];

export const LOCKED_ACTIVITY_ID = 'people-watching';

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  {
    id: LOCKED_ACTIVITY_ID,
    name: 'Xem người ta yêu nhau kìa',
    shortName: 'Xem người ta yêu nhau kìa',
    locked: true,
  },
  { id: 'secret-santa', name: 'Đổi quà Secret Santa', shortName: 'Secret Santa' },
  { id: 'photobooth', name: 'Chụp Photobooth', shortName: 'Photobooth' },
  { id: 'boardgame', name: 'Chơi Boardgame', shortName: 'Boardgame' },
  { id: 'checkin-tree', name: 'Chụp ảnh cây thông', shortName: 'Chụp ảnh cây thông' },
  { id: 'movie', name: 'Xem phim Giáng Sinh', shortName: 'Xem phim Noel' },
  { id: 'cacao', name: 'Cacao nóng', shortName: 'Cacao nóng' },
  { id: 'music-box', name: 'Đi Music Box', shortName: 'Đi Music Box' },
  { id: 'dessert', name: 'Ăn bánh ngọt, tráng miệng', shortName: 'Bánh ngọt' },
  { id: 'year-recap', name: 'Tổng kết năm & tâm sự', shortName: 'Tổng kết năm' },
  { id: 'bowling', name: 'Chơi Bowling / Chơi Bida', shortName: 'Bowling / Bida' },
  { id: 'night-ride', name: 'Lượn phố đêm', shortName: 'Lượn phố đêm' },
];

export type RsvpStatus = 'going' | 'online' | 'maybe' | 'declined';

export interface CrewCheckIn {
  id: string;
  name: string;
  status: RsvpStatus;
  timeId: string;
  customTime: string;
  locationIds: string[];
  activityIds: string[];
  note: string;
  wishlist?: string;
  mission: string;
  groupMission: string;
  vipPerk: string;
  updatedAt: string;
}
