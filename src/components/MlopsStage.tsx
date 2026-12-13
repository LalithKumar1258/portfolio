import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { CursorDotField } from './CursorDotField';
import { AskCMCrtGlass, AskCMSideCopy, AskCMTv } from './AskCMCopy';
import { DocumentFoldTransition, type FoldMotionState } from './DocumentFoldTransition';

const IMG_SRC = '/assets/mlops/pipeline.webp'; // 1191x667
const IW = 1191;
const IH = 667;

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}
function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

// Cable centre-lines (image px) running into the rack
const CABLES: [number, number, number, number][] = [
  [600, 352, 868, 286],
  [660, 337, 878, 297],
  [720, 372, 868, 322],
  [620, 445, 898, 366],
];
// Rack LED slots (image px)
const LEDS: [number, number][] = [];
for (const x of [846, 872, 906, 934]) for (let y = 156; y < 440; y += 27) LEDS.push([x, y]);

/** The illustration, alive: ribbons undulate toward the rack, packets race along the cables, rack LEDs blink. */
function LivePipelineCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.src = IMG_SRC;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let disposed = false;
    const leds = LEDS.map(() => ({ on: Math.random() > 0.5, next: Math.random() * 2 }));
    const STRIP = 3;
    const WAVE_END = 800;

    const draw = (tMs: number) => {
      const t = tMs / 1000;
      ctx.clearRect(0, 0, IW, IH);
      ctx.drawImage(img, 0, 0, IW, IH);

      // travelling swell: strips of the image slide vertically in a wave that moves toward the rack
      if (!reduced) {
        for (let x = 0; x < WAVE_END; x += STRIP) {
          const env = 1 - smoothstep(420, WAVE_END, x);
          const dy = env * (7 * Math.sin(x * 0.021 - t * 3.1) + 3.2 * Math.sin(x * 0.052 - t * 5.4));
          ctx.drawImage(img, x, 0, STRIP, IH, x, dy, STRIP, IH);
        }
      }

      // data packets racing down the cables
      ctx.lineCap = 'round';
      CABLES.forEach(([x0, y0, x1, y1], ci) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        for (let k = 0; k < 5; k++) {
          const u = (((t * 0.55 + k / 5 + ci * 0.17) % 1) + 1) % 1;
          const a = u;
          const b = Math.min(1, u + 0.07);
          const fade = Math.sin(Math.PI * u);
          ctx.strokeStyle = `rgba(228,250,255,${(0.35 + 0.6 * fade).toFixed(3)})`;
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(x0 + dx * a, y0 + dy * a);
          ctx.lineTo(x0 + dx * b, y0 + dy * b);
          ctx.stroke();
        }
      });

      // rack LEDs
      LEDS.forEach(([x, y], i) => {
        const l = leds[i];
        if (t > l.next) {
          l.on = Math.random() > 0.38;
          l.next = t + 0.25 + Math.random() * 1.6;
        }
        if (!l.on) return;
        const hot = i % 7 === 0;
        ctx.fillStyle = hot ? 'rgba(255,150,70,0.95)' : 'rgba(200,245,255,0.92)';
        ctx.shadowColor = hot ? 'rgba(255,120,40,0.9)' : 'rgba(120,225,255,0.9)';
        ctx.shadowBlur = 8;
        ctx.fillRect(x, y, 6, 3.4);
        ctx.shadowBlur = 0;
      });
    };

    const loop = (ms: number) => {
      if (disposed) return;
      draw(ms);
      if (!reduced) raf = requestAnimationFrame(loop);
    };
    img.onload = () => {
      raf = requestAnimationFrame(loop);
    };
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} width={IW} height={IH} className="absolute inset-0 h-full w-full" />;
}

export interface MlopsStageProps {
  project: PortfolioProject;
  originRect: DOMRect | null;
  getOriginRect?: () => DOMRect | null;
  onClose: () => void;
}

/** 2.7 — MLOps and Data Pipelines */
export function MlopsStage({ project, originRect, getOriginRect, onClose }: MlopsStageProps) {
  const [foldPhase, setFoldPhase] = useState<FoldMotionState>('opening');
  const [activeOriginRect, setActiveOriginRect] = useState<DOMRect | null>(originRect);
  const [p, setP] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pRef = useRef(0);
  const closingRef = useRef(false);

  const handleOpenComplete = useCallback(() => {
    setFoldPhase('open');
    scrollRef.current?.focus({ preventScroll: true });
  }, []);

  const handleClose = useCallback(() => {
    if (closingRef.current || foldPhase === 'closing') return;
    closingRef.current = true;
    setActiveOriginRect(getOriginRect?.() ?? originRect);
    setFoldPhase('closing');
  }, [foldPhase, getOriginRect, originRect]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || closingRef.current) return;
    const v = clamp01(el.scrollTop / Math.max(el.scrollHeight - el.clientHeight, 1));
    pRef.current = v;
    setP(v);
    if (v >= 0.988) handleClose();
  }, [handleClose]);

  const handleNext = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = Math.max(el.scrollHeight - el.clientHeight, 1);
    const next = [0.34, 0.67, 1].find((s) => s > pRef.current + 0.02) ?? 1;
    el.scrollTo({ top: Math.round(max * next), behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return handleClose();
      const el = scrollRef.current;
      if (!el || foldPhase !== 'open') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        el.scrollBy({ top: e.key === 'PageDown' ? el.clientHeight * 0.72 : 220, behavior: 'smooth' });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        el.scrollBy({ top: e.key === 'PageUp' ? -el.clientHeight * 0.72 : -220, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [foldPhase, handleClose]);

  const isOpen = foldPhase === 'open';
  const c1 = 1 - smoothstep(0.28, 0.34, p);
  const c2 = smoothstep(0.35, 0.41, p) * (1 - smoothstep(0.61, 0.67, p));
  const c3 = smoothstep(0.68, 0.74, p);
  const closeAnticipation = smoothstep(0.962, 0.988, p);
  const showCue = isOpen && p < 0.982;

  return (
    <>
      <DocumentFoldTransition
        project={project}
        phase={foldPhase}
        originRect={activeOriginRect}
        onOpenComplete={handleOpenComplete}
        onCloseComplete={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={project.fullTitle}
        data-lenis-prevent
        className="fixed inset-0 z-40 overflow-hidden bg-black"
        style={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none', transition: 'opacity 180ms ease-out' }}
      >
        <div
          ref={scrollRef}
          tabIndex={-1}
          onScroll={handleScroll}
          data-lenis-prevent
          className="relative z-10 h-full w-full overflow-y-auto overscroll-contain focus:outline-none"
        >
          <div className="relative w-full" style={{ height: '381vh' }}>
            <div
              className="sticky top-0 h-[100dvh] w-full overflow-hidden will-change-[transform,opacity]"
              style={{
                transform: `scale(${(1 - closeAnticipation * 0.065).toFixed(4)})`,
                opacity: 1 - closeAnticipation * 0.15,
              }}
            >
              {/* Deep burnt-orange halftone backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{ background: 'radial-gradient(ellipse 85% 75% at 62% 50%, #5a1e07 0%, #2c0e03 60%, #0b0301 100%)' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{
                  backgroundImage: 'radial-gradient(circle, rgba(255,120,50,0.55) 0 1.3px, transparent 1.7px)',
                  backgroundSize: '11px 11px',
                  WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 62% 50%, #000 0%, transparent 78%)',
                  maskImage: 'radial-gradient(ellipse 80% 70% at 62% 50%, #000 0%, transparent 78%)',
                }}
              />
              <CursorDotField className="absolute inset-0 z-[6] h-full w-full" />

              <AskCMSideCopy
                panel
                side="left"
                opacity={c1}
                active={c1 > 0.6 && isOpen}
                kicker="2.7 · MLOps"
                title="Models that are tracked and watched"
                bullets={[
                  'MLflow integrated for experiment tracking: runs, parameters and metrics are logged so any model can be traced back.',
                  'Model monitoring watches behaviour after release, so drift and failures surface early.',
                ]}
              />
              <AskCMSideCopy
                panel
                side="left"
                opacity={c2}
                active={c2 > 0.6 && isOpen}
                kicker="Campaign automation"
                title="Streamlit apps that run the campaign"
                bullets={[
                  'Streamlit front end built for campaign automation, so a team can run it without touching code.',
                  'Repeatable runs replace manual spreadsheet steps.',
                ]}
              />
              <AskCMSideCopy
                panel
                side="left"
                opacity={c3}
                active={c3 > 0.6 && isOpen}
                kicker="Data pipelines"
                title="Scheduled, hashed, delivered"
                bullets={[
                  'Scheduled MIS reports and partner pipelines are maintained in production.',
                  'Every file is hashed with SHA-256 so partners can verify it arrived intact.',
                  'Delivery goes to AWS S3.',
                ]}
                stats={[
                  { value: 'SHA-256', label: 'integrity hash' },
                  { value: 'AWS S3', label: 'delivery' },
                ]}
              />

              <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center px-2 pt-[56px] pb-10 landscape:items-center landscape:py-10 sm:px-6">
                <AskCMTv
                  label="PIPELINE"
                  className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:translate-x-[15vw]"
                >
                  <div
                    className="relative w-full overflow-hidden bg-black [container-type:size]"
                    style={{ aspectRatio: '1191 / 667', borderRadius: '2.4cqw' }}
                  >
                    <LivePipelineCanvas />
                    {/* Halftone screen over the orange field */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        mixBlendMode: 'multiply',
                        backgroundImage: 'radial-gradient(circle, rgba(105,22,0,0.7) 0 1.5px, transparent 2px)',
                        backgroundSize: '7px 7px',
                        WebkitMaskImage: 'linear-gradient(112deg, #000 0%, rgba(0,0,0,0.75) 30%, transparent 62%)',
                        maskImage: 'linear-gradient(112deg, #000 0%, rgba(0,0,0,0.75) 30%, transparent 62%)',
                      }}
                    />
                    <AskCMCrtGlass on={isOpen} />
                  </div>
                </AskCMTv>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28"
                style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 100%)' }}
              />

              {showCue && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={p >= 0.9 ? 'Scroll to fold and close' : 'Scroll'}
                  className="pointer-events-auto absolute bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 font-mono text-[11px] tracking-wider text-white/90 backdrop-blur-md"
                >
                  <ArrowDown className="size-3.5 animate-bounce" />
                  <span>{p >= 0.9 ? 'Scroll to fold & close' : 'Scroll'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="fixed top-4 left-4 z-50 flex items-center gap-3 sm:top-7 sm:left-8 sm:gap-3.5">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3.5 py-1.5 font-mono text-xs tracking-wider text-white/95 backdrop-blur-md"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back</span>
          </button>
          <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xs">
            MLOps and Data Pipelines
          </span>
        </div>
      </div>
    </>
  );
}
