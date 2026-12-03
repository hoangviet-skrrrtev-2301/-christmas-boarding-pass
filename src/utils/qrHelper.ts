import QRCode from 'qrcode';
import { GuestProfile } from '../data/eventData';

const PRODUCTION_ORIGIN = 'https://christmas-boarding-pass.vercel.app';

export function buildMemberMemoryUrl(
  passengerName: string,
  guestProfile: GuestProfile | null
): string {
  let origin = PRODUCTION_ORIGIN;
  if (typeof window !== 'undefined' && window.location.origin) {
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    origin = isLocal ? PRODUCTION_ORIGIN : window.location.origin;
  }

  const slugOrName = guestProfile?.slug || passengerName.trim();
  if (!slugOrName) {
    return `${origin}/?memory=all#memory-wall`;
  }
  return `${origin}/?memory=${encodeURIComponent(slugOrName)}#memory-wall`;
}

export interface QrMatrix {
  size: number;
  isDark: (row: number, col: number) => boolean;
}

export function createQrMatrix(text: string): QrMatrix {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  return {
    size,
    isDark: (row: number, col: number) => Boolean(data[row * size + col]),
  };
}
