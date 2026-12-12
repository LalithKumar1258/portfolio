import { useEffect, useRef } from 'react';

interface CursorDotFieldProps {
  className?: string;
  /** Distance between dots in CSS px (smaller = finer halftone) */
  spacing?: number;
  /** Radius of the cursor's influence in CSS px */
  radius?: number;
  /** Two RGB triples the dots blend between (default brand blues) */
  colors?: [number[], number[]];
}

// Site-wide red dots
const DEF0 = [255, 92, 92];
const DEF1 = [226, 22, 36];

/**
 * Pure-black field of tiny halftone dots that light up in blue wherever the cursor passes
 * and fade out behind it. Nothing is drawn where the cursor hasn't been.
 */
export function CursorDotField({ className = '', spacing = 9, radius = 240, colors }: CursorDotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let heat = new Float32Array(0);
    let raf = 0;
    let running = false;
    let mx = -9999;
    let my = -9999;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / spacing) + 1;
      rows = Math.ceil(h / spacing) + 1;
      heat = new Float32Array(cols * rows);
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;

      // heat the dots around the cursor
      if (mx > -999) {
        const c0 = Math.max(0, Math.floor((mx - radius) / spacing));
        const c1 = Math.min(cols - 1, Math.ceil((mx + radius) / spacing));
        const r0 = Math.max(0, Math.floor((my - radius) / spacing));
        const r1 = Math.min(rows - 1, Math.ceil((my + radius) / spacing));
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            const d = Math.hypot(c * spacing - mx, r * spacing - my);
            if (d < radius) {
              const v = Math.pow(1 - d / radius, 1.25);
              const i = r * cols + c;
              if (v > heat[i]) heat[i] = v;
            }
          }
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const v = heat[i];
          if (v < 0.02) {
            heat[i] = 0;
            continue;
          }
          alive = true;
          const rad = 0.35 + v * 0.8; // tiny dots: 0.35px .. 1.15px
          const t = 1 - v;
          const C0 = colors ? colors[0] : DEF0;
          const C1 = colors ? colors[1] : DEF1;
          const R = Math.round(C0[0] * t + C1[0] * v);
          const G = Math.round(C0[1] * t + C1[1] * v);
          const B = Math.round(C0[2] * t + C1[2] * v);
          ctx.fillStyle = `rgba(${R},${G},${B},${Math.min(1, 0.3 + v * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(c * spacing, r * spacing, rad, 0, Math.PI * 2);
          ctx.fill();
          heat[i] = v * 0.945; // trail fade
        }
      }

      if (alive || (mx > -999)) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (mx < -radius || my < -radius || mx > r.width + radius || my > r.height + radius) {
        mx = -9999;
        my = -9999;
      }
      start();
    };
    const onLeave = () => {
      mx = -9999;
      my = -9999;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [spacing, radius, colors]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
