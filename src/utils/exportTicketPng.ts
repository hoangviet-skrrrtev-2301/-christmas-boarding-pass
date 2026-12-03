import {
  ACTIVITY_OPTIONS,
  ActivityOption,
  DEFAULT_GUEST_PROFILE,
  DRESS_CODE,
  EVENT_CONFIG,
  GuestProfile,
  LocationOption,
  RsvpStatus,
  TimeOption,
} from '../data/eventData';
import { buildMemberMemoryUrl, createQrMatrix } from './qrHelper';

export interface ExportTicketData {
  passengerName: string;
  guestProfile: GuestProfile | null;
  selectedTime: TimeOption;
  customTime: string;
  selectedLocations: LocationOption[];
  selectedActivityIds: string[];
  allActivities?: ActivityOption[];
  status: RsvpStatus;
  wishlist?: string;
  note: string;
  mission: string;
  bonusMission?: string;
  secretMission?: string;
  groupMission: string;
  isConfirmed: boolean;
  bookingCode: string;
}

const STATUS_META: Record<RsvpStatus, { label: string; bg: string }> = {
  going: { label: 'CHẮC CHẮN ĐI', bg: '#164234' },
  online: { label: 'THAM GIA ONLINE', bg: '#244B63' },
  maybe: { label: '90% SẼ ĐI', bg: '#9A6518' },
  declined: { label: 'HẸN DỊP SAU', bg: '#6E2B2B' },
};

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Renders a crisp, Retina-quality (2x) PNG postcard of the Christmas Boarding Pass
 * directly on HTML5 Canvas 2D — 100% consistent warm ivory paper & colors on iOS, Android, and desktop.
 */
export async function renderBoardingPassPng(data: ExportTicketData): Promise<string> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const profile = data.guestProfile ?? DEFAULT_GUEST_PROFILE;
  const displayName = (data.passengerName.trim() || 'THÀNH VIÊN KEKE').toUpperCase();
  const displayTime = data.customTime.trim() || data.selectedTime.defaultTime;
  const chosenActivities = (data.allActivities ?? ACTIVITY_OPTIONS).filter((a) =>
    data.selectedActivityIds.includes(a.id)
  );
  const statusInfo = STATUS_META[data.status];

  const destinationHeadline =
    data.selectedLocations.length === 0
      ? 'FLEX'
      : data.selectedLocations.length === 1
        ? data.selectedLocations[0].code
        : data.selectedLocations.length === 2
          ? `${data.selectedLocations[0].code} · ${data.selectedLocations[1].code}`
          : `${data.selectedLocations[0].code} +${data.selectedLocations.length - 1}`;

  const routeText =
    data.selectedLocations.length > 0
      ? data.selectedLocations.map((l) => l.name).join('  →  ')
      : 'Đi đâu cũng được, theo số đông';

  // Logical design units (rendered at 2x DPI -> 1240px wide PNG)
  const SCALE = 2;
  const OUTER_PAD = 42;
  const CARD_W = 540;
  const CANVAS_W = CARD_W + OUTER_PAD * 2;
  const CARD_X = OUTER_PAD;
  const CARD_Y = OUTER_PAD;
  const INNER_PAD = 28;
  const CONTENT_W = CARD_W - INNER_PAD * 2;

  // Measure dynamic text heights on a scratch canvas first
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) throw new Error('Canvas 2D unsupported');

  mctx.font = '600 13px "Be Vietnam Pro", sans-serif';
  const vipLines = wrapText(mctx, profile.vipPerk, CONTENT_W - 28);
  const vipBoxH = 34 + vipLines.length * 19;

  mctx.font = '700 14px "Be Vietnam Pro", sans-serif';
  const routeLines = wrapText(mctx, routeText, CONTENT_W);
  const routeBlockH = 22 + routeLines.length * 20;

  // Activity pills layout calculation
  mctx.font = '600 12px "Be Vietnam Pro", sans-serif';
  const actPills: Array<{ text: string; x: number; y: number; w: number }> = [];
  let px = 0;
  let py = 0;
  const pillH = 26;
  const pillGapX = 8;
  const pillGapY = 8;
  for (const act of chosenActivities) {
    const tw = mctx.measureText(act.shortName).width;
    const pw = Math.ceil(tw + 22);
    if (px > 0 && px + pw > CONTENT_W) {
      px = 0;
      py += pillH + pillGapY;
    }
    actPills.push({ text: act.shortName, x: px, y: py, w: pw });
    px += pw + pillGapX;
  }
  const actRowsH = chosenActivities.length > 0 ? py + pillH : 22;

  // Optional Wishlist & Note stationery card
  mctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
  const wishlistLines = data.wishlist?.trim()
    ? wrapText(mctx, data.wishlist.trim(), CONTENT_W - 30)
    : [];
  mctx.font = 'italic 13px "Be Vietnam Pro", sans-serif';
  const noteLines = data.note.trim()
    ? wrapText(mctx, `“${data.note.trim()}”`, CONTENT_W - 30)
    : [];
  const hasWishlist = wishlistLines.length > 0;
  const hasNote = noteLines.length > 0;
  const noteBoxH =
    hasWishlist || hasNote
      ? 14 +
        (hasWishlist ? 16 + wishlistLines.length * 18 : 0) +
        (hasWishlist && hasNote ? 14 : 0) +
        (hasNote ? 16 + noteLines.length * 18 : 0) +
        10
      : 0;

  // Personal + bonus mission
  mctx.font = '500 12.5px "Be Vietnam Pro", sans-serif';
  const missionLines = data.mission ? wrapText(mctx, `1. ${data.mission}`, CONTENT_W - 26) : [];
  const bonusLines = data.bonusMission
    ? wrapText(mctx, `2. ${data.bonusMission}`, CONTENT_W - 26)
    : [];
  const missionBoxH =
    missionLines.length > 0
      ? 32 + missionLines.length * 18 + (bonusLines.length > 0 ? 12 + bonusLines.length * 18 : 0)
      : 0;

  // Secret 3rd mission (when confirmed)
  const secretText =
    data.isConfirmed && data.secretMission
      ? data.secretMission
      : '';
  const secretLines = secretText ? wrapText(mctx, secretText, CONTENT_W - 26) : [];
  const secretBoxH = secretLines.length > 0 ? 32 + secretLines.length * 18 : 0;

  // Group mission
  const groupLines = data.groupMission
    ? wrapText(mctx, data.groupMission, CONTENT_W - 26)
    : [];
  const groupBoxH = groupLines.length > 0 ? 32 + groupLines.length * 18 : 0;

  const HEADER_H = 74;
  const GOLD_STRIPE_H = 5;
  const BODY_H =
    26 + // top pad
    64 + // FROM -> TO route
    22 + // gap
    44 + // Passenger name
    16 + // gap
    40 + // Date / Time / Gate
    18 + // gap
    vipBoxH +
    18 + // gap
    routeBlockH +
    18 + // divider gap
    22 +
    actRowsH +
    (noteBoxH > 0 ? 16 + noteBoxH : 0) +
    26; // bottom pad

  const STUB_H =
    22 +
    (missionBoxH > 0 ? missionBoxH + 12 : 0) +
    (secretBoxH > 0 ? secretBoxH + 12 : 0) +
    (groupBoxH > 0 ? groupBoxH + 16 : 0) +
    108 + // status + dress code + custom Memory QR code row
    22;

  const CARD_H = HEADER_H + GOLD_STRIPE_H + BODY_H + STUB_H;
  const CANVAS_H = CARD_H + OUTER_PAD * 2 + 24; // extra room for subtle footer caption

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W * SCALE;
  canvas.height = CANVAS_H * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unsupported');
  ctx.scale(SCALE, SCALE);

  // 1. Rich Festive Pine-Night Backdrop (matches live website!)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bgGrad.addColorStop(0, '#0F251C');
  bgGrad.addColorStop(0.5, '#0B1A14');
  bgGrad.addColorStop(1, '#08130F');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Warm ambient glow behind ticket
  const glow = ctx.createRadialGradient(
    CANVAS_W / 2,
    CARD_Y + 120,
    20,
    CANVAS_W / 2,
    CARD_Y + 120,
    360
  );
  glow.addColorStop(0, `${profile.accentHex}44`);
  glow.addColorStop(0.55, 'rgba(216, 177, 98, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle decorative falling snowflakes in the outer margin
  const snowSpots = [
    [22, 34, 2.2],
    [600, 26, 2.6],
    [18, 210, 1.8],
    [606, 290, 2.2],
    [24, 520, 2.4],
    [602, 580, 1.9],
    [95, 18, 1.6],
    [490, 20, 2.0],
    [320, CANVAS_H - 18, 1.5],
  ];
  for (const [sx, sy, sr] of snowSpots) {
    ctx.fillStyle = 'rgba(250, 244, 232, 0.35)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Ticket Card Shadow & Main Warm Ivory Paper Container
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, 24);
  ctx.fillStyle = '#FAF4E8';
  ctx.fill();
  ctx.restore();

  // Clip everything inside the rounded ticket card
  ctx.save();
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, 24);
  ctx.clip();

  // Main warm cream body fill
  ctx.fillStyle = '#FAF4E8';
  ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

  // Stub background tint
  const tearY = CARD_Y + HEADER_H + GOLD_STRIPE_H + BODY_H;
  ctx.fillStyle = '#F3E9D6';
  ctx.fillRect(CARD_X, tearY, CARD_W, STUB_H);

  // Header band (guest's personalized accent color)
  ctx.fillStyle = profile.accentHex;
  ctx.fillRect(CARD_X, CARD_Y, CARD_W, HEADER_H);

  // Gold foil divider stripe
  const goldGrad = ctx.createLinearGradient(CARD_X, 0, CARD_X + CARD_W, 0);
  goldGrad.addColorStop(0, '#B8893A');
  goldGrad.addColorStop(0.5, '#F2D58E');
  goldGrad.addColorStop(1, '#B8893A');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(CARD_X, CARD_Y + HEADER_H, CARD_W, GOLD_STRIPE_H);

  // Header Text
  ctx.fillStyle = '#F5D692';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText(profile.ticketClass, CARD_X + INNER_PAD, CARD_Y + 28);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px "Playfair Display", Georgia, serif';
  ctx.fillText(
    `${EVENT_CONFIG.brandName} · ${EVENT_CONFIG.hostName.toUpperCase()}`,
    CARD_X + INNER_PAD,
    CARD_Y + 54
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('TRAIN', CARD_X + CARD_W - INNER_PAD, CARD_Y + 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText(EVENT_CONFIG.flightNumber, CARD_X + CARD_W - INNER_PAD, CARD_Y + 50);
  ctx.textAlign = 'left';

  // --- BODY ---
  let y = CARD_Y + HEADER_H + GOLD_STRIPE_H + 26;

  // FROM -> TO Route Row
  ctx.fillStyle = '#857761';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('FROM', CARD_X + INNER_PAD, y + 10);

  ctx.fillStyle = '#16382B';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(EVENT_CONFIG.originCode, CARD_X + INNER_PAD, y + 40);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#857761';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('TO', CARD_X + CARD_W - INNER_PAD, y + 10);

  ctx.fillStyle = profile.accentHex;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(destinationHeadline, CARD_X + CARD_W - INNER_PAD, y + 40);
  ctx.textAlign = 'left';

  // Dashed route line + center emblem
  const lineStartX = CARD_X + INNER_PAD + 95;
  const lineEndX = CARD_X + CARD_W - INNER_PAD - 145;
  const lineMidX = (lineStartX + lineEndX) / 2;
  const lineY = y + 30;
  ctx.save();
  ctx.strokeStyle = '#C5B293';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(lineStartX, lineY);
  ctx.lineTo(lineEndX, lineY);
  ctx.stroke();
  ctx.restore();

  // Crisp Christmas Express train front emblem in center
  ctx.save();
  roundRectPath(ctx, lineMidX - 7, lineY - 8, 14, 14, 3);
  ctx.fillStyle = profile.accentHex;
  ctx.fill();
  // Train cabin windshield
  roundRectPath(ctx, lineMidX - 4.5, lineY - 5.5, 9, 4.5, 1.2);
  ctx.fillStyle = '#FAF4E8';
  ctx.fill();
  // Warm golden twin headlights
  ctx.fillStyle = '#F5D692';
  ctx.beginPath();
  ctx.arc(lineMidX - 3, lineY + 2.5, 1.3, 0, Math.PI * 2);
  ctx.arc(lineMidX + 3, lineY + 2.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
  // Rail wheels / track legs
  ctx.strokeStyle = profile.accentHex;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(lineMidX - 4.5, lineY + 6);
  ctx.lineTo(lineMidX - 6.5, lineY + 9);
  ctx.moveTo(lineMidX + 4.5, lineY + 6);
  ctx.lineTo(lineMidX + 6.5, lineY + 9);
  ctx.stroke();
  ctx.restore();

  if (data.selectedLocations.length > 1) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#164234';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(`${data.selectedLocations.length} CHẶNG`, lineMidX, lineY + 18);
    ctx.textAlign = 'left';
  }

  y += 58;
  ctx.strokeStyle = '#E5D8BF';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(CARD_X + INNER_PAD, y);
  ctx.lineTo(CARD_X + CARD_W - INNER_PAD, y);
  ctx.stroke();

  y += 22;

  // PASSENGER
  ctx.fillStyle = '#857761';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('PASSENGER', CARD_X + INNER_PAD, y + 8);
  ctx.fillStyle = '#14251E';
  ctx.font = '800 19px "Be Vietnam Pro", sans-serif';
  ctx.fillText(displayName, CARD_X + INNER_PAD, y + 33);

  y += 54;

  // DATE / TIME / PLATFORM
  const colW = CONTENT_W / 3;
  ctx.fillStyle = '#857761';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('DATE', CARD_X + INNER_PAD, y + 8);
  ctx.fillText('TIME', CARD_X + INNER_PAD + colW, y + 8);
  ctx.textAlign = 'right';
  ctx.fillText('PLATFORM', CARD_X + CARD_W - INNER_PAD, y + 8);
  ctx.textAlign = 'left';

  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillStyle = '#14251E';
  ctx.fillText(data.selectedTime.shortDate, CARD_X + INNER_PAD, y + 29);
  ctx.fillStyle = profile.accentHex;
  ctx.fillText(displayTime, CARD_X + INNER_PAD + colW, y + 29);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#164234';
  ctx.fillText(data.selectedTime.gate, CARD_X + CARD_W - INNER_PAD, y + 29);
  ctx.textAlign = 'left';

  y += 48;

  // VIP Perk Box
  roundRectPath(ctx, CARD_X + INNER_PAD, y, CONTENT_W, vipBoxH, 12);
  ctx.fillStyle = '#F5EBDA';
  ctx.fill();
  ctx.strokeStyle = '#DFC89B';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#8C6420';
  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  ctx.fillText('ĐẶC QUYỀN RIÊNG', CARD_X + INNER_PAD + 14, y + 19);

  ctx.fillStyle = '#2A2317';
  ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
  vipLines.forEach((line, idx) => {
    ctx.fillText(line, CARD_X + INNER_PAD + 14, y + 39 + idx * 19);
  });

  y += vipBoxH + 18;

  // Itinerary Stops
  ctx.fillStyle = '#857761';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText(
    data.selectedLocations.length > 1 ? 'ITINERARY STOPS' : 'DESTINATION',
    CARD_X + INNER_PAD,
    y + 10
  );
  ctx.fillStyle = '#1A2F26';
  ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
  routeLines.forEach((line, idx) => {
    ctx.fillText(line, CARD_X + INNER_PAD, y + 31 + idx * 20);
  });

  y += routeBlockH + 18;

  // Divider before Activities
  ctx.strokeStyle = '#E5D8BF';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(CARD_X + INNER_PAD, y);
  ctx.lineTo(CARD_X + CARD_W - INNER_PAD, y);
  ctx.stroke();

  y += 18;
  ctx.fillStyle = '#857761';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText(`ACTIVITIES (${chosenActivities.length})`, CARD_X + INNER_PAD, y + 8);

  const pillsStartY = y + 18;
  ctx.font = '600 12px "Be Vietnam Pro", sans-serif';
  for (const pill of actPills) {
    roundRectPath(ctx, CARD_X + INNER_PAD + pill.x, pillsStartY + pill.y, pill.w, pillH, 13);
    ctx.fillStyle = '#EFE4CE';
    ctx.fill();
    ctx.fillStyle = '#1E342A';
    ctx.fillText(pill.text, CARD_X + INNER_PAD + pill.x + 11, pillsStartY + pill.y + 17);
  }

  y = pillsStartY + actRowsH;

  // Optional Wishlist & Note Stationery Card
  if (noteBoxH > 0) {
    y += 16;
    roundRectPath(ctx, CARD_X + INNER_PAD, y, CONTENT_W, noteBoxH, 12);
    ctx.fillStyle = '#FDF7E8';
    ctx.fill();
    ctx.strokeStyle = '#DFC9A1';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left accent ribbon matching guest color
    ctx.save();
    roundRectPath(ctx, CARD_X + INNER_PAD, y, 4.5, noteBoxH, 3);
    ctx.fillStyle = profile.accentHex;
    ctx.fill();
    ctx.restore();

    let ny = y + 18;
    if (hasWishlist) {
      ctx.fillStyle = profile.accentHex;
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText('WISHLIST GIÁNG SINH', CARD_X + INNER_PAD + 15, ny);
      ny += 16;
      ctx.fillStyle = '#232018';
      ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
      wishlistLines.forEach((line, idx) => {
        ctx.fillText(line, CARD_X + INNER_PAD + 15, ny + idx * 18);
      });
      ny += wishlistLines.length * 18;
    }

    if (hasWishlist && hasNote) {
      ny += 4;
      ctx.save();
      ctx.strokeStyle = '#DEC9A2';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(CARD_X + INNER_PAD + 15, ny);
      ctx.lineTo(CARD_X + CARD_W - INNER_PAD - 14, ny);
      ctx.stroke();
      ctx.restore();
      ny += 14;
    }

    if (hasNote) {
      ctx.fillStyle = '#7D6947';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText('LỜI NHẮN GỬI NHÓM KEKE', CARD_X + INNER_PAD + 15, ny);
      ny += 16;
      ctx.fillStyle = '#2B3932';
      ctx.font = 'italic 13px "Be Vietnam Pro", sans-serif';
      noteLines.forEach((line, idx) => {
        ctx.fillText(line, CARD_X + INNER_PAD + 15, ny + idx * 18);
      });
    }
  }

  // Confirmed Circular Stamp
  if (data.isConfirmed) {
    ctx.save();
    ctx.translate(CARD_X + CARD_W - INNER_PAD - 44, tearY - 52);
    ctx.rotate((-11 * Math.PI) / 180);
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 244, 232, 0.92)';
    ctx.fill();
    ctx.strokeStyle = profile.accentHex;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = profile.accentHex;
    ctx.textAlign = 'center';
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.fillText('CONFIRMED', 0, -2);
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillText('KEKE 2026', 0, 12);
    ctx.restore();
  }

  // --- PERFORATED TEAR LINE ---
  ctx.save();
  ctx.strokeStyle = '#CBB794';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(CARD_X + 18, tearY);
  ctx.lineTo(CARD_X + CARD_W - 18, tearY);
  ctx.stroke();
  ctx.restore();

  // --- STUB CONTENT ---
  let sy = tearY + 20;

  if (missionBoxH > 0) {
    roundRectPath(ctx, CARD_X + INNER_PAD, sy, CONTENT_W, missionBoxH, 10);
    ctx.fillStyle = '#FAF4E8';
    ctx.fill();
    ctx.save();
    ctx.strokeStyle = '#C7A974';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#8C6420';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText('THỬ THÁCH CÁ NHÂN', CARD_X + INNER_PAD + 13, sy + 18);

    ctx.fillStyle = '#1B2B23';
    ctx.font = '500 12.5px "Be Vietnam Pro", sans-serif';
    missionLines.forEach((line, idx) => {
      ctx.fillText(line, CARD_X + INNER_PAD + 13, sy + 36 + idx * 18);
    });

    if (bonusLines.length > 0) {
      const bStart = sy + 36 + missionLines.length * 18 + 6;
      bonusLines.forEach((line, idx) => {
        ctx.fillText(line, CARD_X + INNER_PAD + 13, bStart + idx * 18);
      });
    }
    sy += missionBoxH + 12;
  }

  if (secretBoxH > 0) {
    roundRectPath(ctx, CARD_X + INNER_PAD, sy, CONTENT_W, secretBoxH, 10);
    ctx.fillStyle = '#FDF7EC';
    ctx.fill();
    ctx.save();
    ctx.strokeStyle = profile.accentHex;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = profile.accentHex;
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText('THỬ THÁCH BÍ MẬT #3 · ĐÃ MỞ KHÓA', CARD_X + INNER_PAD + 13, sy + 18);

    ctx.fillStyle = '#1B2B23';
    ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
    secretLines.forEach((line, idx) => {
      ctx.fillText(line, CARD_X + INNER_PAD + 13, sy + 36 + idx * 18);
    });
    sy += secretBoxH + 12;
  }

  if (groupBoxH > 0) {
    roundRectPath(ctx, CARD_X + INNER_PAD, sy, CONTENT_W, groupBoxH, 10);
    ctx.fillStyle = '#EFE3CC';
    ctx.fill();
    ctx.save();
    ctx.strokeStyle = '#B7A17A';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#164234';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText('THỬ THÁCH CẢ NHÓM KEKE', CARD_X + INNER_PAD + 13, sy + 18);

    ctx.fillStyle = '#1B2B23';
    ctx.font = '500 12.5px "Be Vietnam Pro", sans-serif';
    groupLines.forEach((line, idx) => {
      ctx.fillText(line, CARD_X + INNER_PAD + 13, sy + 36 + idx * 18);
    });
    sy += groupBoxH + 16;
  }

  // Status badge + Dress Code dots + Booking Code (left) & Real Scannable Memory QR (right)
  ctx.font = '700 10px "JetBrains Mono", monospace';
  const statusW = Math.ceil(ctx.measureText(statusInfo.label).width + 18);
  roundRectPath(ctx, CARD_X + INNER_PAD, sy + 6, statusW, 22, 5);
  ctx.fillStyle = statusInfo.bg;
  ctx.fill();
  ctx.fillStyle = '#FAF4E8';
  ctx.fillText(statusInfo.label, CARD_X + INNER_PAD + 9, sy + 21);

  // Dress code dots
  DRESS_CODE.forEach((c, idx) => {
    const cx = CARD_X + INNER_PAD + 7 + idx * 20;
    const cy = sy + 45;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = c.hex;
    ctx.fill();
    ctx.strokeStyle = c.border ?? 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  const qrLabel = data.guestProfile?.tabLabel ?? (data.passengerName.trim() || 'Nhóm Keke');
  ctx.fillStyle = '#5B4F3E';
  ctx.font = '700 10.5px "JetBrains Mono", monospace';
  ctx.fillText(data.bookingCode, CARD_X + INNER_PAD, sy + 72);
  ctx.fillStyle = '#7B694C';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText(`QUÉT QR · KỶ NIỆM ${qrLabel.toUpperCase()}`, CARD_X + INNER_PAD, sy + 90);

  // Real scannable QR code on crisp white rounded card (right-aligned)
  const memoryQrUrl = buildMemberMemoryUrl(data.passengerName, data.guestProfile);
  const qrMatrix = createQrMatrix(memoryQrUrl);
  const qrOuterSize = 96;
  const qrPad = 7;
  const qrInnerSize = qrOuterSize - qrPad * 2;
  const qrX = CARD_X + CARD_W - INNER_PAD - qrOuterSize;
  const qrY = sy + 2;

  roundRectPath(ctx, qrX, qrY, qrOuterSize, qrOuterSize, 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = `${profile.accentHex}55`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cellSize = qrInnerSize / qrMatrix.size;
  ctx.fillStyle = '#14241D';
  for (let r = 0; r < qrMatrix.size; r++) {
    for (let c = 0; c < qrMatrix.size; c++) {
      if (qrMatrix.isDark(r, c)) {
        // Tiny +0.15px overlap prevents anti-alias hairline seams on Retina scaling
        ctx.fillRect(
          qrX + qrPad + c * cellSize,
          qrY + qrPad + r * cellSize,
          cellSize + 0.15,
          cellSize + 0.15
        );
      }
    }
  }

  ctx.restore(); // end card clip

  // Punched semicircular ticket notches matching the dark pine backdrop
  ctx.fillStyle = '#0B1A14';
  ctx.beginPath();
  ctx.arc(CARD_X, tearY, 12, 0, Math.PI * 2);
  ctx.arc(CARD_X + CARD_W, tearY, 12, 0, Math.PI * 2);
  ctx.fill();

  // Subtle festive caption below ticket
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(216, 177, 98, 0.72)';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('XMAS EXPRESS 2026 · NHÓM KEKE', CANVAS_W / 2, CANVAS_H - 22);

  return canvas.toDataURL('image/png', 1.0);
}
