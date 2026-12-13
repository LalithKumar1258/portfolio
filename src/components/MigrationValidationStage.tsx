import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { CursorDotField } from './CursorDotField';
import { AskCMCrtGlass, AskCMSideCopy, AskCMTv } from './AskCMCopy';
import { DocumentFoldTransition, type FoldMotionState } from './DocumentFoldTransition';

// ── MIGRATION VALIDATION AGENT ASSETS (Scenes 1–3 Layered Green Halftone + Scene 4 Crash-Zoom Room) ──
const SCENES = [
  {
    id: 'scene-1',
    bgSrc: '/assets/validation/val_s1_bg.webp',
    charSrc: '/assets/validation/val_s1_char.webp',
    charAlt: 'Classical marble philosopher in profile thinking beside a laptop on a carved stone desk',
    mobileShiftClass: '-translate-x-[5%] landscape:translate-x-0',
  },
  {
    id: 'scene-2',
    bgSrc: '/assets/validation/val_s2_bg.webp',
    charSrc: '/assets/validation/val_s2_char.webp',
    charAlt: 'Classical marble philosopher facing forward in thought behind a laptop on a halftone desk',
    mobileShiftClass: '',
  },
  {
    id: 'scene-3',
    bgSrc: '/assets/validation/val_s3_bg.webp',
    charSrc: '/assets/validation/val_s3_char.webp',
    charAlt: 'Classical marble philosopher typing on a laptop under luminous emerald halftone light',
    mobileShiftClass: 'translate-x-[3%] landscape:translate-x-0',
  },
] as const;

// Subtle monochrome print grain matching the analog aesthetic of the portfolio
const FINE_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.94'/%3E%3C/svg%3E\")";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Steep high-velocity Tarantino whip-pan / crash-zoom curve:
 * Holds tight on the subject, rockets explosively across the transition mid-point,
 * and slams sharply into focus on the next subject!
 */
function tarantinoSnap(t: number, power = 4.6): number {
  const c = clamp01(t);
  return c < 0.5 ? 0.5 * Math.pow(2 * c, power) : 1 - 0.5 * Math.pow(2 * (1 - c), power);
}

/**
 * Computes the Tarantino camera state (focal X/Y, crash-zoom scale, whip blur, Dutch tilt, vignette)
 * across Scene 4's scroll window (0.50 -> 0.96).
 */

export interface MigrationValidationStageProps {
  project: PortfolioProject;
  /** Exact bounding rect of the clicked folded paper sheet on Page 02 */
  originRect: DOMRect | null;
  /** Live bounding rect getter for pixel-accurate docking on close */
  getOriginRect?: () => DOMRect | null;
  /** Normalized cursor -1..1 for live 3D camera parallax */
  cursorRef: React.RefObject<{ x: number; y: number }>;
  onClose: () => void;
}

/**
 * Migration Validation Agent — Four-Scene Full-Screen 3D & Tarantino Crash-Zoom Stage:
 * - Physical DocumentFoldTransition lifting straight from icon 2.3 on Page 02 and docking back on close.
 * - Scenes 1–3: Green halftone background arrives FIRST, then each marble philosopher rises smoothly UP from below!
 * - Scene 4 (Tarantino Crash-Zoom Room):
 *     • Starts tight on Figure 1 -> Crash-Zoom Whip-Pan to Figure 2 -> Figure 3 -> Figure 4
 *     • Dramatic high-velocity CRASH-ZOOM OUT revealing the massive foreground watcher observing all four!
 * - Final Scroll: Automatically folds the document shut and docks back inside icon 2.3 on Page 02!
 */
export function MigrationValidationStage({
  project,
  originRect,
  getOriginRect,
  cursorRef,
  onClose,
}: MigrationValidationStageProps) {
  const [foldPhase, setFoldPhase] = useState<FoldMotionState>('opening');
  const [activeOriginRect, setActiveOriginRect] = useState<DOMRect | null>(originRect);
  const [innerProgress, setInnerProgress] = useState(0);

  // Staged opening entrance: 1) Green halftone BG enters FIRST, 2) Character 1 rises UP from below!
  const [s1BgIn, setS1BgIn] = useState(false);
  const [s1CharIn, setS1CharIn] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const innerProgressRef = useRef(0);
  const closingTriggeredRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  // Live 3D parallax refs for Scenes 1–3 & subtle handheld cinema drift for Scene 4
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const charParallaxRef = useRef<HTMLDivElement | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const runOpeningChoreography = useCallback(() => {
    clearTimers();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setS1BgIn(true);
      setS1CharIn(true);
      return;
    }

    setS1BgIn(false);
    setS1CharIn(false);

    // Beat 1: Green halftone background arrives immediately after document unfolds
    timersRef.current.push(window.setTimeout(() => setS1BgIn(true), 30));
    // Beat 2: Character 1 rises smoothly up from below onto the green halftone stage!
    timersRef.current.push(window.setTimeout(() => setS1CharIn(true), 460));
  }, [clearTimers]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const handleOpenComplete = useCallback(() => {
    setFoldPhase('open');
    scrollContainerRef.current?.focus({ preventScroll: true });
    runOpeningChoreography();
  }, [runOpeningChoreography]);

  const handleClose = useCallback(() => {
    if (closingTriggeredRef.current || foldPhase === 'closing') return;
    closingTriggeredRef.current = true;
    clearTimers();
    const liveRect = getOriginRect?.() ?? originRect;
    setActiveOriginRect(liveRect);
    setFoldPhase('closing');
  }, [clearTimers, foldPhase, getOriginRect, originRect]);

  const handleCloseComplete = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleInternalScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || closingTriggeredRef.current) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const p = clamp01(el.scrollTop / maxScroll);
    innerProgressRef.current = p;
    setInnerProgress(p);

    // Final scroll at the very end naturally folds and closes the document back into icon 2.3!
    if (p >= 0.988) {
      handleClose();
    }
  }, [handleClose]);

  // Step-scroll cue stepping cleanly through Scenes 1-3 -> all 4 crash-zoom subjects -> full watcher reveal -> close!
  const handleScrollNext = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const cur = innerProgressRef.current;

    const stops = [0.31, 0.63, 1.0];
    const next = stops.find((s) => s > cur + 0.02) ?? 1.0;
    el.scrollTo({ top: Math.round(maxScroll * next), behavior: 'smooth' });
  }, []);

  // Keyboard navigation + Escape close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }
      const el = scrollContainerRef.current;
      if (!el || foldPhase !== 'open') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        el.scrollBy({
          top: e.key === 'PageDown' ? el.clientHeight * 0.72 : 220,
          behavior: 'smooth',
        });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        el.scrollBy({
          top: e.key === 'PageUp' ? -el.clientHeight * 0.72 : -220,
          behavior: 'smooth',
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [foldPhase, handleClose]);

  // Live 3D depth parallax for Scenes 1–3 + subtle handheld 35mm breath for Scene 4
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let sx = 0;
    let sy = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt;

      const motion = reducedMotion ? 0 : 1;
      const cur = cursorRef.current;
      const alpha = 1 - Math.exp(-5.5 * dt);
      sx += (cur.x - sx) * alpha;
      sy += (cur.y - sy) * alpha;

      if (bgParallaxRef.current) {
        const bx = sx * 10 * motion;
        const by = -sy * 7 * motion;
        bgParallaxRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0) scale(1.055)`;
      }

      if (charParallaxRef.current) {
        const cx = -sx * 16 * motion;
        const cy = sy * 7 * motion + Math.sin(elapsed * 1.15) * 2.5 * motion;
        const rotY = sx * 1.6 * motion;
        charParallaxRef.current.style.transform = `perspective(1800px) translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotateY(${rotY.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [cursorRef]);

  // ── COMPLETE 4-SCENE + TARANTINO CRASH-ZOOM TIMELINE (0.00 -> 1.00) ───────────────────────
  const p = innerProgress;

  // Three scenes: Agent 1 (0 -> .30), Agent 2 (.31 -> .62), Agent 3 (.63 -> end)
  const s2BgAlpha = smoothstep(0.28, 0.35, p);
  const s3BgAlpha = smoothstep(0.6, 0.67, p);

  const s1Exit = smoothstep(0.27, 0.34, p);
  const s1CharOpacity = s1CharIn ? 1 - s1Exit : 0;
  const s1CharScrollY = s1Exit * 34;

  const s2Enter = easeOutCubic(clamp01((p - 0.32) / 0.08));
  const s2Exit = smoothstep(0.58, 0.65, p);
  const s2CharOpacity = smoothstep(0.31, 0.36, p) * (1 - s2Exit);
  const s2CharY = (1 - s2Enter) * 102 + s2Exit * 34;

  const s3Enter = easeOutCubic(clamp01((p - 0.63) / 0.08));
  const s3CharOpacity = smoothstep(0.62, 0.67, p);
  const s3CharY = (1 - s3Enter) * 102;

  // TV slides left/right between scenes while it is powered off, then clicks back on
  const tvX = 15 - 30 * smoothstep(0.28, 0.34, p) + 30 * smoothstep(0.6, 0.66, p);
  const inSwap = (p > 0.265 && p < 0.36) || (p > 0.585 && p < 0.685);
  const copy1 = 1 - s1Exit;
  const copy2 = smoothstep(0.31, 0.37, p) * (1 - s2Exit);
  const copy3 = smoothstep(0.63, 0.69, p);

  // Gentle inward fold-pull during the very final scroll (0.962 -> 0.988) right before folding shut
  const closeAnticipation = smoothstep(0.962, 0.988, p);
  const stageScale = 1 - closeAnticipation * 0.065;
  const stageOpacity = 1 - closeAnticipation * 0.15;

  const isOpen = foldPhase === 'open';
  const showScrollCue = isOpen && s1CharIn && p < 0.982;
  const isAtCloseScroll = p >= 0.9;

  return (
    <>
      {/* Physical 3D Dog-Eared Document Fold Transition (Open from icon 2.3 / Fold back inside icon 2.3!) */}
      <DocumentFoldTransition
        project={project}
        phase={foldPhase}
        originRect={activeOriginRect}
        onOpenComplete={handleOpenComplete}
        onCloseComplete={handleCloseComplete}
      />

      {/* Full-Screen Migration Validation Agent Viewport */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={project.fullTitle}
        data-lenis-prevent
        className="fixed inset-0 z-40 overflow-hidden bg-black"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 180ms ease-out',
        }}
      >
        {/* Native Scroll Track Driving Scenes 1–3 + Tarantino 4-Shot Crash Zoom & Watcher Reveal + Fold Close */}
        <div
          ref={scrollContainerRef}
          tabIndex={-1}
          onScroll={handleInternalScroll}
          data-lenis-prevent
          className="relative z-10 h-full w-full overflow-y-auto overscroll-contain focus:outline-none"
        >
          <div className="relative w-full" style={{ height: '435vh' }}>
            <div
              className="sticky top-0 h-[100dvh] w-full overflow-hidden will-change-[transform,opacity]"
              style={{
                transform: `scale(${stageScale.toFixed(4)})`,
                opacity: stageOpacity,
                borderRadius: closeAnticipation > 0.01 ? `${(closeAnticipation * 18).toFixed(1)}px` : '0px',
              }}
            >
              {/* Green halftone backdrop (same art as the screen) + tiny blue cursor dots */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]" style={{ filter: 'brightness(0.62) saturate(1.05)' }}>
                <img decoding="async" src={SCENES[0].bgSrc} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ opacity: s1BgIn ? 1 : 0, transition: 'opacity 520ms ease-out' }} />
                <img decoding="async" src={SCENES[1].bgSrc} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ opacity: s2BgAlpha }} />
                <img decoding="async" src={SCENES[2].bgSrc} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ opacity: s3BgAlpha }} />
              </div>
              <CursorDotField className="absolute inset-0 z-[6] h-full w-full" />

              <AskCMSideCopy
                panel
                side="left"
                opacity={copy1}
                active={copy1 > 0.6 && isOpen}
                kicker="2.3 · Agent 1 · Collect"
                title="Validation cut from days to hours"
                bullets={[
                  'Runs every production R report on both PostgreSQL and ClickHouse.',
                  'Retrieves both emailed outputs through the Microsoft Graph API.',
                  'Every migrated MIS report gets checked, not a sample.',
                ]}
                stats={[{ value: 'Days → hours', label: 'to validate each MIS' }]}
              />
              <AskCMSideCopy
                panel
                side="right"
                opacity={copy2}
                active={copy2 > 0.6 && isOpen}
                kicker="Agent 2 · Compare"
                title="PostgreSQL is the source of truth"
                bullets={[
                  'Compares structure, rows, values and aggregates.',
                  'Reads HTML, CSV and multi-sheet XLSX outputs.',
                  'The LLM only explains differences. It never decides what is correct.',
                ]}
              />
              <AskCMSideCopy
                panel
                side="left"
                opacity={copy3}
                active={copy3 > 0.6 && isOpen}
                kicker="Agent 3 · Guard"
                title="Tells data gaps from logic errors"
                bullets={[
                  'A data freshness check separates CDC gaps from real logic errors.',
                  'A gated rollout prevents accidental bulk runs.',
                ]}
              />

              <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center px-2 pt-[56px] pb-10 landscape:items-center landscape:py-10 sm:px-6">
                <AskCMTv
                  label="VALIDATE"
                  className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:[transform:translateX(var(--tvx))]"
                  style={{ '--tvx': `${tvX.toFixed(2)}vw` } as CSSProperties}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden [container-type:size]" style={{ borderRadius: '2.4cqw' }}>
              {/* ── SCENES 1–3: SEAMLESS GREEN HALFTONE BACKGROUNDS ENTERING FIRST ── */}
              <div
                ref={bgParallaxRef}
                className="pointer-events-none absolute inset-0 z-10 will-change-transform"
                style={{
                  transform: 'scale(1.055)',
                  opacity: 1,
                }}
              >
                <img decoding="async"
                  src={SCENES[0].bgSrc}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full select-none object-cover will-change-[transform,opacity]"
                  style={{
                    opacity: s1BgIn ? 1 : 0,
                    transform: s1BgIn ? 'scale(1)' : 'scale(1.06)',
                    transition: 'opacity 520ms ease-out, transform 820ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
                <img decoding="async"
                  src={SCENES[1].bgSrc}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full select-none object-cover will-change-opacity"
                  style={{ opacity: s2BgAlpha }}
                />
                <img decoding="async"
                  src={SCENES[2].bgSrc}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full select-none object-cover will-change-opacity"
                  style={{ opacity: s3BgAlpha }}
                />
              </div>

              {/* ── SCENES 1–3: FOREGROUND MARBLE PHILOSOPHERS RISING UP FROM BELOW ── */}
              <div
                ref={charParallaxRef}
                className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center overflow-hidden will-change-transform"
                style={{ opacity: 1 }}
              >
                {/* CHARACTER 1 */}
                <div
                  className="pointer-events-none absolute inset-0 flex items-end justify-center will-change-[transform,opacity]"
                  style={{
                    opacity: s1CharOpacity,
                    transform: `translate3d(0, ${s1CharScrollY.toFixed(2)}%, 0)`,
                  }}
                >
                  <div
                    className={`relative aspect-[16/9] w-[104cqw] max-w-none shrink-0 will-change-[transform,opacity] `}
                    style={{
                      transform: s1CharIn
                        ? 'translate3d(0, 0%, 0) scale(1)'
                        : 'translate3d(0, 106%, 0) scale(0.96)',
                      opacity: s1CharIn ? 1 : 0,
                      transition:
                        'transform 940ms cubic-bezier(0.16, 1, 0.3, 1), opacity 540ms ease-out',
                      maskImage:
                        'linear-gradient(90deg, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(90deg, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                    }}
                  >
                    <img decoding="async"
                      src={SCENES[0].charSrc}
                      alt={SCENES[0].charAlt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full select-none object-contain object-bottom"
                      style={{
                        filter: 'drop-shadow(0 18px 34px rgba(0, 26, 8, 0.45))',
                      }}
                    />
                  </div>
                </div>

                {/* CHARACTER 2 */}
                <div
                  className="pointer-events-none absolute inset-0 flex items-end justify-center will-change-[transform,opacity]"
                  style={{
                    opacity: s2CharOpacity,
                    transform: `translate3d(0, ${s2CharY.toFixed(2)}%, 0)`,
                  }}
                >
                  <div
                    className="relative aspect-[16/9] w-[104cqw] max-w-none shrink-0"
                    style={{
                      maskImage:
                        'linear-gradient(90deg, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(90deg, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                    }}
                  >
                    <img decoding="async"
                      src={SCENES[1].charSrc}
                      alt={SCENES[1].charAlt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full select-none object-contain object-bottom"
                      style={{
                        filter: 'drop-shadow(0 18px 36px rgba(0, 22, 8, 0.48))',
                      }}
                    />
                  </div>
                </div>

                {/* CHARACTER 3 */}
                <div
                  className="pointer-events-none absolute inset-0 flex items-end justify-center will-change-[transform,opacity]"
                  style={{
                    opacity: s3CharOpacity,
                    transform: `translate3d(0, ${s3CharY.toFixed(2)}%, 0)`,
                  }}
                >
                  <div
                    className={`relative aspect-[16/9] w-[104cqw] max-w-none shrink-0 `}
                    style={{
                      maskImage:
                        'linear-gradient(90deg, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(90deg, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                    }}
                  >
                    <img decoding="async"
                      src={SCENES[2].charSrc}
                      alt={SCENES[2].charAlt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full select-none object-contain object-bottom"
                      style={{
                        filter: 'drop-shadow(0 20px 38px rgba(0, 22, 12, 0.52))',
                      }}
                    />
                  </div>
                </div>
              </div>

                    <AskCMCrtGlass on={isOpen && !inSwap} />
                  </div>
                </AskCMTv>
              </div>

              {/* Soft Top Scrim so Back Button & Project Title Stay Crisp Over Every Scene */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(2, 10, 5, 0.58) 0%, rgba(2, 10, 5, 0.16) 60%, rgba(2, 10, 5, 0) 100%)',
                }}
              />

              {/* Quiet Downward Scroll Cue (switches to "Scroll to fold & close" after the Watcher Reveal!) */}
              {showScrollCue && (
                <button
                  type="button"
                  onClick={handleScrollNext}
                  aria-label={isAtCloseScroll ? 'Scroll to fold and close' : 'Scroll Migration Validation Agent'}
                  className="pointer-events-auto absolute bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-white/90 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white focus:outline-none sm:bottom-6"
                >
                  <ArrowDown className="size-3.5 animate-bounce" />
                  <span>{isAtCloseScroll ? 'Scroll to fold & close' : 'Scroll'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Subtle Unifying Top Analog Print Grain Pass */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            backgroundImage: FINE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
            opacity: 0.06,
            mixBlendMode: 'overlay',
          }}
        />

        {/* Minimal Top-Left Bar: Back Button + Migration Validation Agent ONLY */}
        <div className="fixed top-4 left-4 z-50 flex items-center gap-3 sm:top-7 sm:left-8 sm:gap-3.5">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3.5 py-1.5 font-mono text-xs tracking-wider text-white/90 backdrop-blur-md transition-colors hover:border-white/40 hover:bg-black/85 hover:text-white focus:outline-none"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back</span>
          </button>

          <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xs">
            {project.shortLabel}
          </span>
        </div>
      </div>
    </>
  );
}
