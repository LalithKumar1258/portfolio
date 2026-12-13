import { CursorDotField } from './CursorDotField';
import { AskCMCrtGlass, AskCMSideCopy, AskCMTv } from './AskCMCopy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { DocumentFoldTransition, type FoldMotionState } from './DocumentFoldTransition';

// ── SCENE 1 3D LAYERS (Widened 3040x1600 cinematic frame: original 2577x1600 centered at x=+231.5px + Nano Banana wings!) ──
const S1_LAPTOP = {
  src: '/assets/sql/sql_s1_laptop.webp',
  leftPct: 29.6546,
  topPct: 59.6875,
  widthPct: 29.1118,
  heightPct: 40.3125,
} as const;

const S1_LEFT_GUY = {
  src: '/assets/sql/sql_s1_left_guy.webp',
  leftPct: 20.4441,
  topPct: 23.875,
  widthPct: 32.5658,
  heightPct: 55.625,
} as const;

const S1_BACK_GUY = {
  src: '/assets/sql/sql_s1_back_guy.webp',
  leftPct: 45.6086,
  topPct: 18.4375,
  widthPct: 15.4605,
  heightPct: 33.75,
} as const;

const S1_RIGHT_GUY = {
  src: '/assets/sql/sql_s1_right_guy.webp',
  leftPct: 51.0362,
  topPct: 27.75,
  widthPct: 30.4276,
  heightPct: 72.25,
} as const;

const S1_BOOKS_LEFT = {
  src: '/assets/sql/sql_s1_books_left.webp',
  leftPct: 7.6151,
  topPct: 36.25,
  widthPct: 24.5066,
  heightPct: 63.75,
} as const;

const S1_BOOKS_RIGHT = {
  src: '/assets/sql/sql_s1_books_right.webp',
  leftPct: 67.7467,
  topPct: 42.1875,
  widthPct: 24.6382,
  heightPct: 57.8125,
} as const;

// Nano Banana 16:9 generative refill wings seamlessly extending the chiaroscuro wooden desk left & right
const S1_WING_LEFT = {
  src: '/assets/sql/sql_s1_wing_left.webp',
  leftPct: 0.0,
  topPct: 42.5,
  widthPct: 16.5,
  heightPct: 57.5,
} as const;

const S1_WING_RIGHT = {
  src: '/assets/sql/sql_s1_wing_right.webp',
  leftPct: 83.2,
  topPct: 42.5,
  widthPct: 16.8,
  heightPct: 57.5,
} as const;

// Exact photographic volumetric laptop screen glow rays extracted 1:1 from image_2a042379.png
const S1_GLOW = {
  src: '/assets/sql/sql_s1_glow.webp',
  leftPct: 24.7204,
  topPct: 36.875,
  widthPct: 46.7105,
  heightPct: 47.5,
} as const;

// ── SCENE 2 ASSETS (3 Seated People Rising -> Sunlit Cloud Sky & Lush Meadow -> Fast Horizontal Clouds) ──
const S2_PEOPLE_SRC = '/assets/sql/sql_s2_people.webp';
const S2_CLOUDS_SRC = '/assets/sql/sql_s2_clouds.webp';
const S2_MEADOW_SRC = '/assets/sql/sql_s2_meadow.webp';

// Dual-layer monochrome photographic 35mm film grain matching Page 02 & AskCM seamlessly
const FINE_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.94'/%3E%3C/svg%3E\")";

const COARSE_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.44' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23c)' opacity='0.88'/%3E%3C/svg%3E\")";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export interface SqlMigrationStageProps {
  project: PortfolioProject;
  /** Exact bounding rect of the clicked folded paper sheet on Page 02 */
  originRect: DOMRect | null;
  /** Queries live bounding rect of the icon on Page 02 for pixel-accurate docking on close */
  getOriginRect?: () => DOMRect | null;
  /** Normalized cursor -1..1 for live 3D camera parallax */
  cursorRef: React.RefObject<{ x: number; y: number }>;
  onClose: () => void;
}

/**
 * AI-Assisted SQL Migration (PostgreSQL to ClickHouse) — Two-Scene Full-Screen 3D Stage:
 * - Physical DocumentFoldTransition opening straight out of the clicked Page 02 icon & folding back inside on close.
 * - Full-screen edge-to-edge responsive fit on both desktop widescreen AND mobile portrait.
 * - Scene 1 (0.00 -> 0.34): One-by-one 3D layered Renaissance study + scroll-triggered real laptop screen glow.
 * - Scene 2 (0.34 -> 0.90): 3 Seated figures rise from bottom -> sunlit cloud sky & lush meadow enter -> clouds race fast horizontally.
 * - Final Scroll (0.90 -> 1.00): Automatically folds the document shut and docks back inside its icon on Page 02!
 */
export function SqlMigrationStage({
  project,
  originRect,
  getOriginRect,
  cursorRef,
  onClose,
}: SqlMigrationStageProps) {
  const [foldPhase, setFoldPhase] = useState<FoldMotionState>('opening');
  const [activeOriginRect, setActiveOriginRect] = useState<DOMRect | null>(originRect);
  const [innerProgress, setInnerProgress] = useState(0);

  // Scene 1 one-by-one 3D assembly states
  const [s1LaptopIn, setS1LaptopIn] = useState(false);
  const [s1LeftGuyIn, setS1LeftGuyIn] = useState(false);
  const [s1BackGuyIn, setS1BackGuyIn] = useState(false);
  const [s1RightGuyIn, setS1RightGuyIn] = useState(false);
  const [s1BooksIn, setS1BooksIn] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const innerProgressRef = useRef(0);
  const closingTriggeredRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  // Live 3D parallax refs for Scene 1
  const s1StageRef = useRef<HTMLDivElement | null>(null);
  const s1LaptopParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1LeftGuyParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1BackGuyParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1RightGuyParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1BooksLeftParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1BooksRightParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1GlowParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1GlowPulseRef = useRef<HTMLDivElement | null>(null);

  // Live 3D parallax & fast-racing cloud refs for Scene 2
  const s2CameraRef = useRef<HTMLDivElement | null>(null);
  const s2CloudsRef = useRef<HTMLDivElement | null>(null);
  const s2MeadowParallaxRef = useRef<HTMLDivElement | null>(null);
  const s2PeopleParallaxRef = useRef<HTMLDivElement | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  // ── Scene 1 Staged 3D Entrance Choreography (One by One!) ──
  const runScene1Choreography = useCallback((initialWaitMs: number) => {
    clearTimers();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setS1LaptopIn(true);
      setS1LeftGuyIn(true);
      setS1BackGuyIn(true);
      setS1RightGuyIn(true);
      setS1BooksIn(true);
      return;
    }

    setS1LaptopIn(false);
    setS1LeftGuyIn(false);
    setS1BackGuyIn(false);
    setS1RightGuyIn(false);
    setS1BooksIn(false);

    timersRef.current.push(window.setTimeout(() => setS1LaptopIn(true), initialWaitMs));
    timersRef.current.push(window.setTimeout(() => setS1LeftGuyIn(true), initialWaitMs + 340));
    timersRef.current.push(window.setTimeout(() => setS1BackGuyIn(true), initialWaitMs + 680));
    timersRef.current.push(window.setTimeout(() => setS1RightGuyIn(true), initialWaitMs + 980));
    timersRef.current.push(window.setTimeout(() => setS1BooksIn(true), initialWaitMs + 1280));
  }, [clearTimers]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const handleOpenComplete = useCallback(() => {
    setFoldPhase('open');
    scrollContainerRef.current?.focus({ preventScroll: true });
    runScene1Choreography(40);
  }, [runScene1Choreography]);

  const handleClose = useCallback(() => {
    if (closingTriggeredRef.current || foldPhase === 'closing') return;
    closingTriggeredRef.current = true;
    clearTimers();
    // Refresh live icon rect right before folding back into the Page 02 icon!
    const liveRect = getOriginRect?.() ?? originRect;
    setActiveOriginRect(liveRect);
    setFoldPhase('closing');
  }, [clearTimers, foldPhase, getOriginRect, originRect]);

  const handleCloseComplete = useCallback(() => {
    onClose();
  }, [onClose]);

  // ── Native Scroll Listener Driving Laptop Glow + Scene 2 Fast Clouds + Last-Scroll Auto-Close! ──
  const handleInternalScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || closingTriggeredRef.current) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const p = clamp01(el.scrollTop / maxScroll);
    innerProgressRef.current = p;
    setInnerProgress(p);

    // Final scroll at the very end of the project naturally folds and closes it back into the icon!
    if (p >= 0.985) {
      handleClose();
    }
  }, [handleClose]);

  // Smooth step-scroll cue: Laptop Glow -> 3 People Rise -> Cloud+Meadow -> Fast Cloud Rush -> Fold & Close
  const handleScrollNext = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const cur = innerProgressRef.current;
    if (cur >= 0.85) {
      el.scrollTo({ top: maxScroll, behavior: 'smooth' });
      return;
    }
    const targetFrac = cur < 0.14 ? 0.2 : cur < 0.34 ? 0.48 : cur < 0.6 ? 0.68 : 0.88;
    el.scrollTo({ top: Math.round(maxScroll * targetFrac), behavior: 'smooth' });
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

  // Continuous live multi-plane 3D camera parallax (Scene 1 & Scene 2) + fast seamless horizontal clouds
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let smoothX = 0;
    let smoothY = 0;
    let driftPx = 0;
    let smoothScrollCloudPx = 0;
    let last = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      elapsed += dt;

      const motion = reducedMotion ? 0 : 1;
      const cur = cursorRef.current;
      const lerpFactor = 1 - Math.exp(-5.5 * dt);
      smoothX += (cur.x - smoothX) * lerpFactor;
      smoothY += (cur.y - smoothY) * lerpFactor;

      const p = innerProgressRef.current;

      // ── Scene 1 Multi-Plane 3D Camera & Independent Depth Parallax ──
      if (s1StageRef.current) {
        s1StageRef.current.style.transform = `rotateY(${(smoothX * 3.4 * motion).toFixed(3)}deg) rotateX(${(smoothY * 2.2 * motion).toFixed(3)}deg)`;
      }
      if (s1BackGuyParallaxRef.current) {
        s1BackGuyParallaxRef.current.style.transform = `translate3d(${(-smoothX * 5 * motion).toFixed(2)}px, ${(smoothY * 4 * motion).toFixed(2)}px, 6px)`;
      }
      if (s1RightGuyParallaxRef.current) {
        s1RightGuyParallaxRef.current.style.transform = `translate3d(${(-smoothX * 11 * motion).toFixed(2)}px, ${(smoothY * 7 * motion).toFixed(2)}px, 22px)`;
      }
      if (s1BooksLeftParallaxRef.current) {
        s1BooksLeftParallaxRef.current.style.transform = `translate3d(${(-smoothX * 14 * motion).toFixed(2)}px, ${(smoothY * 8 * motion).toFixed(2)}px, 30px)`;
      }
      if (s1BooksRightParallaxRef.current) {
        s1BooksRightParallaxRef.current.style.transform = `translate3d(${(-smoothX * 14 * motion).toFixed(2)}px, ${(smoothY * 8 * motion).toFixed(2)}px, 30px)`;
      }
      if (s1LaptopParallaxRef.current) {
        s1LaptopParallaxRef.current.style.transform = `translate3d(${(-smoothX * 16 * motion).toFixed(2)}px, ${(smoothY * 9 * motion).toFixed(2)}px, 38px)`;
      }
      if (s1LeftGuyParallaxRef.current) {
        s1LeftGuyParallaxRef.current.style.transform = `translate3d(${(-smoothX * 16 * motion).toFixed(2)}px, ${(smoothY * 9 * motion).toFixed(2)}px, 42px)`;
      }
      if (s1GlowParallaxRef.current) {
        s1GlowParallaxRef.current.style.transform = `translate3d(${(-smoothX * 16 * motion).toFixed(2)}px, ${(smoothY * 9 * motion).toFixed(2)}px, 46px)`;
      }
      if (s1GlowPulseRef.current) {
        const shimmer = 0.92 + 0.08 * Math.sin(elapsed * 3.4 * motion) + 0.04 * Math.sin(elapsed * 7.1 * motion);
        s1GlowPulseRef.current.style.opacity = shimmer.toFixed(3);
      }

      // ── Scene 2: Crisp 3D Camera Tilt + Fast Horizontal Cloud Sky Motion ──
      if (s2CameraRef.current) {
        s2CameraRef.current.style.transform = `rotateY(${(smoothX * 2.1 * motion).toFixed(3)}deg) rotateX(${(smoothY * 1.3 * motion).toFixed(3)}deg)`;
      }
      if (s2MeadowParallaxRef.current) {
        const mx = -smoothX * 8 * motion;
        const my = smoothY * 5 * motion;
        s2MeadowParallaxRef.current.style.transform = `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0px) scale(1.04)`;
      }
      if (s2PeopleParallaxRef.current) {
        const px = -smoothX * 16 * motion;
        const py = smoothY * 7 * motion;
        s2PeopleParallaxRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 36px)`;
      }

      const cloudVis = smoothstep(0.49, 0.64, p);
      const fastPhase = smoothstep(0.62, 0.91, p);

      if (!reducedMotion && cloudVis > 0.01) {
        const windSpeedPxPerSec = 52 + Math.pow(fastPhase, 1.3) * 410;
        driftPx -= windSpeedPxPerSec * dt;
      }

      const targetScrollCloudPx = -Math.pow(fastPhase, 1.1) * 2800 * motion;
      const cloudLerp = 1 - Math.exp(-7.5 * dt);
      smoothScrollCloudPx += (targetScrollCloudPx - smoothScrollCloudPx) * cloudLerp;

      if (s2CloudsRef.current) {
        const cursorShiftX = -smoothX * 22 * motion;
        const totalCloudX = driftPx + smoothScrollCloudPx + cursorShiftX;
        s2CloudsRef.current.style.backgroundPosition = `${totalCloudX.toFixed(2)}px 100%`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [cursorRef]);

  // ── Scroll-Driven Timeline Math (2 Scenes + Final Fold-Close Scroll) ──
  // Scene 1 Laptop Glow Beat (0.015 -> 0.20)
  const laptopGlowRaw = clamp01((innerProgress - 0.015) / 0.185);
  const laptopGlowEase = easeOutCubic(laptopGlowRaw);

  // Scene 1 holds through glow climax (0.00 -> 0.25), then smoothly glides out (0.25 -> 0.36)
  const s1FadeOut = smoothstep(0.25, 0.36, innerProgress);
  const s1Opacity = 1 - s1FadeOut;
  const s1GlideY = s1FadeOut * -5.5;

  // Scene 2 Beat 1 (0.29 -> 0.49): 3 Seated People rise smoothly UP from bottom of screen!
  const peopleRiseRaw = clamp01((innerProgress - 0.29) / 0.2);
  const peopleRiseEase = easeOutCubic(peopleRiseRaw);
  const peopleOpacity = smoothstep(0.28, 0.36, innerProgress);
  const peopleTranslateYPct = (1 - peopleRiseEase) * 108;

  // Scene 2 Beat 2 (0.49 -> 0.65): Cloud Sky & Lush Green Meadow emerge smoothly behind the 3 people!
  const bgRevealRaw = clamp01((innerProgress - 0.49) / 0.16);
  const bgRevealEase = easeOutCubic(bgRevealRaw);
  const bgOpacity = smoothstep(0.49, 0.64, innerProgress);
  const cloudsDropYPct = (1 - bgRevealEase) * -8;
  const meadowRiseYPct = (1 - bgRevealEase) * 12;

  // Scene 2 Beat 3 (0.64 -> 0.90): Fast horizontal cloud sky rush!
  const fastCloudPhase = smoothstep(0.64, 0.9, innerProgress);

  // Final Closing Scroll Cue (0.90 -> 0.985): gentle inward pull signaling upcoming paper fold-close!
  const endPull = smoothstep(0.9, 0.985, innerProgress);

  const showInteractiveStage = foldPhase === 'open';
  const isAtCloseScroll = innerProgress >= 0.86;
  const showScrollCue = showInteractiveStage && s1BooksIn && innerProgress < 0.98;

  return (
    <>
      {/* Physical 3D Document Fold Opening & Closing Shell */}
      <DocumentFoldTransition
        project={project}
        phase={foldPhase}
        originRect={activeOriginRect}
        onOpenComplete={handleOpenComplete}
        onCloseComplete={handleCloseComplete}
      />

      {/* Interactive Full-Screen Project Stage (visible while open) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={project.shortLabel}
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className={`fixed inset-0 z-40 overflow-hidden bg-black ${
          showInteractiveStage ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{
          transition: 'opacity 180ms ease-out',
        }}
      >
        {/* Pure black stage + tiny blue halftone dots that light up along the cursor path */}
        <CursorDotField className="fixed inset-0 z-0 h-full w-full" />

        {/* Dual-Layer Analog Black Film Grain matching Page 02 & AskCM seamlessly */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: FINE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '220px 220px',
            opacity: 0.25,
            mixBlendMode: 'screen',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: COARSE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '260px 260px',
            opacity: 0.15,
            mixBlendMode: 'soft-light',
          }}
        />

        {/* Native Scrollable Timeline (data-lenis-prevent blocks outer Lenis hijack!) */}
        <div
          ref={scrollContainerRef}
          tabIndex={-1}
          onScroll={handleInternalScroll}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="relative z-10 h-full w-full overflow-y-auto overscroll-contain focus:outline-none"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* 540vh smooth scroll track: 3D Scene 1 -> Scroll Glow -> 3 People -> Cloud+Meadow -> Fast Clouds -> Fold Close */}
          <div className="relative w-full" style={{ height: '367vh' }}>
            <div
              className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden"
              style={{
                transform: `scale(${(1 - endPull * 0.055).toFixed(4)})`,
                opacity: 1 - endPull * 0.25,
              }}
            >
              {/* ══════════════════════════════════════════════════════════════
                  SCENE 1: Full-Screen Desktop + Mobile 3D Renaissance Study + Nano Banana 16:9 Wings + Laptop Glow
                  - Fits 100% uncropped on every desktop & mobile screen with generous chiaroscuro desk extension!
                 ══════════════════════════════════════════════════════════════ */}
              <AskCMSideCopy
                side="left"
                opacity={s1Opacity}
                active={s1Opacity > 0.6 && foldPhase === 'open'}
                kicker="2.2 · PostgreSQL → ClickHouse"
                title="AI-assisted SQL migration"
                bullets={[
                  'A multi-agent pipeline (OpenAI API) converted all MIS reporting SQL from PostgreSQL to ClickHouse.',
                  'Business logic preserved, guided by a rule set.',
                  'Every file tracked with a CONVERTED / REVIEW / FAILED / SKIPPED status protocol.',
                  'Five undefined custom functions, source-SQL bugs and behaviour differences documented.',
                ]}
                stats={[
                  { value: '739', label: 'SQL files' },
                  { value: '231', label: 'target reports' },
                  { value: '~3.45M', label: 'characters' },
                ]}
              />
              <AskCMSideCopy
                side="right"
                opacity={peopleOpacity}
                active={peopleOpacity > 0.6 && foldPhase === 'open'}
                kicker="The AI agents"
                title="Agents that convert, then check each other"
                bullets={[
                  'Converter agents rewrite every PostgreSQL file into ClickHouse SQL, following the rule set.',
                  'A validator agent reviews every single file before it is accepted.',
                  'Files that need a human are flagged REVIEW, FAILED or SKIPPED, never silently passed.',
                  'Caught behaviour differences such as divide-by-zero returning NULL.',
                ]}
                stats={[
                  { value: '121', label: 'report folders' },
                  { value: 'Every', label: 'file validated' },
                ]}
              />

              <div
                aria-hidden={s1Opacity < 0.02}
                className="pointer-events-none absolute inset-0 flex items-start justify-center overflow-hidden px-2 pt-[56px] pb-10 landscape:items-center landscape:py-10 sm:px-6"
                style={{
                  opacity: s1Opacity,
                  transform: `translate3d(0, ${s1GlideY.toFixed(3)}vh, 0)`,
                  perspective: '1500px',
                }}
              >
                <AskCMTv label="SQL" className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:translate-x-[15vw]">
                <div className="relative aspect-[3040/1600] w-full overflow-hidden [container-type:inline-size]" style={{ borderRadius: '2.4cqw' }}>
                  <div
                    ref={s1StageRef}
                    className="relative h-full w-full will-change-transform"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Ambient laptop screen halo blooming behind scholars when scroll glow intensifies */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[54%] left-[44%] h-[58%] w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(72, 188, 255, 0.34) 0%, rgba(28, 108, 224, 0.14) 45%, rgba(0, 0, 0, 0) 74%)',
                        filter: 'blur(44px)',
                        opacity: 0.2 + laptopGlowEase * 0.8,
                        transform: `scale(${(0.85 + laptopGlowEase * 0.3).toFixed(3)})`,
                      }}
                    />

                    {/* NANO BANANA GENERATIVE REFILL WINGS (z-18): Extended antique standing books + compass (left) & wooden chest + scrolls (right) */}
                    <div
                      className="pointer-events-none absolute z-18"
                      style={{
                        left: `${S1_WING_LEFT.leftPct}%`,
                        top: `${S1_WING_LEFT.topPct}%`,
                        width: `${S1_WING_LEFT.widthPct}%`,
                        height: `${S1_WING_LEFT.heightPct}%`,
                      }}
                    >
                      <img decoding="async"
                        src={S1_WING_LEFT.src}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none object-cover will-change-[transform,opacity]"
                        style={{
                          opacity: s1BooksIn ? 0.94 : 0,
                          transform: s1BooksIn ? 'translate3d(0, 0, 0)' : 'translate3d(-18%, 4%, 0)',
                          transition:
                            'transform 960ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 680ms ease-out',
                        }}
                      />
                    </div>
                    <div
                      className="pointer-events-none absolute z-18"
                      style={{
                        left: `${S1_WING_RIGHT.leftPct}%`,
                        top: `${S1_WING_RIGHT.topPct}%`,
                        width: `${S1_WING_RIGHT.widthPct}%`,
                        height: `${S1_WING_RIGHT.heightPct}%`,
                      }}
                    >
                      <img decoding="async"
                        src={S1_WING_RIGHT.src}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none object-cover will-change-[transform,opacity]"
                        style={{
                          opacity: s1BooksIn ? 0.94 : 0,
                          transform: s1BooksIn ? 'translate3d(0, 0, 0)' : 'translate3d(18%, 4%, 0)',
                          transition:
                            'transform 960ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 680ms ease-out',
                        }}
                      />
                    </div>

                    {/* LAYER 3 (z-10, deepest behind): Surprised Center Scholar */}
                    <div
                      className="pointer-events-none absolute z-10"
                      style={{
                        left: `${S1_BACK_GUY.leftPct}%`,
                        top: `${S1_BACK_GUY.topPct}%`,
                        width: `${S1_BACK_GUY.widthPct}%`,
                        height: `${S1_BACK_GUY.heightPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1BackGuyParallaxRef} className="h-full w-full will-change-transform">
                        <img decoding="async"
                          src={S1_BACK_GUY.src}
                          alt="Surprised scholar peering behind the laptop"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full select-none will-change-[transform,opacity]"
                          style={{
                            opacity: s1BackGuyIn ? 1 : 0,
                            transform: s1BackGuyIn
                              ? 'translate3d(0, 0, 0) scale(1)'
                              : 'translate3d(0, 18%, -120px) scale(0.84)',
                            transition:
                              'transform 880ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 580ms ease-out',
                          }}
                        />
                      </div>
                    </div>

                    {/* LAYER 1 (z-20, enters FIRST!): Silver MacBook & Wax-Seal Parchment Table */}
                    <div
                      className="pointer-events-none absolute z-20"
                      style={{
                        left: `${S1_LAPTOP.leftPct}%`,
                        top: `${S1_LAPTOP.topPct}%`,
                        width: `${S1_LAPTOP.widthPct}%`,
                        height: `${S1_LAPTOP.heightPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1LaptopParallaxRef} className="h-full w-full will-change-transform">
                        <img decoding="async"
                          src={S1_LAPTOP.src}
                          alt="MacBook on parchment with wax seals"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full select-none will-change-[transform,opacity]"
                          style={{
                            opacity: s1LaptopIn ? 1 : 0,
                            transform: s1LaptopIn
                              ? 'translate3d(0, 0, 0) scale(1) rotateX(0deg)'
                              : 'translate3d(0, 22%, -80px) scale(0.86) rotateX(12deg)',
                            filter: 'drop-shadow(0 22px 44px rgba(0, 0, 0, 0.88))',
                            transition:
                              'transform 860ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 540ms ease-out',
                          }}
                        />
                      </div>
                    </div>

                    {/* LAYER 4 (z-22, enters 4th): Right White-Bearded Scholar in Orange Robe + PG->CH Badge */}
                    <div
                      className="pointer-events-none absolute z-22"
                      style={{
                        left: `${S1_RIGHT_GUY.leftPct}%`,
                        top: `${S1_RIGHT_GUY.topPct}%`,
                        width: `${S1_RIGHT_GUY.widthPct}%`,
                        height: `${S1_RIGHT_GUY.heightPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1RightGuyParallaxRef} className="h-full w-full will-change-transform">
                        <img decoding="async"
                          src={S1_RIGHT_GUY.src}
                          alt="Scholar in orange robe pointing at PostgreSQL to ClickHouse migration"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full select-none will-change-[transform,opacity]"
                          style={{
                            opacity: s1RightGuyIn ? 1 : 0,
                            transform: s1RightGuyIn
                              ? 'translate3d(0, 0, 0) scale(1) rotateY(0deg)'
                              : 'translate3d(14%, 4%, -70px) scale(0.92) rotateY(-8deg)',
                            filter: 'drop-shadow(0 18px 36px rgba(0, 0, 0, 0.8))',
                            transition:
                              'transform 900ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 600ms ease-out',
                          }}
                        />
                      </div>
                    </div>

                    {/* LAYER 2 (z-25, enters 2nd — hand rests cleanly OVER laptop edge!): Left Scholar Holding Laptop */}
                    <div
                      className="pointer-events-none absolute z-25"
                      style={{
                        left: `${S1_LEFT_GUY.leftPct}%`,
                        top: `${S1_LEFT_GUY.topPct}%`,
                        width: `${S1_LEFT_GUY.widthPct}%`,
                        height: `${S1_LEFT_GUY.heightPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1LeftGuyParallaxRef} className="h-full w-full will-change-transform">
                        <img decoding="async"
                          src={S1_LEFT_GUY.src}
                          alt="Scholar holding the laptop with Migration progress callouts"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full select-none will-change-[transform,opacity]"
                          style={{
                            opacity: s1LeftGuyIn ? 1 : 0,
                            transform: s1LeftGuyIn
                              ? 'translate3d(0, 0, 0) scale(1) rotateY(0deg)'
                              : 'translate3d(-12%, 5%, -70px) scale(0.92) rotateY(8deg)',
                            filter: 'drop-shadow(0 16px 34px rgba(0, 0, 0, 0.78))',
                            transition:
                              'transform 880ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 580ms ease-out',
                          }}
                        />
                      </div>
                    </div>

                    {/* LAYER 5L (z-26, enters 5th): Left Armillary Sphere, Leather Books, Inkwell & Quill */}
                    <div
                      className="pointer-events-none absolute z-26"
                      style={{
                        left: `${S1_BOOKS_LEFT.leftPct}%`,
                        top: `${S1_BOOKS_LEFT.topPct}%`,
                        width: `${S1_BOOKS_LEFT.widthPct}%`,
                        height: `${S1_BOOKS_LEFT.heightPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1BooksLeftParallaxRef} className="h-full w-full will-change-transform">
                        <img decoding="async"
                          src={S1_BOOKS_LEFT.src}
                          alt="Brass armillary sphere, leather books, and feather quill"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full select-none will-change-[transform,opacity]"
                          style={{
                            opacity: s1BooksIn ? 1 : 0,
                            transform: s1BooksIn
                              ? 'translate3d(0, 0, 0) scale(1)'
                              : 'translate3d(-26%, 6%, -50px) scale(0.9)',
                            filter: 'drop-shadow(0 18px 34px rgba(0, 0, 0, 0.82))',
                            transition:
                              'transform 920ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 620ms ease-out',
                          }}
                        />
                      </div>
                    </div>

                    {/* LAYER 5R (z-26, enters 5th): Right Open Planetary Book, Brass Compass & Star Chart Scroll */}
                    <div
                      className="pointer-events-none absolute z-26"
                      style={{
                        left: `${S1_BOOKS_RIGHT.leftPct}%`,
                        top: `${S1_BOOKS_RIGHT.topPct}%`,
                        width: `${S1_BOOKS_RIGHT.widthPct}%`,
                        height: `${S1_BOOKS_RIGHT.heightPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1BooksRightParallaxRef} className="h-full w-full will-change-transform">
                        <img decoding="async"
                          src={S1_BOOKS_RIGHT.src}
                          alt="Open planetary motion book, brass compass, and star chart"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full select-none will-change-[transform,opacity]"
                          style={{
                            opacity: s1BooksIn ? 1 : 0,
                            transform: s1BooksIn
                              ? 'translate3d(0, 0, 0) scale(1)'
                              : 'translate3d(26%, 6%, -50px) scale(0.9)',
                            filter: 'drop-shadow(0 18px 34px rgba(0, 0, 0, 0.82))',
                            transition:
                              'transform 920ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 620ms ease-out',
                          }}
                        />
                      </div>
                    </div>

                    {/* LAYER 6 (z-35, SCROLL-TRIGGERED!): Exact Real Volumetric Laptop Screen Glow Rays */}
                    <div
                      className="pointer-events-none absolute z-35"
                      style={{
                        left: `${S1_GLOW.leftPct}%`,
                        top: `${S1_GLOW.topPct}%`,
                        width: `${S1_GLOW.widthPct}%`,
                        height: `${S1_GLOW.heightPct}%`,
                        mixBlendMode: 'screen',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div ref={s1GlowParallaxRef} className="h-full w-full will-change-transform">
                        <div ref={s1GlowPulseRef} className="h-full w-full">
                          <img decoding="async"
                            src={S1_GLOW.src}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="h-full w-full select-none will-change-[transform,opacity]"
                            style={{
                              transformOrigin: '44% 72%',
                              opacity: laptopGlowEase,
                              transform: `scale(${(0.72 + laptopGlowEase * 0.28).toFixed(4)}, ${(0.22 + laptopGlowEase * 0.78).toFixed(4)})`,
                              filter: `brightness(${(1 + laptopGlowEase * 0.16).toFixed(3)})`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
              <AskCMCrtGlass on={s1Opacity > 0.9 && foldPhase === 'open'} />
                </div>
                </AskCMTv>
              </div>

              {/* ══════════════════════════════════════════════════════════════
                  SCENE 2: Full-Screen Desktop & Mobile Responsive World!
                  - Desktop landscape: stageH = 100dvh, horizon at bottom 45.2dvh
                  - Mobile portrait: stageH = min(100dvh, 108vw) so all 3 seated people fit 100%
                    inside phone width while sunlit clouds & lush meadow fill 100% of the screen!
                 ══════════════════════════════════════════════════════════════ */}
              <div
                aria-hidden={peopleOpacity < 0.02}
                className="pointer-events-none absolute inset-0 flex items-start justify-center px-2 pt-[56px] pb-10 landscape:items-center landscape:py-10 sm:px-6"
                style={{
                  opacity: peopleOpacity,
                  perspective: '1600px',
                }}
              >
                <AskCMTv label="SQL" className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:-translate-x-[15vw]">
                <div className="relative aspect-[16/9] w-full overflow-hidden [container-type:size]" style={{ borderRadius: '2.4cqw' }}>
                <div
                  ref={s2CameraRef}
                  className="relative h-full w-full will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* ── LAYER A (z-10): Full-Bleed Fast-Racing Seamless Cumulus Cloud Sky ── */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden will-change-[transform,opacity]"
                    style={{
                      bottom: 'calc(min(92cqh, 102cqw) * 0.448)',
                      opacity: bgOpacity,
                      transform: `translate3d(0, ${cloudsDropYPct.toFixed(2)}%, 0) scale(${(1.04 + fastCloudPhase * 0.03).toFixed(4)})`,
                    }}
                  >
                    <div
                      ref={s2CloudsRef}
                      className="h-full w-full will-change-[background-position]"
                      style={{
                        backgroundImage: `url('${S2_CLOUDS_SRC}')`,
                        backgroundRepeat: 'repeat-x',
                        backgroundSize: 'auto 100%',
                        backgroundPosition: '0px 100%',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[16%]"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(210, 224, 236, 0) 0%, rgba(205, 220, 232, 0.34) 100%)',
                      }}
                    />
                  </div>

                  {/* ── LAYER B (z-12): Full-Bleed Lush Green Meadow Below Horizon ── */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-12 overflow-hidden will-change-[transform,opacity]"
                    style={{
                      height: 'calc(min(92cqh, 102cqw) * 0.452)',
                      opacity: bgOpacity,
                      transform: `translate3d(0, ${meadowRiseYPct.toFixed(2)}%, 0)`,
                    }}
                  >
                    <div ref={s2MeadowParallaxRef} className="h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S2_MEADOW_SRC}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none object-cover object-top"
                      />
                    </div>
                  </div>

                  {/* Soft cinematic dark top vignette so Back/title stays crisp over bright blue sky */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-15 h-28"
                    style={{
                      opacity: bgOpacity * 0.85,
                      background:
                        'linear-gradient(180deg, rgba(4, 8, 16, 0.56) 0%, rgba(4, 8, 16, 0.16) 60%, rgba(4, 8, 16, 0) 100%)',
                    }}
                  />

                  {/* ── LAYER C (z-20): 3 Seated Figures Rising UP From Bottom! ── */}
                  <div
                    className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center will-change-transform"
                    style={{
                      transform: `translate3d(0, ${peopleTranslateYPct.toFixed(2)}%, 0)`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div
                      ref={s2PeopleParallaxRef}
                      className="relative flex h-full w-full items-end justify-center will-change-transform"
                    >
                      <img decoding="async"
                        src={S2_PEOPLE_SRC}
                        alt="Three seated figures with OpenAI, ME, and Claude heads collaborating at a wooden table"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="w-auto max-w-none select-none"
                        style={{
                          height: 'min(92cqh, 102cqw)',
                          filter:
                            bgOpacity > 0.25
                              ? 'drop-shadow(0 18px 26px rgba(12, 22, 6, 0.52))'
                              : 'drop-shadow(0 24px 44px rgba(0, 0, 0, 0.92))',
                          transition: 'filter 500ms ease-out',
                        }}
                      />
                    </div>
                  </div>
                </div>
                <AskCMCrtGlass on={peopleOpacity > 0.9 && foldPhase === 'open'} />
                </div>
                </AskCMTv>
              </div>

              {/* Quiet Downward Scroll Cue (transitions into "Scroll to fold & close" at the end!) */}
              {showScrollCue && (
                <button
                  type="button"
                  onClick={handleScrollNext}
                  aria-label={isAtCloseScroll ? 'Scroll to fold and close' : 'Scroll AI-Assisted SQL Migration'}
                  className="pointer-events-auto absolute bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-white/90 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white focus:outline-none sm:bottom-6"
                >
                  <ArrowDown className="size-3.5 animate-bounce" />
                  <span>{isAtCloseScroll ? 'Scroll to fold & close' : 'Scroll'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Subtle Unifying Top Film Grain Pass */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            backgroundImage: FINE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
            opacity: 0.08 * (1 - bgOpacity * 0.45),
            mixBlendMode: 'overlay',
          }}
        />

        {/* Minimal Top-Left Bar: Back Button + AI-Assisted SQL Migration ONLY */}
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
