import { useEffect, useRef } from 'react';

export type SnowIntensity = 'light' | 'heavy' | 'off';

interface SnowfallCanvasProps {
  intensity: SnowIntensity;
}

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayOffset: number;
  swaySpeed: number;
  swayAmp: number;
}

/** Pre-renders a single soft radial snow sprite once — eliminates per-frame gradient allocations on mobile */
function createSnowSprite(): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  const dim = 24;
  sprite.width = dim;
  sprite.height = dim;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const half = dim / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 252, 245, 1)');
    grad.addColorStop(0.55, 'rgba(235, 246, 255, 0.65)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, dim, dim);
  }
  return sprite;
}

export function SnowfallCanvas({ intensity }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseWindRef = useRef(0);

  useEffect(() => {
    // Only listen to mouse wind on desktop fine-pointer devices
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const handleMouseMove = (e: MouseEvent) => {
      const ratio = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseWindRef.current = ratio * 0.4;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (intensity === 'off') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const sprite = createSnowSprite();
    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 640;
    const baseCount =
      intensity === 'heavy' ? (isMobile ? 56 : 120) : isMobile ? 28 : 65;

    const createFlake = (randomY = false): Snowflake => {
      const layer = Math.random();
      const radius =
        layer > 0.85
          ? Math.random() * 2.6 + 2.4
          : layer > 0.4
            ? Math.random() * 1.6 + 1.1
            : Math.random() * 1.0 + 0.6;
      const speedY =
        layer > 0.85
          ? Math.random() * 0.95 + 0.75
          : layer > 0.4
            ? Math.random() * 0.65 + 0.4
            : Math.random() * 0.4 + 0.2;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        size: radius * 3.4,
        speedY: intensity === 'heavy' ? speedY * 1.2 : speedY,
        speedX: (Math.random() - 0.5) * 0.3,
        opacity:
          layer > 0.85
            ? Math.random() * 0.32 + 0.45
            : layer > 0.4
              ? Math.random() * 0.32 + 0.28
              : Math.random() * 0.22 + 0.14,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.014 + 0.007,
        swayAmp: Math.random() * 0.45 + 0.18,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: baseCount }, () => createFlake(true));

    // Ignore minor mobile address-bar height jitters during scroll
    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (nextW !== width || Math.abs(nextH - height) > 120) {
        width = canvas.width = nextW;
        height = canvas.height = nextH;
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });

    let currentWind = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      animationFrameId = window.requestAnimationFrame(render);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      // Normalize movement to 60fps delta so 120Hz ProMotion & 60Hz phones move identically
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      currentWind += (mouseWindRef.current - currentWind) * 0.03 * dt;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayOffset += f.swaySpeed * dt;
        f.y += f.speedY * dt;
        f.x +=
          (f.speedX + Math.sin(f.swayOffset) * f.swayAmp + currentWind * (f.size * 0.12)) * dt;

        if (f.y > height + 14) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -14;
        if (f.x < -14) f.x = width + 14;

        ctx.globalAlpha = f.opacity;
        ctx.drawImage(sprite, f.x - f.size * 0.5, f.y - f.size * 0.5, f.size, f.size);
      }
      ctx.globalAlpha = 1;
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  if (intensity === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
