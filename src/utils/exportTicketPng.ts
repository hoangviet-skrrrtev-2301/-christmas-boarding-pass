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

// Unified fixed geometry for social postcard ('card' 2x) & high-res print ('print' 3x)
export type TicketExportMode = 'card' | 'print';

export const TICKET_PRINT_SPEC = {
  scale: 2,
  logicalWidth: 620,
  logicalHeight: 1000,
  pixelWidth: 1240,
  pixelHeight: 2000,
  printScale: 3,
  printLogicalWidth: 620,
  printLogicalHeight: 1000,
  printPixelWidth: 1860,
  printPixelHeight: 3000,
} as const;

/**
 * Derives a bespoke deep-velvet backdrop gradient & crisp dark notch color
 * harmonizing with each member's personalized accentHex.
 */
function deriveDeepVelvetColors(hex: string): {
  top: string;
  mid: string;
  bottom: string;
  notch: string;
} {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 22;
  const g = parseInt(clean.slice(2, 4), 16) || 54;
  const b = parseInt(clean.slice(4, 6), 16) || 42;

  const mixDark = (factor: number, floor: number) => {
    const nr = Math.min(255, Math.round(r * factor + floor));
    const ng = Math.min(255, Math.round(g * factor + floor));
    const nb = Math.min(255, Math.round(b * factor + floor));
    return `rgb(${nr}, ${ng}, ${nb})`;
  };

  return {
    top: mixDark(0.24, 7),
    mid: mixDark(0.14, 5),
    bottom: mixDark(0.09, 4),
    notch: mixDark(0.11, 4),
  };
}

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

/**
 * Word-wraps Latin/Vietnamese text AND safely breaks unspaced CJK/URL strings
 * so nothing ever overflows the horizontal margins of the ticket.
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) {
          lines.push(current);
          current = '';
        }
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of Array.from(word)) {
            if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [''];
}

function clampLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines = wrapText(ctx, text, maxWidth);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

interface PillLayout {
  text: string;
  x: number;
  y: number;
  w: number;
  isOverflow?: boolean;
}

function layoutPillsToMaxRows(
  ctx: CanvasRenderingContext2D,
  labels: string[],
  maxWidth: number,
  maxRows: number,
  pillH: number,
  gapX: number,
  gapY: number
): { pills: PillLayout[]; totalH: number } {
  if (labels.length === 0) return { pills: [], totalH: 20 };

  const measurePillW = (label: string) => Math.ceil(ctx.measureText(label).width + 20);
  const placed: PillLayout[] = [];
  let px = 0;
  let row = 0;

  for (let i = 0; i < labels.length; i++) {
    const text = labels[i];
    const w = Math.min(measurePillW(text), maxWidth);
    if (px > 0 && px + w > maxWidth) {
      row += 1;
      px = 0;
    }

    if (row >= maxRows) {
      const lastRowY = (maxRows - 1) * (pillH + gapY);
      let hiddenCount = labels.length - i;
      while (placed.length > 0) {
        const overflowText = `+${hiddenCount} khác`;
        const ow = measurePillW(overflowText);
        const lastRowPills = placed.filter((p) => p.y === lastRowY);
        const usedW =
          lastRowPills.length > 0
            ? lastRowPills[lastRowPills.length - 1].x +
              lastRowPills[lastRowPills.length - 1].w +
              gapX
            : 0;
        if (usedW + ow <= maxWidth) {
          placed.push({ text: overflowText, x: usedW, y: lastRowY, w: ow, isOverflow: true });
          break;
        }
        placed.pop();
        hiddenCount += 1;
      }
      break;
    }

    placed.push({ text, x: px, y: row * (pillH + gapY), w });
    px += w + gapX;
  }

  const usedRows =
    placed.length > 0 ? Math.max(...placed.map((p) => p.y)) / (pillH + gapY) + 1 : 1;
  return { pills: placed, totalH: usedRows * pillH + (usedRows - 1) * gapY };
}

interface MissionPreset {
  fontSize: number;
  lineH: number;
  labelH: number;
  padV: number;
  boxGap: number;
  bonusGap: number;
  maxLinesEach: number;
}

const MISSION_PRESETS: MissionPreset[] = [
  { fontSize: 12, lineH: 16.5, labelH: 18, padV: 8, boxGap: 10, bonusGap: 5, maxLinesEach: 3 },
  { fontSize: 11.2, lineH: 15, labelH: 16, padV: 7, boxGap: 8, bonusGap: 4, maxLinesEach: 2 },
  { fontSize: 10.4, lineH: 13.8, labelH: 15, padV: 6, boxGap: 6, bonusGap: 3, maxLinesEach: 2 },
  { fontSize: 9.6, lineH: 12.6, labelH: 14, padV: 5, boxGap: 5, bonusGap: 2, maxLinesEach: 2 },
];

/**
 * Renders a crisp, Retina-quality (2x) PNG postcard of the Christmas Boarding Pass
 * at UNIFIED FIXED PRINT DIMENSIONS (1240 × 2000 px) across all 6 members.
 * Every card shares identical borders, perforated tear line, and QR position when printed & stacked.
 */
export async function renderBoardingPassPng(
  data: ExportTicketData,
  options?: { mode?: TicketExportMode }
): Promise<string> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const mode: TicketExportMode = options?.mode ?? 'card';
  const isPrintMode = mode === 'print';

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

  // Fixed unified geometry (rounded ticket card + tonal deep-velvet frame):
  // - 'card'  (2x): 1240 × 2000 px for sharing on phone
  // - 'print' (3x): 1860 × 3000 px (~470 DPI at 10×16 cm) razor-sharp print quality
  const SCALE = isPrintMode ? TICKET_PRINT_SPEC.printScale : TICKET_PRINT_SPEC.scale;
  const CANVAS_W = TICKET_PRINT_SPEC.logicalWidth; // 620
  const CANVAS_H = TICKET_PRINT_SPEC.logicalHeight; // 1000
  const CARD_W = 540;
  const CARD_X = (CANVAS_W - CARD_W) / 2; // 40
  const CARD_Y = 34;
  const HEADER_H = 68;
  const GOLD_STRIPE_H = 4;
  const BODY_H = 516;
  const STUB_H = 322;
  const CARD_H = HEADER_H + GOLD_STRIPE_H + BODY_H + STUB_H; // 910
  const CARD_BOTTOM = CARD_Y + CARD_H; // 944
  const INNER_PAD = 28;
  const CONTENT_W = CARD_W - INNER_PAD * 2; // 484
  const tearY = CARD_Y + HEADER_H + GOLD_STRIPE_H + BODY_H; // 622 (always identical!)

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W * SCALE;
  canvas.height = CANVAS_H * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unsupported');
  ctx.scale(SCALE, SCALE);

  // --- PRE-MEASURE ADAPTIVE BODY CONTENT TO FIT FIXED BODY_H (516px) ---
  const hasWishlist = Boolean(data.wishlist?.trim());
  const hasNote = Boolean(data.note.trim());
  const hasStationery = hasWishlist || hasNote;

  ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
  const vipLines = clampLines(ctx, profile.vipPerk, CONTENT_W - 28, 2);
  const vipBoxH = 26 + vipLines.length * 17;

  // Allow more route lines & pill rows when stationery card is absent
  const maxRouteLines = hasWishlist && hasNote ? 2 : hasStationery ? 2 : 3;
  const maxPillRows = hasStationery ? 2 : 3;

  ctx.font = '700 13.5px "Be Vietnam Pro", sans-serif';
  const routeLines = clampLines(ctx, routeText, CONTENT_W, maxRouteLines);
  const routeLineH = 18;
  const routeBlockH = 17 + routeLines.length * routeLineH;

  const pillH = 23;
  const pillGapX = 7;
  const pillGapY = 6;
  ctx.font = '600 11.5px "Be Vietnam Pro", sans-serif';
  const { pills: actPills, totalH: actRowsH } = layoutPillsToMaxRows(
    ctx,
    chosenActivities.map((a) => a.shortName),
    CONTENT_W,
    maxPillRows,
    pillH,
    pillGapX,
    pillGapY
  );

  // Fixed top section heights in BODY
  const bodyTop = CARD_Y + HEADER_H + GOLD_STRIPE_H;
  const fixedTopH = 18 + 52 + 14 + 40 + 40 + 10 + vipBoxH + 14;
  const availLowerBodyH = BODY_H - fixedTopH - 16; // space for route + divider + activities + stationery
  const routeAndActsBaseH = routeBlockH + 22 + 18 + actRowsH;

  // Compute adaptive Wishlist & Note stationery card inside remaining space
  let noteFontSize = 12;
  let noteLineH = 16;
  let notePadTop = 10;
  let wishlistLines: string[] = [];
  let noteLines: string[] = [];
  let noteBoxH = 0;

  if (hasStationery) {
    const maxNoteBudget = Math.max(58, availLowerBodyH - routeAndActsBaseH - 12);
    const tryConfigs = [
      { font: 11.6, lh: 16, maxW: hasNote ? 2 : 3, maxN: hasWishlist ? 2 : 3, padTop: 10, padBot: 8 },
      { font: 11, lh: 15, maxW: hasNote ? 2 : 3, maxN: hasWishlist ? 2 : 3, padTop: 9, padBot: 7 },
      { font: 10.4, lh: 14, maxW: hasNote ? 2 : 3, maxN: hasWishlist ? 2 : 3, padTop: 8, padBot: 6 },
      { font: 9.8, lh: 13.2, maxW: 1, maxN: 2, padTop: 7, padBot: 6 },
    ];

    let chosen = tryConfigs[tryConfigs.length - 1];
    for (const cfg of tryConfigs) {
      ctx.font = `500 ${cfg.font}px "Be Vietnam Pro", sans-serif`;
      const wl = hasWishlist ? clampLines(ctx, data.wishlist!.trim(), CONTENT_W - 28, cfg.maxW) : [];
      ctx.font = `italic 400 ${cfg.font}px "Be Vietnam Pro", sans-serif`;
      const nl = hasNote ? clampLines(ctx, `“${data.note.trim()}”`, CONTENT_W - 28, cfg.maxN) : [];

      let nyRel = cfg.padTop + 8;
      if (hasWishlist) {
        nyRel += 14 + Math.max(0, wl.length - 1) * cfg.lh;
      }
      if (hasWishlist && hasNote) {
        nyRel += 22;
      }
      if (hasNote) {
        nyRel += 14 + Math.max(0, nl.length - 1) * cfg.lh;
      }
      const h = Math.ceil(nyRel + cfg.padBot + 4);

      chosen = cfg;
      wishlistLines = wl;
      noteLines = nl;
      noteBoxH = h;
      if (h <= maxNoteBudget) break;
    }
    noteFontSize = chosen.font;
    noteLineH = chosen.lh;
    notePadTop = chosen.padTop;
  }

  // Distribute gentle breathing room when ticket has lighter content (so sparse tickets still look balanced)
  const contentUsedInBody =
    fixedTopH + routeAndActsBaseH + (noteBoxH > 0 ? 12 + noteBoxH : 0) + 16;
  const spareBodyH = Math.max(0, BODY_H - contentUsedInBody);
  const extraGap = Math.min(10, spareBodyH / 6);

  // --- PRE-MEASURE ADAPTIVE STUB MISSIONS TO FIT FIXED STUB_H (322px) ---
  const qrOuterSize = 92;
  const qrBottomPad = 16;
  const qrY = CARD_BOTTOM - qrBottomPad - qrOuterSize; // 836 (always identical!)
  const stubMissionsTop = tearY + 14;
  const availMissionH = qrY - 12 - stubMissionsTop; // 188px

  const hasMission = Boolean(data.mission);
  const hasBonus = Boolean(data.bonusMission);
  const secretText = data.isConfirmed && data.secretMission ? data.secretMission : '';
  const hasSecret = Boolean(secretText);
  const hasGroup = Boolean(data.groupMission);

  let chosenPreset = MISSION_PRESETS[MISSION_PRESETS.length - 1];
  let missionLines: string[] = [];
  let bonusLines: string[] = [];
  let secretLines: string[] = [];
  let groupLines: string[] = [];
  let missionBoxH = 0;
  let secretBoxH = 0;
  let groupBoxH = 0;
  let totalMissionsH = 0;

  for (const preset of MISSION_PRESETS) {
    ctx.font = `500 ${preset.fontSize}px "Be Vietnam Pro", sans-serif`;
    const ml = hasMission ? clampLines(ctx, `1. ${data.mission}`, CONTENT_W - 24, preset.maxLinesEach) : [];
    const bl = hasBonus ? clampLines(ctx, `2. ${data.bonusMission}`, CONTENT_W - 24, preset.maxLinesEach) : [];
    ctx.font = `600 ${preset.fontSize}px "Be Vietnam Pro", sans-serif`;
    const sl = hasSecret ? clampLines(ctx, secretText, CONTENT_W - 24, preset.maxLinesEach) : [];
    ctx.font = `500 ${preset.fontSize}px "Be Vietnam Pro", sans-serif`;
    const gl = hasGroup ? clampLines(ctx, data.groupMission, CONTENT_W - 24, preset.maxLinesEach) : [];

    const mH = hasMission
      ? preset.labelH +
        ml.length * preset.lineH +
        (bl.length > 0 ? preset.bonusGap + bl.length * preset.lineH : 0) +
        preset.padV
      : 0;
    const sH = hasSecret ? preset.labelH + sl.length * preset.lineH + preset.padV : 0;
    const gH = hasGroup ? preset.labelH + gl.length * preset.lineH + preset.padV : 0;

    const boxesCount = (mH > 0 ? 1 : 0) + (sH > 0 ? 1 : 0) + (gH > 0 ? 1 : 0);
    const sumH = mH + sH + gH + Math.max(0, boxesCount - 1) * preset.boxGap;

    chosenPreset = preset;
    missionLines = ml;
    bonusLines = bl;
    secretLines = sl;
    groupLines = gl;
    missionBoxH = mH;
    secretBoxH = sH;
    groupBoxH = gH;
    totalMissionsH = sumH;

    if (sumH <= availMissionH) break;
  }

  // Final hard safety clamp if all 3 boxes are extraordinarily dense
  if (totalMissionsH > availMissionH) {
    const p = chosenPreset;
    ctx.font = `500 ${p.fontSize}px "Be Vietnam Pro", sans-serif`;
    if (hasMission) missionLines = clampLines(ctx, `1. ${data.mission}`, CONTENT_W - 24, 1);
    if (hasBonus) bonusLines = clampLines(ctx, `2. ${data.bonusMission}`, CONTENT_W - 24, 1);
    ctx.font = `600 ${p.fontSize}px "Be Vietnam Pro", sans-serif`;
    if (hasSecret) secretLines = clampLines(ctx, secretText, CONTENT_W - 24, 1);
    ctx.font = `500 ${p.fontSize}px "Be Vietnam Pro", sans-serif`;
    if (hasGroup) groupLines = clampLines(ctx, data.groupMission, CONTENT_W - 24, 1);

    missionBoxH = hasMission
      ? p.labelH +
        missionLines.length * p.lineH +
        (bonusLines.length > 0 ? p.bonusGap + bonusLines.length * p.lineH : 0) +
        p.padV
      : 0;
    secretBoxH = hasSecret ? p.labelH + secretLines.length * p.lineH + p.padV : 0;
    groupBoxH = hasGroup ? p.labelH + groupLines.length * p.lineH + p.padV : 0;
    const boxesCount = (missionBoxH > 0 ? 1 : 0) + (secretBoxH > 0 ? 1 : 0) + (groupBoxH > 0 ? 1 : 0);
    totalMissionsH = missionBoxH + secretBoxH + groupBoxH + Math.max(0, boxesCount - 1) * p.boxGap;
  }

  // =========================================================================
  // 1. TONAL DEEP-VELVET BACKDROP (Personalized to each member's ticket color)
  // =========================================================================
  const velvet = deriveDeepVelvetColors(profile.accentHex);
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bgGrad.addColorStop(0, velvet.top);
  bgGrad.addColorStop(0.5, velvet.mid);
  bgGrad.addColorStop(1, velvet.bottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle tonal ambient halo behind the ticket header
  const glow = ctx.createRadialGradient(
    CANVAS_W / 2,
    CARD_Y + 130,
    24,
    CANVAS_W / 2,
    CARD_Y + 130,
    380
  );
  glow.addColorStop(0, `${profile.accentHex}38`);
  glow.addColorStop(0.55, 'rgba(216, 177, 98, 0.05)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Understated hairline gold outer frame (clean, collectible print finish — no scattered snow dots)
  ctx.save();
  roundRectPath(ctx, 14, 14, CANVAS_W - 28, CANVAS_H - 28, 16);
  ctx.strokeStyle = 'rgba(216, 177, 98, 0.24)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // =========================================================================
  // 2. ROUNDED TICKET CARD CONTAINER (FIXED 540 × 910 LOGICAL)
  // =========================================================================
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, 24);
  ctx.fillStyle = '#FAF4E8';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, 24);
  ctx.clip();

  // Warm cream upper paper fill
  ctx.fillStyle = '#FAF4E8';
  ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

  // Lower stub tint
  ctx.fillStyle = '#F3E9D6';
  ctx.fillRect(CARD_X, tearY, CARD_W, STUB_H);

  // Ultra-fine cotton paper grain + faint vintage railway watermark inside the cream paper
  ctx.save();
  for (let i = 0; i < 360; i++) {
    const gx = ((i * 197 + 31) % CARD_W) + CARD_X;
    const gy = ((i * 353 + 73) % (CARD_H - HEADER_H)) + CARD_Y + HEADER_H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(138, 108, 56, 0.026)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(gx, gy, 1.2, 1.2);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(CARD_X + CARD_W / 2, bodyTop + BODY_H * 0.48);
  ctx.rotate((-18 * Math.PI) / 180);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(140, 100, 32, 0.026)';
  ctx.font = '700 32px "Playfair Display", Georgia, serif';
  ctx.fillText('XMAS EXPRESS · KEKE 2026', 0, 0);
  ctx.restore();

  // Personalized header band
  ctx.fillStyle = profile.accentHex;
  ctx.fillRect(CARD_X, CARD_Y, CARD_W, HEADER_H);

  // Gold foil divider stripe
  const goldGrad = ctx.createLinearGradient(CARD_X, 0, CARD_X + CARD_W, 0);
  goldGrad.addColorStop(0, '#B8893A');
  goldGrad.addColorStop(0.5, '#F2D58E');
  goldGrad.addColorStop(1, '#B8893A');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(CARD_X, CARD_Y + HEADER_H, CARD_W, GOLD_STRIPE_H);

  // Header typography
  ctx.fillStyle = '#F5D692';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText(profile.ticketClass, CARD_X + INNER_PAD, CARD_Y + 25);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 19px "Playfair Display", Georgia, serif';
  ctx.fillText(
    `${EVENT_CONFIG.brandName} · ${EVENT_CONFIG.hostName.toUpperCase()}`,
    CARD_X + INNER_PAD,
    CARD_Y + 50
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText('TRAIN', CARD_X + CARD_W - INNER_PAD, CARD_Y + 25);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 14.5px "JetBrains Mono", monospace';
  ctx.fillText(EVENT_CONFIG.flightNumber, CARD_X + CARD_W - INNER_PAD, CARD_Y + 47);
  ctx.textAlign = 'left';

  // =========================================================================
  // 3. UPPER BODY (FIXED HEIGHT = 516px, ENDS AT tearY = 622)
  // =========================================================================
  let y = bodyTop + 18 + extraGap * 0.5;

  // FROM -> TO Route Row
  ctx.fillStyle = '#857761';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText('FROM', CARD_X + INNER_PAD, y + 9);

  ctx.fillStyle = '#16382B';
  ctx.font = '700 27px "JetBrains Mono", monospace';
  ctx.fillText(EVENT_CONFIG.originCode, CARD_X + INNER_PAD, y + 38);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#857761';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText('TO', CARD_X + CARD_W - INNER_PAD, y + 9);

  ctx.fillStyle = profile.accentHex;
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillText(destinationHeadline, CARD_X + CARD_W - INNER_PAD, y + 38);
  ctx.textAlign = 'left';

  // Dashed route line + Christmas Express train front emblem
  const lineStartX = CARD_X + INNER_PAD + 92;
  const lineEndX = CARD_X + CARD_W - INNER_PAD - 142;
  const lineMidX = (lineStartX + lineEndX) / 2;
  const lineY = y + 28;

  ctx.save();
  ctx.strokeStyle = '#C5B293';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(lineStartX, lineY);
  ctx.lineTo(lineEndX, lineY);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, lineMidX - 7, lineY - 8, 14, 14, 3);
  ctx.fillStyle = profile.accentHex;
  ctx.fill();
  roundRectPath(ctx, lineMidX - 4.5, lineY - 5.5, 9, 4.5, 1.2);
  ctx.fillStyle = '#FAF4E8';
  ctx.fill();
  ctx.fillStyle = '#F5D692';
  ctx.beginPath();
  ctx.arc(lineMidX - 3, lineY + 2.5, 1.3, 0, Math.PI * 2);
  ctx.arc(lineMidX + 3, lineY + 2.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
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
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText(`${data.selectedLocations.length} CHẶNG`, lineMidX, lineY + 20);
    ctx.textAlign = 'left';
  }

  y += 52;
  ctx.strokeStyle = '#E5D8BF';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(CARD_X + INNER_PAD, y);
  ctx.lineTo(CARD_X + CARD_W - INNER_PAD, y);
  ctx.stroke();

  y += 14 + extraGap * 0.6;

  // PASSENGER — auto-fit font size so the FULL name is NEVER truncated!
  const passengerRowY = y;
  ctx.fillStyle = '#857761';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText('PASSENGER', CARD_X + INNER_PAD, y + 8);
  ctx.fillStyle = '#14251E';
  let passengerFontSize = 18;
  ctx.font = `800 ${passengerFontSize}px "Be Vietnam Pro", sans-serif`;
  while (passengerFontSize > 12 && ctx.measureText(displayName).width > CONTENT_W) {
    passengerFontSize -= 0.5;
    ctx.font = `800 ${passengerFontSize}px "Be Vietnam Pro", sans-serif`;
  }
  ctx.fillText(displayName, CARD_X + INNER_PAD, y + 30);

  // Subtle translucent rubber ink stamp (never hides passenger name or PLATFORM)
  if (data.isConfirmed) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.translate(CARD_X + CARD_W - INNER_PAD - 34, passengerRowY + 14);
    ctx.rotate((-11 * Math.PI) / 180);
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.strokeStyle = profile.accentHex;
    ctx.lineWidth = 1.65;
    ctx.setLineDash([3.5, 2.5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, 23.5, 0, Math.PI * 2);
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.fillStyle = profile.accentHex;
    ctx.textAlign = 'center';
    ctx.font = '800 8px "JetBrains Mono", monospace';
    ctx.fillText('CONFIRMED', 0, -1);
    ctx.font = '700 7.6px "JetBrains Mono", monospace';
    ctx.fillText('KEKE 2026', 0, 9.5);
    ctx.restore();
  }

  y += 40 + extraGap * 0.5;

  // DATE / TIME / PLATFORM
  const colW = CONTENT_W / 3;
  ctx.fillStyle = '#857761';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText('DATE', CARD_X + INNER_PAD, y + 8);
  ctx.fillText('TIME', CARD_X + INNER_PAD + colW, y + 8);
  ctx.textAlign = 'right';
  ctx.fillText('PLATFORM', CARD_X + CARD_W - INNER_PAD, y + 8);
  ctx.textAlign = 'left';

  ctx.font = '700 14.5px "JetBrains Mono", monospace';
  ctx.fillStyle = '#14251E';
  ctx.fillText(data.selectedTime.shortDate, CARD_X + INNER_PAD, y + 27);
  ctx.fillStyle = profile.accentHex;
  const safeDisplayTime = clampLines(ctx, displayTime, colW - 8, 1)[0];
  ctx.fillText(safeDisplayTime, CARD_X + INNER_PAD + colW, y + 27);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#164234';
  ctx.fillText(data.selectedTime.gate, CARD_X + CARD_W - INNER_PAD, y + 27);
  ctx.textAlign = 'left';

  y += 40 + extraGap * 0.5;

  // VIP Perk Box
  roundRectPath(ctx, CARD_X + INNER_PAD, y, CONTENT_W, vipBoxH, 11);
  ctx.fillStyle = '#F5EBDA';
  ctx.fill();
  ctx.strokeStyle = '#DFC89B';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#8C6420';
  ctx.font = '700 9px "JetBrains Mono", monospace';
  ctx.fillText('ĐẶC QUYỀN RIÊNG', CARD_X + INNER_PAD + 14, y + 16);

  ctx.fillStyle = '#2A2317';
  ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
  vipLines.forEach((line, idx) => {
    ctx.fillText(line, CARD_X + INNER_PAD + 14, y + 34 + idx * 17);
  });

  y += vipBoxH + 14 + extraGap * 0.7;

  // Itinerary Stops
  ctx.fillStyle = '#857761';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText(
    data.selectedLocations.length > 1 ? 'ITINERARY STOPS' : 'DESTINATION',
    CARD_X + INNER_PAD,
    y + 8
  );
  ctx.fillStyle = '#1A2F26';
  ctx.font = '700 13.5px "Be Vietnam Pro", sans-serif';
  routeLines.forEach((line, idx) => {
    ctx.fillText(line, CARD_X + INNER_PAD, y + 26 + idx * routeLineH);
  });

  y += routeBlockH + 12 + extraGap * 0.6;

  // Subtle divider before Activities
  ctx.strokeStyle = '#E5D8BF';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(CARD_X + INNER_PAD, y);
  ctx.lineTo(CARD_X + CARD_W - INNER_PAD, y);
  ctx.stroke();

  y += 12 + extraGap * 0.5;
  ctx.fillStyle = '#857761';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText(`ACTIVITIES (${chosenActivities.length})`, CARD_X + INNER_PAD, y + 8);

  const pillsStartY = y + 16;
  if (actPills.length > 0) {
    ctx.font = '600 11.5px "Be Vietnam Pro", sans-serif';
    for (const pill of actPills) {
      roundRectPath(ctx, CARD_X + INNER_PAD + pill.x, pillsStartY + pill.y, pill.w, pillH, 11.5);
      ctx.fillStyle = pill.isOverflow ? '#E7D4AE' : '#EFE4CE';
      ctx.fill();
      ctx.fillStyle = pill.isOverflow ? '#7A5417' : '#1E342A';
      ctx.fillText(pill.text, CARD_X + INNER_PAD + pill.x + 10, pillsStartY + pill.y + 15.5);
    }
  } else {
    ctx.fillStyle = '#7D6F5A';
    ctx.font = 'italic 12px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Linh hoạt cùng cả nhóm trên chuyến tàu', CARD_X + INNER_PAD, pillsStartY + 14);
  }

  y = pillsStartY + actRowsH;

  // Optional Wishlist & Note Stationery Card (or subtle editorial collector's footer if blank)
  if (noteBoxH > 0) {
    const noteY = Math.min(y + 12 + extraGap * 0.5, tearY - 12 - noteBoxH);
    roundRectPath(ctx, CARD_X + INNER_PAD, noteY, CONTENT_W, noteBoxH, 11);
    ctx.fillStyle = '#FDF7E8';
    ctx.fill();
    ctx.strokeStyle = '#DFC9A1';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left accent ribbon matching guest color
    ctx.save();
    roundRectPath(ctx, CARD_X + INNER_PAD, noteY, 4.5, noteBoxH, 3);
    ctx.fillStyle = profile.accentHex;
    ctx.fill();
    ctx.restore();

    let ny = noteY + notePadTop + 8;
    if (hasWishlist) {
      ctx.fillStyle = profile.accentHex;
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.fillText('WISHLIST GIÁNG SINH', CARD_X + INNER_PAD + 14, ny);
      ny += 14;
      ctx.fillStyle = '#232018';
      ctx.font = `500 ${noteFontSize}px "Be Vietnam Pro", sans-serif`;
      wishlistLines.forEach((line, idx) => {
        ctx.fillText(line, CARD_X + INNER_PAD + 14, ny + idx * noteLineH);
      });
      ny += Math.max(0, wishlistLines.length - 1) * noteLineH;
    }

    if (hasWishlist && hasNote) {
      ctx.save();
      ctx.strokeStyle = '#DEC9A2';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(CARD_X + INNER_PAD + 14, ny + 9);
      ctx.lineTo(CARD_X + CARD_W - INNER_PAD - 14, ny + 9);
      ctx.stroke();
      ctx.restore();
      ny += 22;
    }

    if (hasNote) {
      ctx.fillStyle = '#7D6947';
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.fillText('LỜI NHẮN GỬI NHÓM KEKE', CARD_X + INNER_PAD + 14, ny);
      ny += 14;
      ctx.fillStyle = '#2B3932';
      ctx.font = `italic 400 ${noteFontSize}px "Be Vietnam Pro", sans-serif`;
      noteLines.forEach((line, idx) => {
        ctx.fillText(line, CARD_X + INNER_PAD + 14, ny + idx * noteLineH);
      });
    }
  } else {
    // Understated railway-stationery imprint so light tickets have balanced visual weight
    const imprintY = tearY - 26;
    ctx.save();
    ctx.strokeStyle = '#E5D8BF';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(CARD_X + INNER_PAD, imprintY - 12);
    ctx.lineTo(CARD_X + CARD_W - INNER_PAD, imprintY - 12);
    ctx.stroke();
    ctx.fillStyle = '#9A8B73';
    ctx.font = 'italic 11px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'Merry Christmas · Hẹn gặp nhau trên chuyến tàu Giáng Sinh Nhóm Keke 2026',
      CARD_X + CARD_W / 2,
      imprintY + 5
    );
    ctx.restore();
  }

  // =========================================================================
  // 4. PERFORATED TEAR LINE (FIXED AT tearY = 622 ON EVERY TICKET)
  // =========================================================================
  ctx.save();
  ctx.strokeStyle = '#CBB794';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(CARD_X + 18, tearY);
  ctx.lineTo(CARD_X + CARD_W - 18, tearY);
  ctx.stroke();
  ctx.restore();

  // =========================================================================
  // 5. LOWER STUB (FIXED HEIGHT = 322px, QR ALWAYS ANCHORED AT qrY = 836)
  // =========================================================================
  const p = chosenPreset;
  // Vertically center mission boxes nicely in the upper stub zone when there's spare room
  const missionSpare = Math.max(0, availMissionH - totalMissionsH);
  let sy = stubMissionsTop + Math.min(10, missionSpare / 2);

  if (missionBoxH > 0) {
    roundRectPath(ctx, CARD_X + INNER_PAD, sy, CONTENT_W, missionBoxH, 9);
    ctx.fillStyle = '#FAF4E8';
    ctx.fill();
    ctx.save();
    ctx.strokeStyle = '#C7A974';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#8C6420';
    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.fillText('THỬ THÁCH CÁ NHÂN', CARD_X + INNER_PAD + 12, sy + p.labelH - 3);

    ctx.fillStyle = '#1B2B23';
    ctx.font = `500 ${p.fontSize}px "Be Vietnam Pro", sans-serif`;
    const firstTextY = sy + p.labelH + p.lineH - 2;
    missionLines.forEach((line, idx) => {
      ctx.fillText(line, CARD_X + INNER_PAD + 12, firstTextY + idx * p.lineH);
    });

    if (bonusLines.length > 0) {
      const bStart = firstTextY + missionLines.length * p.lineH + p.bonusGap;
      bonusLines.forEach((line, idx) => {
        ctx.fillText(line, CARD_X + INNER_PAD + 12, bStart + idx * p.lineH);
      });
    }
    sy += missionBoxH + p.boxGap;
  }

  if (secretBoxH > 0) {
    roundRectPath(ctx, CARD_X + INNER_PAD, sy, CONTENT_W, secretBoxH, 9);
    ctx.fillStyle = '#FDF7EC';
    ctx.fill();
    ctx.save();
    ctx.strokeStyle = profile.accentHex;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = profile.accentHex;
    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.fillText('THỬ THÁCH BÍ MẬT #3 · ĐÃ MỞ KHÓA', CARD_X + INNER_PAD + 12, sy + p.labelH - 3);

    ctx.fillStyle = '#1B2B23';
    ctx.font = `600 ${p.fontSize}px "Be Vietnam Pro", sans-serif`;
    const firstTextY = sy + p.labelH + p.lineH - 2;
    secretLines.forEach((line, idx) => {
      ctx.fillText(line, CARD_X + INNER_PAD + 12, firstTextY + idx * p.lineH);
    });
    sy += secretBoxH + p.boxGap;
  }

  if (groupBoxH > 0) {
    roundRectPath(ctx, CARD_X + INNER_PAD, sy, CONTENT_W, groupBoxH, 9);
    ctx.fillStyle = '#EFE3CC';
    ctx.fill();
    ctx.save();
    ctx.strokeStyle = '#B7A17A';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#164234';
    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.fillText('THỬ THÁCH CẢ NHÓM KEKE', CARD_X + INNER_PAD + 12, sy + p.labelH - 3);

    ctx.fillStyle = '#1B2B23';
    ctx.font = `500 ${p.fontSize}px "Be Vietnam Pro", sans-serif`;
    const firstTextY = sy + p.labelH + p.lineH - 2;
    groupLines.forEach((line, idx) => {
      ctx.fillText(line, CARD_X + INNER_PAD + 12, firstTextY + idx * p.lineH);
    });
  }

  // Bottom Status + Dress Code + Booking Code (left) & Real Scannable Memory QR (right)
  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  const statusW = Math.ceil(ctx.measureText(statusInfo.label).width + 18);
  roundRectPath(ctx, CARD_X + INNER_PAD, qrY + 4, statusW, 21, 5);
  ctx.fillStyle = statusInfo.bg;
  ctx.fill();
  ctx.fillStyle = '#FAF4E8';
  ctx.fillText(statusInfo.label, CARD_X + INNER_PAD + 9, qrY + 18);

  // Dress code swatches
  DRESS_CODE.forEach((c, idx) => {
    const cx = CARD_X + INNER_PAD + 7 + idx * 20;
    const cy = qrY + 42;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.2, 0, Math.PI * 2);
    ctx.fillStyle = c.hex;
    ctx.fill();
    ctx.strokeStyle = c.border ?? 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  const qrLabel = data.guestProfile?.tabLabel ?? (data.passengerName.trim() || 'Nhóm Keke');
  ctx.fillStyle = '#5B4F3E';
  ctx.font = '700 10.5px "JetBrains Mono", monospace';
  ctx.fillText(data.bookingCode, CARD_X + INNER_PAD, qrY + 68);
  ctx.fillStyle = '#7B694C';
  ctx.font = '600 9.2px "JetBrains Mono", monospace';
  ctx.fillText(`QUÉT QR · KỶ NIỆM ${qrLabel.toUpperCase()}`, CARD_X + INNER_PAD, qrY + 85);

  // Real scannable QR code on crisp white rounded card (always fixed at qrX, qrY)
  const memoryQrUrl = buildMemberMemoryUrl(data.passengerName, data.guestProfile);
  const qrMatrix = createQrMatrix(memoryQrUrl);
  const qrPad = 7;
  const qrInnerSize = qrOuterSize - qrPad * 2;
  const qrX = CARD_X + CARD_W - INNER_PAD - qrOuterSize;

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

  // Crisp dark punched semicircular ticket notches harmonized with the tonal deep-velvet backdrop
  ctx.fillStyle = velvet.notch;
  ctx.beginPath();
  ctx.arc(CARD_X, tearY, 13, 0, Math.PI * 2);
  ctx.arc(CARD_X + CARD_W, tearY, 13, 0, Math.PI * 2);
  ctx.fill();

  // Subtle festive caption below ticket
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(216, 177, 98, 0.78)';
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText('XMAS EXPRESS 2026 · NHÓM KEKE', CANVAS_W / 2, CANVAS_H - 22);

  return canvas.toDataURL('image/png', 1.0);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawChristmasBell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tiltRad: number,
  goldGrad: CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltRad);
  ctx.scale(scale, scale);

  // Bell clapper peeking at bottom
  ctx.fillStyle = '#B8893A';
  ctx.beginPath();
  ctx.arc(0, 44, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Bell silhouette (classic curved Christmas brass bell)
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(18, -34, 24, -14, 27, 8);
  ctx.bezierCurveTo(29, 24, 37, 32, 40, 36);
  ctx.quadraticCurveTo(0, 44, -40, 36);
  ctx.bezierCurveTo(-37, 32, -29, 24, -27, 8);
  ctx.bezierCurveTo(-24, -14, -18, -34, 0, -34);
  ctx.closePath();
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.strokeStyle = '#FCE6A6';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Subtle embossed highlight band near rim
  ctx.beginPath();
  ctx.moveTo(-27, 22);
  ctx.quadraticCurveTo(0, 29, 27, 22);
  ctx.strokeStyle = 'rgba(255, 246, 214, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Soft vertical specular sheen on left bell curve
  ctx.beginPath();
  ctx.moveTo(-12, -22);
  ctx.quadraticCurveTo(-18, 0, -21, 18);
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.42)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Top crown loop
  ctx.beginPath();
  ctx.arc(0, -38, 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#F5D692';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.restore();
}

function drawHollyLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(12, -12, 26, -6);
  ctx.quadraticCurveTo(32, -12, 44, 0);
  ctx.quadraticCurveTo(32, 12, 26, 6);
  ctx.quadraticCurveTo(12, 12, 0, 0);
  ctx.closePath();
  ctx.fillStyle = '#1E523D';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 214, 146, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Center leaf vein
  ctx.beginPath();
  ctx.moveTo(3, 0);
  ctx.lineTo(38, 0);
  ctx.strokeStyle = 'rgba(245, 214, 146, 0.48)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  ctx.restore();
}

/**
 * Renders the universal shared BACK side for duplex 2-sided printing.
 * Exact 1:1 pixel dimensions with print front (1860 × 3000 px at 3x) so all 6 tickets
 * pair effortlessly without front/back mismatch at the print shop.
 */
export async function renderBoardingPassBackPng(): Promise<string> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const SCALE = TICKET_PRINT_SPEC.printScale; // 3x => 1860 × 3000 px
  const CANVAS_W = TICKET_PRINT_SPEC.logicalWidth; // 620
  const CANVAS_H = TICKET_PRINT_SPEC.logicalHeight; // 1000
  const CX = CANVAS_W / 2; // 310

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W * SCALE;
  canvas.height = CANVAS_H * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unsupported');
  ctx.scale(SCALE, SCALE);

  // 1. Deep Christmas Pine Velvet Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bgGrad.addColorStop(0, '#12291F');
  bgGrad.addColorStop(0.5, '#0B1B14');
  bgGrad.addColorStop(1, '#07120D');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Warm ambient champagne halo centered behind the bell medallion
  const halo = ctx.createRadialGradient(CX, 445, 16, CX, 445, 340);
  halo.addColorStop(0, 'rgba(216, 177, 98, 0.16)');
  halo.addColorStop(0.55, 'rgba(216, 177, 98, 0.04)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Ultra-subtle dark velvet grain
  ctx.save();
  for (let i = 0; i < 380; i++) {
    const gx = (i * 211 + 19) % CANVAS_W;
    const gy = (i * 389 + 47) % CANVAS_H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 214, 146, 0.025)' : 'rgba(0, 0, 0, 0.06)';
    ctx.fillRect(gx, gy, 1.2, 1.2);
  }
  ctx.restore();

  // 2. Double Brass-Gold Hairline Border Frame (aligns with front's 14px outer frame)
  ctx.save();
  roundRectPath(ctx, 14, 14, CANVAS_W - 28, CANVAS_H - 28, 16);
  ctx.strokeStyle = 'rgba(216, 177, 98, 0.34)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  roundRectPath(ctx, 28, 28, CANVAS_W - 56, CANVAS_H - 56, 12);
  ctx.strokeStyle = 'rgba(216, 177, 98, 0.18)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Four delicate brass corner stars inside inner frame
  ctx.fillStyle = 'rgba(245, 214, 146, 0.58)';
  const cornerInset = 44;
  drawFourPointStar(ctx, cornerInset, cornerInset, 6.5, 2);
  drawFourPointStar(ctx, CANVAS_W - cornerInset, cornerInset, 6.5, 2);
  drawFourPointStar(ctx, cornerInset, CANVAS_H - cornerInset, 6.5, 2);
  drawFourPointStar(ctx, CANVAS_W - cornerInset, CANVAS_H - cornerInset, 6.5, 2);
  ctx.restore();

  // 3. Top Header Crest Line
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(245, 214, 146, 0.78)';
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText('X M A S   E X P R E S S   ·   E S T .   2 0 2 6', CX, 150);

  // Thin editorial divider with tiny diamond
  const divGradTop = ctx.createLinearGradient(CX - 130, 0, CX + 130, 0);
  divGradTop.addColorStop(0, 'rgba(216, 177, 98, 0)');
  divGradTop.addColorStop(0.5, 'rgba(216, 177, 98, 0.5)');
  divGradTop.addColorStop(1, 'rgba(216, 177, 98, 0)');
  ctx.strokeStyle = divGradTop;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(CX - 130, 174);
  ctx.lineTo(CX + 130, 174);
  ctx.stroke();
  ctx.fillStyle = '#D8B162';
  drawFourPointStar(ctx, CX, 174, 4.5, 1.8);
  ctx.restore();

  // 4. Centerpiece Golden Medallion + Twin Christmas Bells & Holly Crest
  const MED_Y = 425;
  ctx.save();
  // Outer thin gold ring
  ctx.beginPath();
  ctx.arc(CX, MED_Y, 114, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(216, 177, 98, 0.42)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Inner dashed filigree ring
  ctx.beginPath();
  ctx.arc(CX, MED_Y, 102, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245, 214, 146, 0.28)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Soft warm gold gradient for bells
  const bellGrad = ctx.createLinearGradient(-40, -35, 42, 42);
  bellGrad.addColorStop(0, '#FCE7A8');
  bellGrad.addColorStop(0.45, '#DFB460');
  bellGrad.addColorStop(1, '#9E7128');

  // Holly leaves behind top of bells
  drawHollyLeaf(ctx, CX - 6, MED_Y - 40, (-152 * Math.PI) / 180, 1.05);
  drawHollyLeaf(ctx, CX + 6, MED_Y - 40, (-28 * Math.PI) / 180, 1.05);

  // Twin tilted Christmas brass bells
  drawChristmasBell(ctx, CX - 26, MED_Y + 8, 0.96, (21 * Math.PI) / 180, bellGrad);
  drawChristmasBell(ctx, CX + 26, MED_Y + 8, 0.96, (-21 * Math.PI) / 180, bellGrad);

  // Ribbon bow knot & ruby holly berries at the crown
  ctx.fillStyle = '#9E2A2B';
  ctx.beginPath();
  ctx.arc(CX - 7, MED_Y - 38, 4.2, 0, Math.PI * 2);
  ctx.arc(CX + 7, MED_Y - 38, 4.2, 0, Math.PI * 2);
  ctx.arc(CX, MED_Y - 45, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 232, 224, 0.65)';
  ctx.beginPath();
  ctx.arc(CX - 8.2, MED_Y - 39.2, 1.1, 0, Math.PI * 2);
  ctx.arc(CX + 5.8, MED_Y - 39.2, 1.1, 0, Math.PI * 2);
  ctx.arc(CX - 1.2, MED_Y - 46.2, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Four tiny accent stars floating delicately around the medallion
  ctx.fillStyle = 'rgba(245, 214, 146, 0.65)';
  drawFourPointStar(ctx, CX - 134, MED_Y - 42, 5.5, 1.7);
  drawFourPointStar(ctx, CX + 134, MED_Y - 42, 5.5, 1.7);
  drawFourPointStar(ctx, CX - 118, MED_Y + 68, 4.2, 1.4);
  drawFourPointStar(ctx, CX + 118, MED_Y + 68, 4.2, 1.4);
  ctx.restore();

  // 5. Stately Title & Keepsake Note Below Medallion
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5D692';
  ctx.font = '700 36px "Playfair Display", Georgia, serif';
  ctx.fillText(EVENT_CONFIG.hostName.toUpperCase(), CX, 616);

  ctx.fillStyle = 'rgba(216, 177, 98, 0.85)';
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillText('G I Á N G   S I N H   2 0 2 6', CX, 648);

  ctx.fillStyle = 'rgba(250, 244, 232, 0.72)';
  ctx.font = 'italic 13.5px "Playfair Display", Georgia, serif';
  ctx.fillText('“Chuyến tàu lưu giữ một mùa đông thật ấm áp bên nhau.”', CX, 692);
  ctx.restore();

  // 6. Bottom Footer Seal
  ctx.save();
  ctx.textAlign = 'center';
  const divGradBot = ctx.createLinearGradient(CX - 110, 0, CX + 110, 0);
  divGradBot.addColorStop(0, 'rgba(216, 177, 98, 0)');
  divGradBot.addColorStop(0.5, 'rgba(216, 177, 98, 0.45)');
  divGradBot.addColorStop(1, 'rgba(216, 177, 98, 0)');
  ctx.strokeStyle = divGradBot;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(CX - 110, 822);
  ctx.lineTo(CX + 110, 822);
  ctx.stroke();
  ctx.fillStyle = '#D8B162';
  drawFourPointStar(ctx, CX, 822, 4, 1.5);

  ctx.fillStyle = 'rgba(216, 177, 98, 0.78)';
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText('HÀ NỘI · FIRST CLASS SOUVENIR', CX, 856);
  ctx.fillStyle = 'rgba(216, 177, 98, 0.48)';
  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillText('TRAIN KEKE-26 · MERRY CHRISTMAS', CX, 878);
  ctx.restore();

  return canvas.toDataURL('image/png', 1.0);
}
