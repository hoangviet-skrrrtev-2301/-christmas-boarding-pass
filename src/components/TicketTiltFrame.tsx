import { ReactNode, useState } from 'react';

interface TicketTiltFrameProps {
  children: ReactNode;
}

/**
 * Interactive 3D perspective tilt + dynamic champagne-gold foil sheen.
 * Wraps the BoardingPassCard externally so PNG exports via ref remain crisp & flat.
 */
export function TicketTiltFrame({ children }: TicketTiltFrameProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Keep touch scrolling on phones smooth without accidental tilt jitter
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0 -> 1
    const py = (e.clientY - rect.top) / rect.height; // 0 -> 1

    const ry = (px - 0.5) * 11; // -5.5deg to +5.5deg
    const rx = (0.5 - py) * 9; // -4.5deg to +4.5deg

    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: '1100px' }}
      className="relative"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.012 : 1})`,
          transition: tilt.active
            ? 'transform 110ms ease-out'
            : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d',
        }}
        className="relative rounded-[22px]"
      >
        {children}

        {/* Dynamic Champagne-Gold Foil Shimmer Overlay */}
        <div
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 236, 179, 0.36) 0%, rgba(216, 177, 98, 0.14) 28%, transparent 62%), linear-gradient(${115 + tilt.ry * 3}deg, transparent 22%, rgba(255, 240, 195, 0.24) 48%, rgba(216, 177, 98, 0.08) 56%, transparent 74%)`,
            transition: 'opacity 300ms ease',
          }}
          className="pointer-events-none absolute inset-0 rounded-[22px] mix-blend-overlay"
        />
      </div>
    </div>
  );
}
