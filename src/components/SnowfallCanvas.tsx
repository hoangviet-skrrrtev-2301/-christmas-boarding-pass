import { useEffect, useRef } from 'react';

export type SnowIntensity = 'light' | 'heavy' | 'off';

interface SnowfallCanvasProps {
  intensity: SnowIntensity;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayOffset: number;
  swaySpeed: number;
  swayAmp: number;
  isStar: boolean;
}

export function SnowfallCanvas({ intensity }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseWindRef = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const ratio = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      mouseWindRef.current = ratio * 0.45;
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

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 640;
    const baseCount = intensity === 'heavy' ? (isMobile ? 95 : 160) : isMobile ? 45 : 80;

    const createFlake = (randomY = false): Snowflake => {
      const layer = Math.random();
      const radius = layer > 0.85 ? Math.random() * 3 + 2.8 : layer > 0.4 ? Math.random() * 1.8 + 1.2 : Math.random() * 1.1 + 0.6;
      const speedY = layer > 0.85 ? Math.random() * 1.1 + 0.9 : layer > 0.4 ? Math.random() * 0.75 + 0.45 : Math.random() * 0.45 + 0.2;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        radius,
        speedY: intensity === 'heavy' ? speedY * 1.25 : speedY,
        speedX: (Math.random() - 0.5) * 0.35,
        opacity: layer > 0.85 ? Math.random() * 0.35 + 0.45 : layer > 0.4 ? Math.random() * 0.35 + 0.3 : Math.random() * 0.25 + 0.15,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.015 + 0.008,
        swayAmp: Math.random() * 0.55 + 0.2,
        isStar: layer > 0.93,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: baseCount }, () => createFlake(true));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const drawStarFlake = (x: number, y: number, r: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(255, 250, 240, ${opacity})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    let currentWind = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      currentWind += (mouseWindRef.current - currentWind) * 0.03;

      for (const f of flakes) {
        f.swayOffset += f.swaySpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swayOffset) * f.swayAmp + currentWind * (f.radius * 0.4);

        if (f.y > height + 15) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 15) f.x = -12;
        if (f.x < -15) f.x = width + 12;

        if (f.isStar) {
          drawStarFlake(f.x, f.y, f.radius * 1.4, f.opacity);
        } else {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.8);
          grad.addColorStop(0, `rgba(255, 252, 245, ${f.opacity})`);
          grad.addColorStop(0.55, `rgba(235, 246, 255, ${f.opacity * 0.65})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();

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
