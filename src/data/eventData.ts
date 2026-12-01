export interface TimeOption {
  id: string;
  dateLabel: string;
  shortDate: string;
  dayOfWeek: string;
  time: string;
  title: string;
  description: string;
  tag: string;
  gate: string;
  initialVotes: number;
}

export interface LocationOption {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  vibe: string;
  budget: string;
  addressHint: string;
  accentFrom: string;
  accentTo: string;
  emoji: string;
  initialVotes: number;
}

export interface ActivityOption {
  id: string;
  name: string;
  shortName: string;
  description: string;
  emoji: string;
  initialVotes: number;
}

export interface DressCodeItem {
  name: string;
  hex: string;
  border?: string;
}

export const EVENT_CONFIG = {
  brandName: 'XMAS EXPRESS',
  flightNumber: 'NOEL-2026',
  originCode: 'HOME',
  originCity: 'NHÓM BẠN THÂN',
  hostName: 'Hội Bạn Cực Cháy',
  targetCountdownISO: '2026-12-24T19:00:00+07:00',
  heroHeadline: 'Lên Tàu Đi Chơi Giáng Sinh!',
  heroSubheadline:
    'Tạm gác deadline sang một bên, chọn lịch trình bạn thích nhất và nhận ngay chiếc Christmas Boarding Pass mang tên mình nhé.',
};

export const DRESS_CODE: DressCodeItem[] = [
  { name: 'Đỏ Giáng Sinh', hex: '#B92B27' },
  { name: 'Trắng Kem', hex: '#FAF4E8', border: '#D9CDB8' },
  { name: 'Xanh Thông', hex: '#1B4332' },
  { name: 'Nâu Be Ấm', hex: '#C69F73' },
];

export const TIME_OPTIONS: TimeOption[] = [
  {
    id: 'dec-23',
    dateLabel: '23 Tháng 12, 2026',
    shortDate: '23 DEC',
    dayOfWeek: 'Thứ Tư',
    time: '19:00',
    title: 'Đón Noel sớm cho thảnh thơi',
    description: 'Ít đông đúc, dễ đặt bàn đẹp và tha hồ chụp ảnh không lo kẹt xe.',
    tag: 'Chill & Thoải mái',
    gate: 'G23',
    initialVotes: 3,
  },
  {
    id: 'dec-24',
    dateLabel: '24 Tháng 12, 2026',
    shortDate: '24 DEC',
    dayOfWeek: 'Thứ Năm',
    time: '18:30',
    title: 'Đêm Giáng Sinh chính hội',
    description: 'Không khí lễ hội rộn ràng nhất năm, phố xá lung linh và đầy ắp tiếng cười.',
    tag: 'Hot nhất 🔥',
    gate: 'G24',
    initialVotes: 6,
  },
  {
    id: 'dec-25',
    dateLabel: '25 Tháng 12, 2026',
    shortDate: '25 DEC',
    dayOfWeek: 'Thứ Sáu',
    time: '16:30',
    title: 'Chiều Giáng Sinh dịu nhẹ',
    description: 'Hẹn nhau từ chiều muộn, đón hoàng hôn lên đèn rồi ăn tối thật ấm cúng.',
    tag: 'Lãng mạn',
    gate: 'G25',
    initialVotes: 4,
  },
  {
    id: 'dec-26',
    dateLabel: '26 Tháng 12, 2026',
    shortDate: '26 DEC',
    dayOfWeek: 'Thứ Bảy',
    time: '19:30',
    title: 'Cuối tuần chơi tới bến',
    description: 'Không phải lo dậy sớm đi làm hôm sau, tha hồ ngồi tâm sự tới khuya.',
    tag: 'Cuối tuần',
    gate: 'G26',
    initialVotes: 5,
  },
];

export const LOCATION_OPTIONS: LocationOption[] = [
  {
    id: 'cafe',
    code: 'CAF',
    name: 'Quán Cà Phê Concept Noel',
    subtitle: 'Cây thông khổng lồ, cacao nóng & bánh quy gừng thơm lừng',
    vibe: 'Sống ảo & Ấm áp',
    budget: '80k – 150k / người',
    addressHint: 'Khu trung tâm, decor tuyết rơi',
    accentFrom: '#8C2F39',
    accentTo: '#461220',
    emoji: '☕',
    initialVotes: 5,
  },
  {
    id: 'bbq',
    code: 'BBQ',
    name: 'Tiệc Nướng / Lẩu Đêm Đông',
    subtitle: 'Quây quần bên bếp nướng xèo xèo, xì xụp nồi lẩu nóng hổi',
    vibe: 'No nê & Rôm rả',
    budget: '250k – 350k / người',
    addressHint: 'Quán nướng sân vườn có đèn dây vàng',
    accentFrom: '#B85D19',
    accentTo: '#5C2C0C',
    emoji: '🍖',
    initialVotes: 7,
  },
  {
    id: 'home',
    code: 'HOM',
    name: 'Home Party & Phim Noel',
    subtitle: 'Tự decor phòng, nấu ăn chung, bật nhạc Lo-fi và cày Home Alone',
    vibe: 'Riêng tư & Cozy',
    budget: '150k – 200k / người',
    addressHint: 'Nhà của thành viên đăng cai',
    accentFrom: '#1E513B',
    accentTo: '#0D291D',
    emoji: '🏡',
    initialVotes: 6,
  },
  {
    id: 'street',
    code: 'STR',
    name: 'Dạo Phố Đèn & Nhà Thờ',
    subtitle: 'Đi bộ ngắm phố lên đèn, ăn vặt vỉa hè và chụp ảnh film cực nghệ',
    vibe: 'Năng động & Lung linh',
    budget: '100k – 180k / người',
    addressHint: 'Phố đi bộ & Khu nhà thờ trung tâm',
    accentFrom: '#23426B',
    accentTo: '#10213A',
    emoji: '✨',
    initialVotes: 4,
  },
];

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  {
    id: 'secret-santa',
    name: 'Đổi quà Secret Santa',
    shortName: 'Secret Santa',
    description: 'Bốc thăm tặng quà bí mật (ngân sách ~150k)',
    emoji: '🎁',
    initialVotes: 8,
  },
  {
    id: 'photobooth',
    name: 'Chụp ảnh Photobooth',
    shortName: 'Photobooth',
    description: 'Làm một bộ ảnh kỷ niệm Giáng sinh 2026',
    emoji: '📸',
    initialVotes: 6,
  },
  {
    id: 'boardgame',
    name: 'Chơi Boardgame / Ma Sói',
    shortName: 'Boardgame',
    description: 'Uno, Ma Sói, Mèo Nổ cười bể bụng',
    emoji: '🎲',
    initialVotes: 7,
  },
  {
    id: 'movie',
    name: 'Xem phim Giáng Sinh',
    shortName: 'Phim Noel',
    description: 'Home Alone hoặc Love Actually kèm bắp rang',
    emoji: '🎬',
    initialVotes: 4,
  },
  {
    id: 'drinks',
    name: 'Cacao nóng / Mulled Wine',
    shortName: 'Cacao & Wine',
    description: 'Nhâm nhi đồ uống ấm áp, tổng kết năm cũ',
    emoji: '🍷',
    initialVotes: 5,
  },
  {
    id: 'karaoke',
    name: 'Hát Acoustic / Karaoke',
    shortName: 'Karaoke',
    description: 'Quẩy hết playlist nhạc Giáng sinh bất hủ',
    emoji: '🎤',
    initialVotes: 4,
  },
];

export type RsvpStatus = 'going' | 'maybe' | 'declined';

export interface PassengerRecord {
  id: string;
  name: string;
  status: RsvpStatus;
  timeId: string;
  locationId: string;
  activityIds: string[];
  note: string;
  seat: string;
  createdAt: string;
}

export const SAMPLE_PASSENGERS: PassengerRecord[] = [
  {
    id: 'sample-1',
    name: 'Minh Anh',
    status: 'going',
    timeId: 'dec-24',
    locationId: 'bbq',
    activityIds: ['secret-santa', 'photobooth', 'boardgame'],
    note: 'Mình chuẩn bị sẵn quà bí mật cực xịn rồi nha!',
    seat: '12A',
    createdAt: 'Đã check-in',
  },
  {
    id: 'sample-2',
    name: 'Hoàng Nam',
    status: 'going',
    timeId: 'dec-24',
    locationId: 'home',
    activityIds: ['secret-santa', 'drinks', 'boardgame'],
    note: 'Nhớ mang theo áo len đỏ chụp ảnh chung nhé cả nhà.',
    seat: '12B',
    createdAt: 'Đã check-in',
  },
];
