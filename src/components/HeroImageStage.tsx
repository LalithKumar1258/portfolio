import { useEffect, useRef } from 'react';

interface Props {
  scrollProgress: number;
  onReady?: () => void;
}

/**
 * Screen 1: the hero photo with a minimal 90s film layer: sparse dust specks, a faint scratch line now and then,
 * and a few grain flecks. It never tints the picture (no full-screen overlay), so the black stays black.
 */
export function HeroImageStage({ scrollProgress, onReady }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    const c = cv.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    let w = 0;
    let h = 0;
    const fit = () => {
      w = c.width = Math.ceil(innerWidth / 2);
      h = c.height = Math.ceil(innerHeight / 2);
    };
    fit();
    addEventListener('resize', fit);
    let raf = 0;
    let last = 0;
    let scratchX = -1;
    let scratchLife = 0;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 70) return; // ~14 fps, like film
      last = t;
      g.clearRect(0, 0, w, h);
      // grain flecks
      for (let i = 0; i < 260; i++) {
        g.fillStyle = `rgba(255,255,255,${(0.04 + Math.random() * 0.1).toFixed(3)})`;
        g.fillRect((Math.random() * w) | 0, (Math.random() * h) | 0, 1, 1);
      }
      // dust specks
      for (let i = 0; i < 6; i++) {
        g.fillStyle = `rgba(255,255,255,${(0.18 + Math.random() * 0.25).toFixed(3)})`;
        const s = Math.random() < 0.2 ? 2 : 1;
        g.fillRect((Math.random() * w) | 0, (Math.random() * h) | 0, s, s);
      }
      // occasional vertical scratch
      if (scratchLife <= 0 && Math.random() < 0.05) {
        scratchX = Math.random() * w;
        scratchLife = 2 + ((Math.random() * 3) | 0);
      }
      if (scratchLife > 0) {
        scratchLife--;
        g.fillStyle = 'rgba(255,255,255,0.16)';
        const y0 = Math.random() * h * 0.3;
        g.fillRect(scratchX | 0, y0, 1, h * (0.45 + Math.random() * 0.55));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', fit);
    };
  }, []);

  const fade = Math.min(1, Math.max(0, (scrollProgress - 0.3) / 0.22));
  return (
    <div
      aria-hidden={fade > 0.95}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10,
        background: '#000',
        opacity: 1 - fade,
        visibility: fade >= 1 ? 'hidden' : 'visible',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <picture>
        <source media="(max-width: 767px)" srcSet="/assets/hero/hero-mobile.webp" />
        <img decoding="async"
          src="/assets/hero/hero-desktop.webp"
          alt="Hey, I'm Lalith Kumar. I build intelligent systems because apparently making life complicated wasn't enough. AI engineer exploring agents, automation, and everything in between."
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', maxWidth: 'none' }}
        />
      </picture>
      <canvas ref={cv} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
    </div>
  );
}
