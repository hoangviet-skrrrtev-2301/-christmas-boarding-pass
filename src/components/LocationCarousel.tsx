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
 * Zero-rerender 60fps GPU-accelerated infinite-loop multi-column carousel (2 rows per column).
 * Finger drag writes directly to trackRef.style.transform for native-app touch smoothness,
 * while seamless cloned edges loop infinitely in both directions.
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

  const trackColumns = useMemo(() => {
    if (!canLoop) return columns.map((items, i) => ({ key: `col-${i}`, items }));
    return [
      { key: 'clone-prev', items: columns[totalCols - 1] },
      ...columns.map((items, i) => ({ key: `col-${i}`, items })),
      { key: 'clone-next-0', items: columns[0] },
      { key: 'clone-next-1', items: columns[1 % totalCols] },
    ];
  }, [canLoop, columns, totalCols]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);

  const [trackIdx, setTrackIdx] = useState(canLoop ? 1 : 0);
  const [animate, setAnimate] = useState(true);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragAxisRef = useRef<'x' | 'y' | null>(null);
  const dragDeltaRef = useRef(0);
  const didDragRef = useRef(false);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      const next = el.clientWidth;
      setViewportWidth((prev) => (prev === next ? prev : next));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isWide = viewportWidth >= 520;
  const safeViewportW =
    viewportWidth > 0 ? Math.min(viewportWidth, window.innerWidth - 24) : 0;
  const colWidth =
    safeViewportW > 0
      ? isWide
        ? Math.floor((safeViewportW - COL_GAP) * 0.475)
        : Math.floor(safeViewportW * 0.85)
      : 260;
  const stepPx = colWidth + COL_GAP;
  const baseTranslateX = -(trackIdx * stepPx);

  const activeLogicalCol = canLoop
    ? (trackIdx - 1 + totalCols * 4) % totalCols
    : 0;

  const slideTo = (nextTrackIdx: number) => {
    if (!canLoop) return;
    setAnimate(true);
    setTrackIdx(nextTrackIdx);
  };

  const handlePrev = () => {
    if (!canLoop) return;
    if (trackIdx <= 0) {
      setAnimate(false);
      setTrackIdx(totalCols);
      return;
    }
    slideTo(trackIdx - 1);
  };

  const handleNext = () => {
    if (!canLoop) return;
    if (trackIdx >= totalCols + 1) {
      setAnimate(false);
      setTrackIdx(1);
      return;
    }
    slideTo(trackIdx + 1);
  };

  const handleJumpToCol = (logicalIdx: number) => {
    if (!canLoop) return;
    slideTo(logicalIdx + 1);
  };

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== trackRef.current || e.propertyName !== 'transform') return;
    if (!canLoop) return;

    if (trackIdx >= totalCols + 1) {
      setAnimate(false);
      setTrackIdx(1);
    } else if (trackIdx <= 0) {
      setAnimate(false);
      setTrackIdx(totalCols);
    }
  };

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

  // Direct DOM transform during touch drag -> 0 React re-renders per frame!
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canLoop) return;
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
    dragAxisRef.current = null;
    dragDeltaRef.current = 0;
    didDragRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canLoop || !touchStartRef.current || !trackRef.current) return;
    const t = e.touches[0];
    if (!t) return;

    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (dragAxisRef.current === null && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) {
      dragAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (dragAxisRef.current === 'x') {
      didDragRef.current = true;
      dragDeltaRef.current = dx;
      trackRef.current.style.transition = 'none';
      trackRef.current.style.transform = `translate3d(${baseTranslateX + dx}px, 0, 0)`;
    }
  };

  const handleTouchEnd = () => {
    if (!canLoop || !touchStartRef.current) return;
    const dx = dragDeltaRef.current;
    touchStartRef.current = null;
    dragAxisRef.current = null;
    dragDeltaRef.current = 0;

    if (trackRef.current) {
      trackRef.current.style.transition =
        'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
    }

    const threshold = Math.min(54, colWidth * 0.18);
    if (dx < -threshold) {
      handleNext();
    } else if (dx > threshold) {
      handlePrev();
    } else if (trackRef.current) {
      // Snap back smoothly to current column
      trackRef.current.style.transform = `translate3d(${baseTranslateX}px, 0, 0)`;
    }

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 70);
  };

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
        className={`flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border text-left transition-colors duration-200 ${
          active
            ? 'border-[#D8B162] bg-[#142D22] ring-1 ring-[#D8B162]/30'
            : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
        }`}
      >
        {loc.imageUrl && (
          <img
            src={loc.imageUrl}
            alt={loc.name}
            loading="lazy"
            decoding="async"
            className="h-24 w-full object-cover"
          />
        )}

        <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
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
              className="inline-flex min-h-[28px] items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[#D8B162] transition hover:bg-[#D8B162]/15"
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
    <div className="relative w-full min-w-0">
      <div
        ref={viewportRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full min-w-0 overflow-hidden touch-pan-y"
      >
        <div
          ref={trackRef}
          onTransitionEnd={handleTransitionEnd}
          style={{
            display: 'flex',
            gap: `${COL_GAP}px`,
            transform: `translate3d(${baseTranslateX}px, 0, 0)`,
            transition: animate
              ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
            willChange: 'transform',
          }}
        >
          {trackColumns.map((col) => (
            <div
              key={col.key}
              style={{ width: `${colWidth}px`, flex: `0 0 ${colWidth}px` }}
              className="grid grid-rows-2 gap-2.5 sm:gap-3"
            >
              {col.items.map((loc) => renderCard(loc))}
            </div>
          ))}
        </div>

        {canLoop && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#0A1612] via-[#0A1612]/60 to-transparent"
          />
        )}
      </div>

      {canLoop && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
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
            <span className="ml-1.5 truncate font-mono text-[10px] text-[#7D9B8C]">
              Lướt ngang ({locations.length} điểm)
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Địa điểm trước"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D8E5DE] transition hover:border-[#D8B162]/60 hover:text-white active:scale-95 sm:h-8 sm:w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Địa điểm tiếp theo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D8E5DE] transition hover:border-[#D8B162]/60 hover:text-white active:scale-95 sm:h-8 sm:w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
