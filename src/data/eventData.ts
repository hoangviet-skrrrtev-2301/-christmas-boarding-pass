export interface TimeOption {
  id: string;
  dateLabel: string;
  shortDate: string;
  dayOfWeek: string;
  defaultTime: string;
  title: string;
  gate: string;
}

export type LocationCategory = 'eat' | 'cafe' | 'play';

export interface LocationCategoryMeta {
  key: LocationCategory;
  label: string;
  shortLabel: string;
}

export const LOCATION_CATEGORY_ORDER: LocationCategory[] = ['eat', 'cafe', 'play'];

export const LOCATION_CATEGORY_META: Record<LocationCategory, LocationCategoryMeta> = {
  eat: { key: 'eat', label: 'Quán ăn', shortLabel: 'Ăn uống' },
  cafe: { key: 'cafe', label: 'Quán cà phê', shortLabel: 'Cà phê' },
  play: { key: 'play', label: 'Vui chơi', shortLabel: 'Vui chơi' },
};

export interface LocationOption {
  id: string;
  code: string;
  category: LocationCategory;
  name: string;
  subtitle: string;
  budget?: string;
  address?: string;
  mapUrl?: string;
  mapEmbedUrl?: string;
  tiktokUrl?: string;
  imageUrl?: string;
  isPlaceholder?: boolean;
  isCustom?: boolean;
  suggestedBy?: string;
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
  targetCountdownISO: '2026-12-25T00:00:00+07:00',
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
      '2027 sẽ là một năm vạn sự hữu duyên, mọi điều mong đợi đều có hồi âm và những điều tốt đẹp nhất sẽ tìm đến với Chị Gái!',
    vipPerk: 'Ưu tiên góc chụp ảnh đẹp nhất bàn để thoả sức Locket.',
  },
  {
    slug: 'thuy-linh',
    tabLabel: 'Thuỳ Linh',
    name: 'Em Linh Mèo Lý Trí',
    ticketClass: 'EXECUTIVE · MÈO LÝ TRÍ',
    accentHex: '#1D4B3B',
    greeting:
      'Chúc Em Linh luôn sáng suốt trong mọi quyết định, nhưng cũng đừng quên dành chỗ cho những phút ngẫu hứng và những niềm vui chẳng cần lý do!',
    vipPerk: 'Ưu tiên chọn món đầu tiên cho cả nhóm (mà không có hành).',
  },
  {
    slug: 'phuong-linh',
    tabLabel: 'Em Gái',
    name: 'Em Gái Phương Linh Xinh Gái Đáng Yêu',
    ticketClass: 'ROYAL SUITE · PHƯƠNG LINH',
    accentHex: '#8C2D46',
    greeting:
      'Chúc Em Gái luôn tự tin với phiên bản của chính mình, ngày càng có nhiều trải nghiệm mới và luôn tìm thấy niềm vui trong những điều nhỏ bé!',
    vipPerk: 'Miễn phí một ly đồ uống nóng để giữ ấm trong đêm Noel.',
  },
  {
    slug: 'meo-meo',
    tabLabel: 'Meo Meo',
    name: 'Em Sơn Meo Meo',
    ticketClass: 'VIP LOUNGE · MEO MEO',
    accentHex: '#233B57',
    greeting:
      'Chúc Meo Meo năm mới luôn tràn đầy năng lượng, có thật nhiều ý tưởng thú vị và biến những ngày bình thường thành những cuộc phiêu lưu đáng nhớ!',
    vipPerk: 'Gợi ý một hoạt động chung cho cả nhóm mà chưa từng làm trước đây.',
  },
  {
    slug: 'me-be-xoai',
    tabLabel: 'Mẹ Bé Xoài',
    name: 'Hà Vy - Mẹ Bé Xoài',
    ticketClass: 'PRIORITY CARE · MẸ BÉ XOÀI',
    accentHex: '#8C4E27',
    greeting:
      'Mong Bé Xoài luôn khỏe mạnh, đáng yêu và mang đến thật nhiều niềm vui; còn mẹ Vy thì luôn có những ngày thật nhẹ nhàng, nhiều yêu thương và ít phải lo toan!',
    vipPerk: 'Ghế ngồi êm nhất bàn & đặc quyền về sớm chăm Bé Xoài không bị phạt.',
  },
  {
    slug: 'meo-cam',
    tabLabel: 'Mèo Cam',
    name: 'Mèo Cam/Mèo Pallas',
    ticketClass: 'VIP PASS · MÈO PALLAS',
    accentHex: '#C28F14',
    greeting:
      'Chúc Mèo Cam của ai đó luôn sống thật vui vẻ, hạnh phúc và gặp thật nhiều điều may mắn trong năm 2027.',
    vipPerk: '“你会回到我身边的，对吧?”',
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

// Nhóm A — 3 câu Bắt buộc (luôn xuất hiện 1 câu trên vé, có thể đổi giữa 3 câu; lượt đổi đầu từ câu 2/3 sẽ bẫy vào câu 1)
export const SPECIAL_LOCKED_MISSIONS: string[] = [
  'Kể về một người bạn đang thích, đang để ý hoặc từng có cảm tình. Thử đoán xem ngay lúc này người đó đang làm gì?',
  'Nếu được tự lên kế hoạch cho đám cưới tương lai, bạn muốn tổ chức vào thời điểm nào, ở đâu và theo phong cách gì?',
  'Có một trải nghiệm nào bạn rất muốn thực hiện cùng người mình yêu trong tương lai không? Hãy chia sẻ nhé!',
];

export const CRUSH_TRAP_MISSION = SPECIAL_LOCKED_MISSIONS[0];

export function isSpecialLockedMission(mission: string): boolean {
  return SPECIAL_LOCKED_MISSIONS.includes(mission);
}

export function pickInitialMandatoryMission(): string {
  return (
    SPECIAL_LOCKED_MISSIONS[
      Math.floor(Math.random() * SPECIAL_LOCKED_MISSIONS.length)
    ] ?? CRUSH_TRAP_MISSION
  );
}

export function swapMandatoryMission(current: string, isFirstSwap: boolean): string {
  // First swap from Q2/Q3 traps directly into Q1 (Crush challenge!)
  if (isFirstSwap && current !== CRUSH_TRAP_MISSION) {
    return CRUSH_TRAP_MISSION;
  }
  const pool = SPECIAL_LOCKED_MISSIONS.filter((m) => m !== current);
  const source = pool.length > 0 ? pool : SPECIAL_LOCKED_MISSIONS;
  return source[Math.floor(Math.random() * source.length)] ?? CRUSH_TRAP_MISSION;
}

// Nhóm B — 10 câu Thử thách cá nhân thường
export const NORMAL_CHRISTMAS_MISSIONS: string[] = [
  'Tìm một cây thông hoặc ông già Noel và chụp ảnh Locket cùng cả hội',
  'Khen thật lòng một điều ở người ngồi bên trái và bên phải',
  'Kể kỷ niệm đáng nhớ nhất trong năm 2026',
  'Chia sẻ một mục tiêu nhỏ muốn thực hiện trong năm 2027',
  'Đoán xem ai sẽ là người thay đổi nhiều nhất trong năm 2027',
  'Gợi ý một bộ phim hoặc bài hát hợp không khí Noel',
  'Kể một khoảnh khắc ngớ ngẩn hoặc tự làm khó bản thân trong năm 2026',
  'Nhìn vào mắt một người bất kỳ trong nhóm 15 giây. Ai bật cười trước sẽ phải trả lời 1 câu hỏi do cả bàn đặt ra',
  'Xếp hạng 6 thành viên từ người "lụy tình nhất" đến "vô tâm nhất". Giải thích lý do lựa chọn',
  'Rủ LQuy tham gia buổi hẹn này',
];

export function pickNormalMission(exclude?: string, usedByOthers: string[] = []): string {
  // Exclude challenges already taken by earlier check-ins (resets cleanly if all used or 6th member)
  const freshPool = NORMAL_CHRISTMAS_MISSIONS.filter(
    (m) => m !== exclude && !usedByOthers.includes(m)
  );
  if (freshPool.length > 0) {
    return freshPool[Math.floor(Math.random() * freshPool.length)];
  }
  const fallback = NORMAL_CHRISTMAS_MISSIONS.filter((m) => m !== exclude);
  return fallback[Math.floor(Math.random() * fallback.length)] ?? NORMAL_CHRISTMAS_MISSIONS[0];
}

// 5 Thử thách bí mật — CHỈ XUẤT HIỆN KHI ĐÃ CHỐT KÈO (Thử thách thứ 3)
export const SECRET_MISSIONS: string[] = [
  'Dự đoán một sự kiện thú vị sẽ xảy ra với một thành viên bất kỳ trong năm 2027. Phải giải thích lý do dự đoán.',
  'Viết một lời khen ẩn danh dành cho một người trong nhóm. Cả bàn đoán xem người viết là ai và lời khen dành cho ai.',
  'Dùng đúng 5 emoji để mô tả một thành viên trong nhóm. Những người còn lại phải đoán nhân vật đó.',
  'Kể lại một chi tiết nhỏ về một thành viên khác mà bạn vô tình ghi nhớ. Người đó xác nhận xem có đúng không.',
  'Bắt chước cách nói chuyện hoặc một thói quen đặc trưng của thành viên khác để mọi người đoán.',
];

// Ensures persons 1..5 each receive a distinct secret challenge; resets on person 6!
export function pickSecretMission(usedByOthers: string[] = [], exclude?: string): string {
  const uniqueUsed = new Set(usedByOthers.filter((m) => SECRET_MISSIONS.includes(m)));
  // If fewer than 5 unique secret missions have been claimed, pick strictly from unused ones
  const unusedPool = SECRET_MISSIONS.filter((m) => !uniqueUsed.has(m) && m !== exclude);
  if (unusedPool.length > 0) {
    return unusedPool[Math.floor(Math.random() * unusedPool.length)];
  }
  // All 5 have been used (6th member!) -> reset pool
  const resetPool = SECRET_MISSIONS.filter((m) => m !== exclude);
  return resetPool[Math.floor(Math.random() * resetPool.length)] ?? SECRET_MISSIONS[0];
}

export const SNOWMAN_QUOTES: string[] = [
  'Nhóm Keke Noel này nhớ mặc ấm nhé! Đừng để ông già Noel phải phát thêm khăn len!',
  'Nghe nói hôm nay có người bốc trúng câu hỏi về tình cảm!',
  'Chị Gái đã chọn được góc chụp ảnh đẹp nhất chưa?',
  'Thuỳ Linh hôm nay không cần lý trí quá nhiều đâu!',
  'Phương Linh có cacao nóng giữ ấm nè!',
  'Meo Meo nghĩ ra hoạt động mới cho cả nhóm chưa?',
  'Mẹ Bé Xoài nhớ tận hưởng buổi tối thật vui nhé!',
  'Chúc Bé Xoài một mùa Noel thật ấm áp!',
  'Ông già Noel đang bay qua kia kìa!',
  'Mèo Cam, 그 사람이 돌아왔어!',
  'Chuyến tàu Nhóm Keke sắp lăn bánh rồi, ai chưa chốt vé nhớ lên toa nhanh nhé!',
  'Bí mật nha: có người đã lén soi Wishlist từ hôm qua rồi đấy!',
  'Hôm nay diện Đỏ, Xanh thông hay Kem để lên hình đỉnh nhất nào?',
  'Trời Hà Nội lạnh thế này, đi ăn nóng rồi làm thêm chầu cà phê là chuẩn bài!',
  'Ai tới muộn nhất có khi phải tạo dáng mở màn Photobooth cho cả nhóm đấy!',
  'Bật mí: bấm vào từng quả châu trên cây thông có tiếng chuông Giáng sinh đó!',
  'Ông già Noel bảo năm nay cả 6 thành viên Nhóm Keke đều vào danh sách ngoan hết!',
  'Đừng quên quét mã QR trên vé để lưu lại album kỷ niệm Giáng sinh 2026 nhé!',
  'Cẩn thận nha, chạm vào mình nhiều quá là mình tung tuyết lên đầu bạn đấy!',
  'Hôm nay ai bốc trúng thử thách khó nhất? Yên tâm, cả nhóm cổ vũ nhiệt tình!',
  'Chúc Nhóm Keke một mùa Giáng sinh 2026 thật ấm áp và thật nhiều tiếng cười!',
];

export const GROUP_MISSIONS: string[] = [
  'Cả nhóm chụp 1 tấm ảnh tạo dáng Giáng sinh (gồm cả thành viên tham gia online qua video call)',
  'Mỗi người nói 1 điều khiến mình vui nhất khi ở bên Nhóm Keke trong năm 2026',
  'Cả nhóm chấm điểm 1 món đồ uống hoặc món ăn mới chưa ai từng thử',
  'Mỗi người viết một dự đoán về Nhóm Keke trong Noel 2027, lưu lại để năm sau mở ra',
  'Cả nhóm cùng tổng kết năm bằng 3 từ khóa: Khoảnh khắc đáng nhớ, câu nói cửa miệng và sự kiện bất ngờ nhất',
];

export const TIME_OPTIONS: TimeOption[] = [
  {
    id: 'dec-23',
    dateLabel: '23 Tháng 12, 2026',
    shortDate: '23 DEC',
    dayOfWeek: 'Thứ Tư',
    defaultTime: '19:00',
    title: 'Đón Noel sớm',
    gate: 'P23',
  },
  {
    id: 'dec-24',
    dateLabel: '24 Tháng 12, 2026',
    shortDate: '24 DEC',
    dayOfWeek: 'Thứ Năm',
    defaultTime: '18:30',
    title: 'Đón Đêm Giáng Sinh cùng nhau',
    gate: 'P24',
  },
  {
    id: 'dec-25',
    dateLabel: '25 Tháng 12, 2026',
    shortDate: '25 DEC',
    dayOfWeek: 'Thứ Sáu',
    defaultTime: '16:30',
    title: 'Vẫn là đúng ngày - vẫn vui chơi cùng nhau',
    gate: 'P25',
  },
  {
    id: 'dec-26',
    dateLabel: '26 Tháng 12, 2026',
    shortDate: '26 DEC',
    dayOfWeek: 'Thứ Bảy',
    defaultTime: '19:30',
    title: 'Cuối tuần chơi tới khuya',
    gate: 'P26',
  },
  {
    id: 'dec-27',
    dateLabel: '27 Tháng 12, 2026',
    shortDate: '27 DEC',
    dayOfWeek: 'Chủ Nhật',
    defaultTime: '10:00',
    title: 'Đi cùng nhau cả ngày',
    gate: 'P27',
  },
];

export const LOCATION_OPTIONS: LocationOption[] = [
  // Cột 1 (3 hàng) — Quán ăn (ưu tiên 1)
  {
    id: 'eat-slot-1',
    code: 'HBB',
    category: 'eat',
    name: 'Heo Bán Bò',
    subtitle: 'Ăn uống no nê cùng cả Nhóm Keke dịp Giáng sinh',
    address: '89 Lê Đức Thọ, Nam Từ Liêm, Hà Nội',
    mapUrl: 'https://share.google/KKmEg2vntz6kRijJj',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Heo+Ban+Bo+89+Le+Duc+Tho+Ha+Noi&hl=vi&z=16&output=embed',
  },
  {
    id: 'eat-slot-2',
    code: 'CNM',
    category: 'eat',
    name: 'Chang Nem',
    subtitle: 'Nem nướng & đồ ăn cực cuốn cho hội bạn thân',
    address: '39/21 Lê Đức Thọ, Nam Từ Liêm, Hà Nội',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chang+Nem+39%2F21+Le+Duc+Tho+Ha+Noi',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Chang+Nem+39%2F21+Le+Duc+Tho+Ha+Noi&hl=vi&z=16&output=embed',
    tiktokUrl:
      'https://www.tiktok.com/@changnem/video/7704677122585005333?_r=1&_t=ZS-9Bsx03tNvQD',
  },
  {
    id: 'eat-slot-3',
    code: 'BXK',
    category: 'eat',
    name: 'Bánh Xèo Tôm Nhảy - Bếp Xì Khói',
    subtitle: 'Bánh xèo tôm nhảy giòn rụm, ấm bụng đêm đông',
    address: '15 P. Trương Công Giai, Cầu Giấy, Hà Nội',
    mapUrl: 'https://share.google/av6HEuPFzWyaeZzgW',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Banh+Xeo+Tom+Nhay+Bep+Xi+Khoi+15+Truong+Cong+Giai+Ha+Noi&hl=vi&z=16&output=embed',
    tiktokUrl:
      'https://www.tiktok.com/place/B%C3%A1nh-X%C3%A8o-T%C3%B4m-Nh%E1%BA%A3y-B%E1%BA%BFp-X%C3%AC-Kh%C3%B3i-Restaurant-21568226385198911',
  },

  // Cột 2 (3 hàng) — Quán cà phê (ưu tiên 2)
  {
    id: 'cafe-slot-1',
    code: 'DLS',
    category: 'cafe',
    name: 'Dalas Coffee and Tea House',
    subtitle: 'Không gian cà phê & trà ấm cúng, cực chill để tâm sự',
    address: 'Tầng 1 Tòa B5 Làng Quốc Tế Thăng Long, Phố Trần Đăng Ninh, Hà Nội',
    mapUrl: 'https://share.google/98qst9lz70L4WVU7v',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Dalas+Coffee+and+Tea+House+Lang+Quoc+Te+Thang+Long+Tran+Dang+Ninh+Ha+Noi&hl=vi&z=16&output=embed',
  },
  {
    id: 'cafe-slot-2',
    code: 'OME',
    category: 'cafe',
    name: 'Ome House',
    subtitle: 'Quán cà phê ấm áp, nhiều góc chụp ảnh Noel xinh',
    address: '20 Ngõ 56 P. Trần Quang Diệu, Đống Đa, Hà Nội',
    mapUrl: 'https://maps.app.goo.gl/6ahqoUbrt2sChucw8',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Ome+House+20+ngo+56+Tran+Quang+Dieu+Ha+Noi&hl=vi&z=16&output=embed',
    tiktokUrl:
      'https://www.tiktok.com/@bybeo.09/photo/7710465676330224917?_r=1&_t=ZS-9BswXdNhwe4&image_index=2',
  },
  {
    id: 'cafe-slot-3',
    code: 'KNM',
    category: 'cafe',
    name: 'Kho Nhà Mình',
    subtitle: 'Không gian cà phê vintage gần gũi để tám chuyện thâu đêm',
    address: '15 Ngõ 239 Đ. Nguyễn Ngọc Vũ, Cầu Giấy, Hà Nội',
    mapUrl: 'https://share.google/oA7t5WXlAgWzBqCzp',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Kho+Nha+Minh+15+ngo+239+Nguyen+Ngoc+Vu+Ha+Noi&hl=vi&z=16&output=embed',
    tiktokUrl:
      'https://www.tiktok.com/@bybeo.09/photo/7710465676330224917?_r=1&_t=ZS-9BswXdNhwe4&image_index=2',
  },

  // Cột 3 (3 hàng) — Vui chơi 1 (ưu tiên 3)
  {
    id: 'mothaiba-vivid',
    code: 'PBM',
    category: 'play',
    name: 'Photobooth Mothaiba Vivid',
    subtitle: 'Chụp ảnh Photobooth lưu kỷ niệm Giáng sinh',
    address: '171 Trích Sài, Tây Hồ, Hà Nội',
    mapUrl: 'https://share.google/V0QVv2VjZP7qayk6s',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Photobooth+Mothaiba+Vivid+171+Trich+Sai+Ha+Noi&hl=vi&z=16&output=embed',
  },
  {
    id: 'photo-palette',
    code: 'PPL',
    category: 'play',
    name: 'Photo Palette',
    subtitle: 'Photobooth nhiều concept xinh & phụ kiện Noel',
    address: '6 Dương Khuê, Cầu Giấy, Hà Nội',
    mapUrl: 'https://share.google/25moTRGdxz5IOKpog',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Photo+Palette+6+Duong+Khue+Ha+Noi&hl=vi&z=16&output=embed',
  },
  {
    id: 'beta-my-dinh',
    code: 'CIN',
    category: 'play',
    name: 'Rạp phim Beta Cinemas Mỹ Đình',
    subtitle: 'Xem phim mùa lễ hội cùng bắp nước ấm áp',
    address: 'Beta Cinemas Mỹ Đình, Hà Nội',
    mapUrl: 'https://share.google/1XdzOe6r2N7RnrJMA',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Beta+Cinemas+My+Dinh+Ha+Noi&hl=vi&z=16&output=embed',
  },

  // Cột 4 (3 hàng) — Vui chơi 2
  {
    id: 'kf-pool-arena',
    code: 'KFP',
    category: 'play',
    name: 'KF Pool Arena',
    subtitle: 'Chơi bida cực cuốn cùng cả Nhóm Keke',
    address: '20 ngõ 165 Cầu Giấy, Hà Nội',
    mapUrl: 'https://share.google/J6g0omoa893nv47T0',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=KF+Pool+Arena+20+ngo+165+Cau+Giay+Ha+Noi&hl=vi&z=16&output=embed',
  },
  {
    id: 'timezone-bowling',
    code: 'BWL',
    category: 'play',
    name: 'Bowling — Timezone GO! Thăng Long',
    subtitle: 'Đấu bowling & chơi game giải trí hết mình',
    address: 'Timezone GO! Thăng Long, 222 Trần Duy Hưng, Hà Nội',
    mapUrl: 'https://share.google/it6Jf1nmMd1MiL9DV',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Timezone+GO+Thang+Long+Ha+Noi&hl=vi&z=16&output=embed',
  },
  {
    id: 'playik-music-box',
    code: 'MBX',
    category: 'play',
    name: 'Playik Music Box Dịch Vọng Hậu',
    subtitle: 'Hát karaoke phòng riêng Music Box cực chill',
    address: '2 ngõ 82 Dịch Vọng Hậu, Cầu Giấy, Hà Nội',
    mapUrl: 'https://share.google/C7duxtFkaXc059BjU',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Playik+Music+Box+2+ngo+82+Dich+Vong+Hau+Ha+Noi&hl=vi&z=16&output=embed',
  },
];

export const LOCKED_ACTIVITY_ID = 'people-watching';

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  // Hàng 1: Chụp ảnh & Quà Giáng sinh
  { id: 'photobooth', name: 'Chụp Photobooth', shortName: 'Photobooth' },
  { id: 'checkin-tree', name: 'Chụp ảnh cây thông', shortName: 'Chụp ảnh cây thông' },
  { id: 'secret-santa', name: 'Đổi quà Secret Santa', shortName: 'Secret Santa' },
  // Hàng 2: Ăn uống ấm áp & Tâm sự
  { id: 'cacao', name: 'Cacao nóng', shortName: 'Cacao nóng' },
  { id: 'dessert', name: 'Ăn bánh ngọt, tráng miệng', shortName: 'Bánh ngọt' },
  { id: 'year-recap', name: 'Tổng kết năm & tâm sự', shortName: 'Tổng kết năm' },
  // Hàng 3: Vui chơi & Giải trí nhóm
  { id: 'boardgame', name: 'Chơi Boardgame', shortName: 'Boardgame' },
  { id: 'bowling', name: 'Chơi Bowling / Chơi Bida', shortName: 'Bowling / Bida' },
  { id: 'music-box', name: 'Đi Music Box', shortName: 'Đi Music Box' },
  // Hàng 4: Phim, phố đêm & hoạt động mặc định
  { id: 'movie', name: 'Xem phim Giáng Sinh', shortName: 'Xem phim Noel' },
  { id: 'night-ride', name: 'Lượn phố đêm', shortName: 'Lượn phố đêm' },
  {
    id: LOCKED_ACTIVITY_ID,
    name: 'Xem người ta yêu nhau kìa',
    shortName: 'Xem người ta yêu nhau kìa',
    locked: true,
  },
];

export type ChallengeDifficultyKey = 'easy' | 'normal' | 'hard' | 'extreme';

export interface ChallengeDifficultyInfo {
  key: ChallengeDifficultyKey;
  label: string;
  multiplier: number;
}

export const DIFFICULTY_TIERS: Record<ChallengeDifficultyKey, ChallengeDifficultyInfo> = {
  easy: { key: 'easy', label: 'Dễ', multiplier: 1.0 },
  normal: { key: 'normal', label: 'Trung bình', multiplier: 1.15 },
  hard: { key: 'hard', label: 'Khó', multiplier: 1.35 },
  extreme: { key: 'extreme', label: 'Rất khó', multiplier: 1.6 },
};

export const TIME_MULTIPLIER_POOL: number[] = [0.9, 0.96, 1.02, 1.08, 1.14, 1.2];

// Exact difficulty mapping for all 18 personal/secret challenges
const MISSION_DIFFICULTY_MAP: Record<string, ChallengeDifficultyKey> = {
  // Cấp độ 1 — Easy (×1.00)
  'Kể kỷ niệm đáng nhớ nhất trong năm 2026': 'easy',
  'Chia sẻ một mục tiêu nhỏ muốn thực hiện trong năm 2027': 'easy',
  'Đoán xem ai sẽ là người thay đổi nhiều nhất trong năm 2027': 'easy',
  'Gợi ý một bộ phim hoặc bài hát hợp không khí Noel': 'easy',
  'Kể một khoảnh khắc ngớ ngẩn hoặc tự làm khó bản thân trong năm 2026': 'easy',

  // Cấp độ 2 — Normal (×1.15)
  'Khen thật lòng một điều ở người ngồi bên trái và bên phải': 'normal',
  'Dự đoán một sự kiện thú vị sẽ xảy ra với một thành viên bất kỳ trong năm 2027. Phải giải thích lý do dự đoán.':
    'normal',
  'Viết một lời khen ẩn danh dành cho một người trong nhóm. Cả bàn đoán xem người viết là ai và lời khen dành cho ai.':
    'normal',
  'Dùng đúng 5 emoji để mô tả một thành viên trong nhóm. Những người còn lại phải đoán nhân vật đó.':
    'normal',
  'Kể lại một chi tiết nhỏ về một thành viên khác mà bạn vô tình ghi nhớ. Người đó xác nhận xem có đúng không.':
    'normal',

  // Cấp độ 3 — Hard (×1.35)
  'Tìm một cây thông hoặc ông già Noel và chụp ảnh Locket cùng cả hội': 'hard',
  'Nhìn vào mắt một người bất kỳ trong nhóm 15 giây. Ai bật cười trước sẽ phải trả lời 1 câu hỏi do cả bàn đặt ra':
    'hard',
  'Xếp hạng 6 thành viên từ người "lụy tình nhất" đến "vô tâm nhất". Giải thích lý do lựa chọn':
    'hard',
  'Rủ LQuy tham gia buổi hẹn này': 'hard',
  'Bắt chước cách nói chuyện hoặc một thói quen đặc trưng của thành viên khác để mọi người đoán.':
    'hard',

  // Cấp độ 4 — Extreme (×1.60)
  'Kể về một người bạn đang thích, đang để ý hoặc từng có cảm tình. Thử đoán xem ngay lúc này người đó đang làm gì?':
    'extreme',
  'Nếu được tự lên kế hoạch cho đám cưới tương lai, bạn muốn tổ chức vào thời điểm nào, ở đâu và theo phong cách gì?':
    'extreme',
  'Có một trải nghiệm nào bạn rất muốn thực hiện cùng người mình yêu trong tương lai không? Hãy chia sẻ nhé!':
    'extreme',
};

export function getMissionDifficulty(missionText: string): ChallengeDifficultyInfo {
  const key = MISSION_DIFFICULTY_MAP[missionText.trim()] ?? 'normal';
  return DIFFICULTY_TIERS[key];
}

export interface GroupMissionMeta {
  text: string;
  difficultyLabel: string;
  bonus: number;
}

export const GROUP_MISSION_DETAILS: GroupMissionMeta[] = [
  {
    text: 'Cả nhóm chụp 1 tấm ảnh tạo dáng Giáng sinh (gồm cả thành viên tham gia online qua video call)',
    difficultyLabel: 'Dễ',
    bonus: 0.02,
  },
  {
    text: 'Mỗi người nói 1 điều khiến mình vui nhất khi ở bên Nhóm Keke trong năm 2026',
    difficultyLabel: 'Trung bình',
    bonus: 0.03,
  },
  {
    text: 'Cả nhóm chấm điểm 1 món đồ uống hoặc món ăn mới chưa ai từng thử',
    difficultyLabel: 'Trung bình',
    bonus: 0.03,
  },
  {
    text: 'Mỗi người viết một dự đoán về Nhóm Keke trong Noel 2027, lưu lại để năm sau mở ra',
    difficultyLabel: 'Khó',
    bonus: 0.04,
  },
  {
    text: 'Cả nhóm cùng tổng kết năm bằng 3 từ khóa: Khoảnh khắc đáng nhớ, câu nói cửa miệng và sự kiện bất ngờ nhất',
    difficultyLabel: 'Trung bình',
    bonus: 0.03,
  },
];

export function getGroupMissionBonus(text: string): GroupMissionMeta {
  return (
    GROUP_MISSION_DETAILS.find((g) => g.text === text.trim()) ?? {
      text,
      difficultyLabel: 'Trung bình',
      bonus: 0.03,
    }
  );
}

export type RsvpStatus = 'going' | 'online' | 'maybe' | 'declined';

export type SuggestionCategory = LocationCategory | 'activity';

export interface VenueSuggestion {
  id: string;
  category: SuggestionCategory;
  name: string;
  address?: string;
  mapUrl?: string;
  tiktokUrl?: string;
  suggestedBy: string;
  createdAt: string;
}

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
  secretMission?: string;
  groupMission: string;
  vipPerk: string;
  submissionOrder?: number;
  timeMultiplier?: number | null;
  updatedAt: string;
}
