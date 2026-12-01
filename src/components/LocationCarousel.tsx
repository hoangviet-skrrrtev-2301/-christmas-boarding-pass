import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { LocationOption } from '../data/eventData';

interface LocationCarouselProps {
  locations: LocationOption[];
  selectedLocationIds: string[];
  onToggleLocation: (id: string) => void;
  onOpenMap: (loc: LocationOption) => void;
}

const COL_GAP = 12;

/**
 * Silky GPU-accelerated infinite-loop multi-column carousel (2 rows per column).
 * Supports live thumb-following horizontal drag on touchscreens, smooth spring-like
 * cubic-bezier sliding, and seamless infinite looping for any number of locations (6, 9, 12+).
 */
export function LocationCarousel({
  locations,
  selectedLocationIds,
  onToggleLocation,
  onOpenMap,
}: LocationCarouselProps) {
  const columns = useMemo<LocationOption[][]>(() => {
    const cols: LocationOption[][] = [];
    for (let i = 0; i < locations.length; i += 2) {
      cols.push(locations.slice(i, i + 2));
    }
    return cols;
  }, [locations]);

  const totalCols = columns.length;
  const canLoop = totalCols > 1;

  // Cloned track for seamless infinite wrap: [last, ...all, first, second]
  const trackColumns = useMemo(() => {
    if (!canLoop) return columns.map((items, i) => ({ key: `col-${i}`, items }));
    return [
      { key: `clone-prev`, items: columns[totalCols - 1] },
      ...columns.map((items, i) => ({ key: `col-${i}`, items })),
      { key: `clone-next-0`, items: columns[0] },
      { key: `clone-next-1`, items: columns[1 % totalCols] },
    ];
  }, [canLoop, columns, totalCols]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);

  // trackIdx = 1 maps to logical column 0 when canLoop is true
  const [trackIdx, setTrackIdx] = useState(canLoop ? 1 : 0);
  const [animate, setAnimate] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragAxisRef = useRef<'x' | 'y' | null>(null);
  const didDragRef = useRef(false);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => setViewportWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Desktop (>= 520px container): 2 columns + peek of 3rd; Mobile: 1 column + peek of 2nd
  const isWide = viewportWidth >= 520;
  const colWidth =
    viewportWidth > 0
      ? isWide
        ? Math.floor((viewportWidth - COL_GAP) * 0.475)
        : Math.floor(viewportWidth * 0.84)
      : 280;
  const stepPx = colWidth + COL_GAP;

  // Logical active column index (0 .. totalCols - 1) for dots
  const activeLogicalCol = canLoop
    ? (trackIdx - 1 + totalCols * 4) % totalCols
    : 0;

  const slideTo = (nextTrackIdx: number) => {
    if (!canLoop) return;
    setAnimate(true);
    isAnimatingRef.current = true;
    setTrackIdx(nextTrackIdx);
  };

  const handlePrev = () => {
    if (!canLoop) return;
    if (trackIdx <= 0) return;
    slideTo(trackIdx - 1);
  };

  const handleNext = () => {
    if (!canLoop) return;
    if (trackIdx >= totalCols + 1) return;
    slideTo(trackIdx + 1);
  };

  const handleJumpToCol = (logicalIdx: number) => {
    if (!canLoop) return;
    slideTo(logicalIdx + 1);
  };

  const handleTransitionEnd = () => {
    isAnimatingRef.current = false;
    if (!canLoop) return;

    if (trackIdx >= totalCols + 1) {
      setAnimate(false);
      setTrackIdx(1);
    } else if (trackIdx <= 0) {
      setAnimate(false);
      setTrackIdx(totalCols);
    }
  };

  // Re-enable smooth animation on the next frame after an invisible loop snap
  useEffect(() => {
    if (!animate) {
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setAnimate(true);
        });
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [animate]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canLoop) return;
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
    dragAxisRef.current = null;
    didDragRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canLoop || !touchStartRef.current) return;
    const t = e.touches[0];
    if (!t) return;

    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (dragAxisRef.current === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      dragAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (dragAxisRef.current === 'x') {
      didDragRef.current = true;
      setAnimate(false);
      setDragOffset(dx);
    }
  };

  const handleTouchEnd = () => {
    if (!canLoop || !touchStartRef.current) return;
    const dx = dragOffset;
    touchStartRef.current = null;
    dragAxisRef.current = null;

    setDragOffset(0);
    setAnimate(true);

    const threshold = Math.min(64, colWidth * 0.22);
    if (dx < -threshold) {
      handleNext();
    } else if (dx > threshold) {
      handlePrev();
    }

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  };

  const translateX = -(trackIdx * stepPx) + dragOffset;

  const renderCard = (loc: LocationOption) => {
    const orderIndex = selectedLocationIds.indexOf(loc.id);
    const active = orderIndex !== -1;

    return (
      <div
        key={loc.id}
        role="button"
        tabIndex={0}
        onClick={() => {
          if (didDragRef.current) return;
          onToggleLocation(loc.id);
        }}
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
              <p className="mt-2 truncate text-[11px] text-[#B7CCC1]">{loc.address}</p>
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
      {/* Silky Sliding Viewport */}
      <div
        ref={viewportRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden touch-pan-y"
      >
        <div
          onTransitionEnd={handleTransitionEnd}
          style={{
            display: 'flex',
            gap: `${COL_GAP}px`,
            transform: `translate3d(${translateX}px, 0, 0)`,
            transition: animate
              ? 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
            willChange: 'transform',
          }}
        >
          {trackColumns.map((col) => (
            <div
              key={col.key}
              style={{ width: `${colWidth}px`, flex: `0 0 ${colWidth}px` }}
              className="grid grid-rows-2 gap-3"
            >
              {col.items.map((loc) => renderCard(loc))}
            </div>
          ))}
        </div>

        {/* Soft fade mask on peeking right edge */}
        {canLoop && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0A1612] via-[#0A1612]/65 to-transparent"
          />
        )}
      </div>

      {/* Loop Controls + Column Indicator Dots */}
      {canLoop && (
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {columns.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleJumpToCol(idx)}
                aria-label={`Xem cột địa điểm ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeLogicalCol
                    ? 'w-5 bg-[#D8B162]'
                    : 'w-1.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
            <span className="ml-2 font-mono text-[10px] text-[#7D9B8C]">
              Lướt ngang để xem thêm ({locations.length} điểm)
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Địa điểm trước"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D8E5DE] transition hover:border-[#D8B162]/60 hover:text-white active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Địa điểm tiếp theo"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D8E5DE] transition hover:border-[#D8B162]/60 hover:text-white active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
