import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { LocationOption } from '../data/eventData';

interface LocationCarouselProps {
  locations: LocationOption[];
  selectedLocationIds: string[];
  onToggleLocation: (id: string) => void;
  onOpenMap: (loc: LocationOption) => void;
}

/**
 * Horizontal looping multi-column carousel (2 rows per column).
 * Supports unlimited locations (6, 9, 12...) without growing page height:
 * swipe left/right on touchscreens or click arrows to loop seamlessly.
 */
export function LocationCarousel({
  locations,
  selectedLocationIds,
  onToggleLocation,
  onOpenMap,
}: LocationCarouselProps) {
  // Group locations into vertical columns of 2 cards each
  const columns = useMemo<LocationOption[][]>(() => {
    const cols: LocationOption[][] = [];
    for (let i = 0; i < locations.length; i += 2) {
      cols.push(locations.slice(i, i + 2));
    }
    return cols;
  }, [locations]);

  const totalCols = columns.length;
  const [startCol, setStartCol] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  const handlePrev = () => {
    setStartCol((prev) => (prev - 1 + totalCols) % totalCols);
  };

  const handleNext = () => {
    setStartCol((prev) => (prev + 1) % totalCols);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 42) {
      if (delta > 0) handleNext();
      else handlePrev();
    }
  };

  // Build ordered visible columns starting from startCol (loops around cleanly!)
  // Shows 2 columns on desktop (+ subtle peek of 3rd), 1 column + peek of 2nd on mobile
  const orderedColumns = useMemo(() => {
    if (totalCols === 0) return [];
    const list: Array<{ colIndex: number; items: LocationOption[] }> = [];
    for (let offset = 0; offset < totalCols; offset++) {
      const idx = (startCol + offset) % totalCols;
      list.push({ colIndex: idx, items: columns[idx] });
    }
    return list;
  }, [columns, startCol, totalCols]);

  const renderCard = (loc: LocationOption) => {
    const orderIndex = selectedLocationIds.indexOf(loc.id);
    const active = orderIndex !== -1;

    return (
      <div
        key={loc.id}
        role="button"
        tabIndex={0}
        onClick={() => onToggleLocation(loc.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleLocation(loc.id);
          }
        }}
        className={`flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border text-left transition duration-200 ${
          active
            ? 'border-[#D8B162] bg-[#142D22] shadow-lg shadow-black/25 ring-1 ring-[#D8B162]/30'
            : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
        }`}
      >
        {loc.imageUrl && (
          <img src={loc.imageUrl} alt={loc.name} className="h-24 w-full object-cover" />
        )}

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm leading-snug font-bold text-[#FAF4E8]">{loc.name}</h3>
              {active ? (
                <span className="shrink-0 rounded-full bg-[#D8B162] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0A1612]">
                  Chặng {orderIndex + 1}
                </span>
              ) : (
                <span className="shrink-0 font-mono text-[10px] font-semibold text-[#7A9688]">
                  {loc.code}
                </span>
              )}
            </div>

            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#95B0A2]">
              {loc.subtitle}
            </p>

            {loc.address && (
              <p className="mt-2 truncate text-[11px] text-[#B7CCC1]">
                {loc.address}
              </p>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
            <span className="font-mono text-[11px] text-[#7D9B8C]">
              {loc.budget} / người
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenMap(loc);
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[#D8B162] transition hover:bg-[#D8B162]/15"
            >
              <MapPin className="h-3 w-3" />
              <span>Bản đồ</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative">
      {/* Swipeable Looping Viewport with subtle right-edge peek */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden"
      >
        <div className="grid grid-flow-col auto-cols-[84%] gap-3 sm:auto-cols-[calc(46%-6px)]">
          {orderedColumns.map(({ colIndex, items }) => (
            <div key={colIndex} className="grid grid-rows-2 gap-3">
              {items.map((loc) => renderCard(loc))}
            </div>
          ))}
        </div>

        {/* Soft fade mask on the peeking right edge to hint swipe/more options */}
        {totalCols > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0A1612] via-[#0A1612]/65 to-transparent"
          />
        )}
      </div>

      {/* Loop Controls + Column Indicator Dots */}
      {totalCols > 1 && (
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {columns.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStartCol(idx)}
                aria-label={`Xem cột địa điểm ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === startCol
                    ? 'w-5 bg-[#D8B162]'
                    : 'w-1.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
            <span className="ml-2 font-mono text-[10px] text-[#7D9B8C]">
              Lướt hoặc bấm mũi tên để xem thêm ({locations.length} điểm)
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Địa điểm trước"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D8E5DE] transition hover:border-[#D8B162]/60 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Địa điểm tiếp theo"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D8E5DE] transition hover:border-[#D8B162]/60 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
