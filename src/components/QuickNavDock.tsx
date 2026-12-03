import { useEffect, useState } from 'react';
import { Camera, Disc3, Heart, Ticket, TreePine, Users } from 'lucide-react';

interface QuickNavDockProps {
  hidden?: boolean;
  onOpenSpinWheel: () => void;
}

const NAV_TARGETS = [
  { id: 'ticket-panel', label: 'Vé', icon: Ticket },
  { id: 'checkin-board', label: 'Check-in', icon: Users },
  { id: 'pine-tree', label: 'Cây thông', icon: TreePine },
  { id: 'wishlist-wall', label: 'Wishlist', icon: Heart },
  { id: 'memory-wall', label: 'Kỷ niệm', icon: Camera },
] as const;

/**
 * Fixed mobile-only bottom navigation bar (completely hidden on desktop >= lg).
 * Highlights the active section on scroll and respects iOS safe-area insets.
 */
export function QuickNavDock({ hidden = false, onOpenSpinWheel }: QuickNavDockProps) {
  const [activeId, setActiveId] = useState<string>('ticket-panel');

  useEffect(() => {
    if (hidden) return;

    const elements = NAV_TARGETS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hidden]);

  if (hidden) return null;

  const jumpTo = (id: string) => {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Điều hướng nhanh trên điện thoại"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D8B162]/20 bg-[#081510]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_28px_rgba(0,0,0,0.5)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-6">
        {NAV_TARGETS.map(({ id, label, icon: Icon }) => {
          const isActive = activeId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => jumpTo(id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium transition active:scale-95 ${
                isActive ? 'text-[#F5D692]' : 'text-[#8EA89A] hover:text-[#D6E5DD]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-[#D8B162]"
                />
              )}
              <Icon className="h-4 w-4" strokeWidth={isActive ? 2.1 : 1.75} />
              <span className="leading-none">{label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenSpinWheel}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-semibold text-[#D8B162] transition hover:text-[#F5D692] active:scale-95"
        >
          <Disc3 className="h-4 w-4" strokeWidth={1.9} />
          <span className="leading-none">Quay</span>
        </button>
      </div>
    </nav>
  );
}
