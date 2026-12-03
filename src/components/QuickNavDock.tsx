import { useEffect, useRef, useState } from 'react';
import { Disc3 } from 'lucide-react';

interface QuickNavDockProps {
  hidden?: boolean;
  onOpenSpinWheel: () => void;
}

const NAV_TARGETS: Array<{ id: string; label: string }> = [
  { id: 'ticket-panel', label: 'Vé' },
  { id: 'checkin-board', label: 'Check-in' },
  { id: 'pine-tree', label: 'Cây thông' },
  { id: 'wishlist-wall', label: 'Wishlist' },
  { id: 'memory-wall', label: 'Kỷ niệm' },
];

/**
 * Minimal auto-hiding quick jump dock:
 * - Bottom floating bar on mobile; compact bottom-center or floating bar on desktop
 * - Appears smoothly when user scrolls, then fades out cleanly after 3.2s idle
 *   so it never blocks reading or crowds the screen.
 */
export function QuickNavDock({ hidden = false, onOpenSpinWheel }: QuickNavDockProps) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (hidden) {
      setVisible(false);
      return;
    }

    const scheduleHide = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
      }, 3200);
    };

    const handleScroll = () => {
      // Only show once scrolled slightly past the very top Hero
      if (window.scrollY > 180) {
        setVisible(true);
        scheduleHide();
      } else {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [hidden]);

  const isShown = !hidden && (visible || hovered);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Chuyển nhanh khu vực"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = window.setTimeout(() => setVisible(false), 1800);
      }}
      className={`fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 z-40 max-w-[calc(100%-1.5rem)] -translate-x-1/2 transition-all duration-300 lg:bottom-5 ${
        isShown
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <div className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-[#D8B162]/30 bg-[#0B1C15]/92 px-1.5 py-1 shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-1 sm:px-2">
        {NAV_TARGETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => jumpTo(item.id)}
            className="shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-[#D6E5DD] transition hover:bg-white/[0.08] hover:text-[#F5D692] active:scale-95 sm:px-3 sm:text-xs"
          >
            {item.label}
          </button>
        ))}
        <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-white/12" />
        <button
          type="button"
          onClick={onOpenSpinWheel}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D8B162]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/25 active:scale-95 sm:px-3 sm:text-xs"
        >
          <Disc3 className="h-3 w-3" />
          <span className="hidden sm:inline">Vòng quay</span>
        </button>
      </div>
    </nav>
  );
}
