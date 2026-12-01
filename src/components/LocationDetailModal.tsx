import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import { LocationOption } from '../data/eventData';

interface LocationDetailModalProps {
  location: LocationOption;
  onClose: () => void;
}

export function LocationDetailModal({ location, onClose }: LocationDetailModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const hasConcreteAddress =
    Boolean(location.address) && !location.address?.startsWith('Đang chờ');

  const embedSrc =
    location.mapEmbedUrl ||
    (hasConcreteAddress && location.address
      ? `https://www.google.com/maps?q=${encodeURIComponent(location.address)}&output=embed`
      : null);

  const externalMapHref =
    location.mapUrl ||
    (hasConcreteAddress && location.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.address)}`
      : null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-[#0F2019] text-[#FAF4E8] shadow-2xl"
      >
        {/* Optional Venue Photo */}
        {location.imageUrl && (
          <div className="relative h-48 w-full overflow-hidden bg-black/30">
            <img
              src={location.imageUrl}
              alt={location.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
                ĐỊA ĐIỂM · {location.code}
              </span>
              <h3 className="mt-1 font-serif text-2xl font-bold text-[#FAF4E8]">
                {location.name}
              </h3>
              <p className="mt-1 text-xs text-[#9BB4A7]">{location.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng popup"
              className="rounded-lg border border-white/10 p-1.5 text-[#9BB4A7] transition hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
            <p className="text-[#D8E5DE]">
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

          {/* Embedded Google Map Preview */}
          <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#091410]">
            {embedSrc ? (
              <iframe
                title={`Bản đồ ${location.name}`}
                src={embedSrc}
                className="h-56 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex h-36 items-center justify-center px-4 text-center text-xs text-[#7E998B]">
                Bản đồ sẽ hiển thị trực tiếp tại đây ngay khi cập nhật địa chỉ quán cụ thể.
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-end gap-2.5">
            {externalMapHref && (
              <a
                href={externalMapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] transition hover:bg-[#E7C378]"
              >
                <span>Mở Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[#D8E5DE] transition hover:bg-white/10"
            >
              Đóng
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
