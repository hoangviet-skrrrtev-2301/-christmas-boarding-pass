import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { LOCATION_CATEGORY_META, LocationOption } from '../data/eventData';

interface LocationCarouselProps {
  locations: LocationOption[];
  selectedLocationIds: string[];
  onToggleLocation: (id: string) => void;
  onOpenMap: (loc: LocationOption) => void;
}

const COL_GAP = 14;

/**
 * Compact 3-row × 1-column infinite-loop horizontal carousel.
 * Features compact card width, smooth GPU-accelerated button & swipe transitions,
 * subtle depth focus on the active column, and seamless infinite looping.
 */
export function LocationCarousel({
  locations,
  selectedLocationIds,
  onToggleLocation,
  onOpenMap,
}: LocationCarouselProps) {
  // Group locations into vertical columns of 3 rows each (3 hàng 1 cột)
  const columns = useMemo<LocationOption[][]>(() => {
    const cols: LocationOption[][] = [];
    for (let i = 0; i < locations.length; i += 3) {
      cols.push(locations.slice(i, i + 3));
    }
    return cols;
  }, [locations]);

  // Compute clear column labels (e.g. "Vui chơi 1", "Vui chơi 2", "Quán ăn", "Quán cà phê")
  const columnLabels = useMemo<string[]>(() => {
    const catTotal = new Map<string, number>();
    for (const col of columns) {
      const cat = col[0]?.category ?? 'play';
      catTotal.set(cat, (catTotal.get(cat) ?? 0) + 1);
    }
    const catSeen = new Map<string, number>();
    return columns.map((col) => {
      const cat = col[0]?.category ?? 'play';
      const base = LOCATION_CATEGORY_META[cat]?.label ?? 'Địa điểm';
      const count = catTotal.get(cat) ?? 1;
      const idx = (catSeen.get(cat) ?? 0) + 1;
      catSeen.set(cat, idx);
      return count > 1 ? `${base} ${idx}` : base;
    });
  }, [columns]);

  const totalCols = columns.length;
  const canLoop = totalCols > 1;

  // Cloned track for seamless infinite wrap: [last, ...all, first, second]
  const trackColumns = useMemo(() => {
    if (!canLoop) {
      return columns.map((items, i) => ({ key: `col-${i}`, logicalIdx: i, items }));
    }
    return [
      { key: 'clone-prev', logicalIdx: totalCols - 1, items: columns[totalCols - 1] },
      ...columns.map((items, i) => ({ key: `col-${i}`, logicalIdx: i, items })),
      { key: 'clone-next-0', logicalIdx: 0, items: columns[0] },
      { key: 'clone-next-1', logicalIdx: 1 % totalCols, items: columns[1 % totalCols] },
    ];
  }, [canLoop, columns, totalCols]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);

  // trackIdx = 1 maps to logical column 0 when canLoop is true
  const [trackIdx, setTrackIdx] = useState(canLoop ? 1 : 0);
  const [instantSnap, setInstantSnap] = useState(false);
  const [dragPx, setDragPx] = useState(0);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragAxisRef = useRef<'x' | 'y' | null>(null);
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

  // Compact card width so options stay sleek and adjacent column peeks cleanly beside it
  const safeViewportW =
    viewportWidth > 0 ? Math.min(viewportWidth, window.innerWidth - 24) : 0;
  const colWidth =
    safeViewportW > 0
      ? safeViewportW >= 500
        ? Math.min(340, Math.floor(safeViewportW * 0.68))
        : Math.min(286, Math.floor(safeViewportW * 0.78))
      : 270;

  const stepPx = colWidth + COL_GAP;
  const targetX = -(trackIdx * stepPx) + dragPx;

  const activeLogicalCol = canLoop
    ? (trackIdx - 1 + totalCols * 4) % totalCols
    : 0;

  const goPrev = () => {
    if (!canLoop) return;
    setInstantSnap(false);
    setTrackIdx((prev) => (prev <= 0 ? totalCols - 1 : prev - 1));
  };

  const goNext = () => {
    if (!canLoop) return;
    setInstantSnap(false);
    setTrackIdx((prev) => (prev >= totalCols + 1 ? 2 : prev + 1));
  };

  const jumpToCol = (logicalIdx: number) => {
    if (!canLoop) return;
    setInstantSnap(false);
    setTrackIdx(logicalIdx + 1);
  };

  const handleSlideComplete = () => {
    if (!canLoop || dragPx !== 0) return;
    if (trackIdx >= totalCols + 1) {
      setInstantSnap(true);
      setTrackIdx(1);
    } else if (trackIdx <= 0) {
      setInstantSnap(true);
      setTrackIdx(totalCols);
    }
  };

  useEffect(() => {
    if (instantSnap) {
      const raf = window.requestAnimationFrame(() => setInstantSnap(false));
      return () => window.cancelAnimationFrame(raf);
    }
  }, [instantSnap]);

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

    if (dragAxisRef.current === null && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) {
      dragAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (dragAxisRef.current === 'x') {
      didDragRef.current = true;
      setInstantSnap(true);
      setDragPx(dx);
    }
  };

  const finishTouch = () => {
    if (!canLoop || !touchStartRef.current) return;
    const dx = dragPx;
    touchStartRef.current = null;
    dragAxisRef.current = null;

    setInstantSnap(false);
    setDragPx(0);

    const threshold = Math.min(48, colWidth * 0.18);
    if (dx < -threshold) {
      goNext();
    } else if (dx > threshold) {
      goPrev();
    }

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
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
            : 'border-white/[0.08] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.045]'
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

        <div className="flex flex-1 flex-col justify-between p-3.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[13.5px] leading-snug font-bold text-[#FAF4E8]">
                {loc.name}
              </h3>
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

            <p className="mt-1 line-clamp-1 text-[11.5px] text-[#95B0A2]">{loc.subtitle}</p>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
            <span className="min-w-0 truncate text-[11px] text-[#B7CCC1]">
              {loc.address || (loc.budget ? `${loc.budget} / người` : '')}
            </span>
            {loc.mapUrl ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenMap(loc);
                }}
                className="inline-flex min-h-[26px] shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[#D8B162] transition hover:bg-[#D8B162]/15"
              >
                <MapPin className="h-3 w-3" />
                <span>Bản đồ</span>
              </button>
            ) : (
              <span className="shrink-0 font-mono text-[10px] text-[#7A9688]">Giữ chỗ</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full min-w-0">
      {/* Category / Column Quick Jump Pills */}
      {canLoop && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {columns.map((col, idx) => {
            const isCurrent = idx === activeLogicalCol;
            const selectedInCol = col.filter((l) => selectedLocationIds.includes(l.id)).length;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => jumpToCol(idx)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  isCurrent
                    ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
                    : 'border-white/10 bg-white/[0.025] text-[#9BB4A7] hover:border-white/25 hover:text-white'
                }`}
              >
                <span>{columnLabels[idx]}</span>
                {selectedInCol > 0 && (
                  <span className="rounded-full bg-[#D8B162] px-1.5 py-0.2 font-mono text-[9.5px] font-bold text-[#0A1612]">
                    {selectedInCol}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={viewportRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={finishTouch}
        onTouchCancel={finishTouch}
        className="relative w-full min-w-0 overflow-hidden touch-pan-y"
      >
        <motion.div
          animate={{ x: targetX }}
          transition={
            instantSnap
              ? { duration: 0 }
              : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
          }
          onAnimationComplete={handleSlideComplete}
          style={{
            display: 'flex',
            gap: `${COL_GAP}px`,
            willChange: 'transform',
          }}
        >
          {trackColumns.map((col, idx) => {
            const isFocused = idx === trackIdx;
            return (
              <motion.div
                key={col.key}
                animate={{
                  opacity: isFocused ? 1 : 0.62,
                  scale: isFocused ? 1 : 0.975,
                }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{ width: `${colWidth}px`, flex: `0 0 ${colWidth}px` }}
                className="grid grid-rows-3 gap-2.5"
              >
                {col.items.map((loc) => renderCard(loc))}
              </motion.div>
            );
          })}
        </motion.div>

        {canLoop && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0A1612] via-[#0A1612]/65 to-transparent"
          />
        )}
      </div>

      {canLoop && (
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            {columns.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => jumpToCol(idx)}
                aria-label={`Xem cột địa điểm ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeLogicalCol
                    ? 'w-5 bg-[#D8B162]'
                    : 'w-1.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
            <span className="ml-1.5 truncate font-mono text-[10px] text-[#7D9B8C]">
              {columnLabels[activeLogicalCol]} · Cột {activeLogicalCol + 1}/{totalCols}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Cột địa điểm trước"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#FAF4E8] transition hover:border-[#D8B162]/70 hover:bg-white/10 active:scale-95 sm:h-8 sm:w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Cột địa điểm tiếp theo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#FAF4E8] transition hover:border-[#D8B162]/70 hover:bg-white/10 active:scale-95 sm:h-8 sm:w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
