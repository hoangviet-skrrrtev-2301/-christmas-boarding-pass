import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ExternalLink, MapPin, Navigation, X } from 'lucide-react';
import { LocationOption } from '../data/eventData';

interface LocationDetailModalProps {
  location: LocationOption;
  onClose: () => void;
}

export function LocationDetailModal({ location, onClose }: LocationDetailModalProps) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  useEffect(() => {
    setMapLoaded(false);
    setCopiedAddr(false);
  }, [location.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const hasConcreteAddress =
    Boolean(location.address) &&
    !location.isPlaceholder &&
    !location.address?.startsWith('Đang ');

  const searchQuery = hasConcreteAddress
    ? `${location.name}, ${location.address}`
    : location.name;

  // Use maps.google.com embed (more reliable on iOS Safari / Android Chrome than www.google.com)
  const embedSrc =
    location.mapEmbedUrl ||
    (hasConcreteAddress
      ? `https://maps.google.com/maps?q=${encodeURIComponent(searchQuery)}&hl=vi&z=16&output=embed`
      : null);

  // Official Google Maps Universal Link — reliably launches native Google Maps App on iOS & Android
  const nativeMapsAppHref = hasConcreteAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`
    : location.mapUrl || null;

  const directionsHref = hasConcreteAddress
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(searchQuery)}`
    : null;

  const handleCopyAddress = async () => {
    const text = hasConcreteAddress
      ? `${location.name} — ${location.address}`
      : location.name;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 px-4 py-5 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D8B162]/30 bg-[#0F2019] text-[#FAF4E8] shadow-2xl"
      >
        {location.imageUrl && (
          <div className="relative h-44 w-full overflow-hidden bg-black/30">
            <img
              src={location.imageUrl}
              alt={location.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
                ĐỊA ĐIỂM · {location.code}
              </span>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8] sm:text-2xl">
                {location.name}
              </h3>
              <p className="mt-1 text-xs text-[#9BB4A7]">{location.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bản đồ"
              className="shrink-0 rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
            <div className="min-w-0 space-y-1">
              <p className="leading-relaxed text-[#D8E5DE]">
                <span className="text-[#8AA698]">Địa chỉ: </span>
                {location.address || 'Chưa cập nhật'}
              </p>
              {location.budget && (
                <p className="text-[#D8E5DE]">
                  <span className="text-[#8AA698]">Chi phí dự kiến: </span>
                  {location.budget} / người
                </p>
              )}
            </div>

            {hasConcreteAddress && (
              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-[#D8E5DE] transition hover:border-[#D8B162]/50 hover:text-white"
              >
                {copiedAddr ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-300" />
                    <span className="text-emerald-300">Đã copy</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Embedded Google Map Preview — eager load avoids iOS Safari blank lazy iframe inside modals */}
          <div className="relative mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#091410]">
            {embedSrc ? (
              <>
                {!mapLoaded && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#091410] px-4 text-center">
                    <MapPin className="h-5 w-5 animate-pulse text-[#D8B162]" />
                    <span className="text-xs text-[#9BB4A7]">Đang tải bản đồ...</span>
                  </div>
                )}
                <iframe
                  key={embedSrc}
                  title={`Bản đồ ${location.name}`}
                  src={embedSrc}
                  onLoad={() => setMapLoaded(true)}
                  className="block h-60 w-full border-0 sm:h-64"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </>
            ) : (
              <div className="flex h-36 items-center justify-center px-4 text-center text-xs text-[#7E998B]">
                Bản đồ sẽ hiển thị trực tiếp tại đây ngay khi cập nhật địa chỉ quán cụ thể.
              </div>
            )}
          </div>

          {/* Mobile-friendly action row: TikTok + Google Share + Directions + native Google Maps App */}
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            {location.tiktokUrl && (
              <a
                href={location.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-pink-400/35 bg-pink-500/12 px-3.5 py-2 text-xs font-semibold text-pink-200 transition hover:bg-pink-500/22"
              >
                <span>Xem TikTok</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {location.mapUrl && location.mapUrl !== nativeMapsAppHref && (
              <a
                href={location.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#D8E5DE] transition hover:border-white/30 hover:text-white"
              >
                <span>Link quán</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {directionsHref && (
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D8B162]/45 bg-[#D8B162]/12 px-3.5 py-2 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/22"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Chỉ đường</span>
              </a>
            )}
            {nativeMapsAppHref && (
              <a
                href={nativeMapsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] transition hover:bg-[#E7C378]"
              >
                <span>Mở Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
