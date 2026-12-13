import { CursorDotField } from './CursorDotField';
import { useEffect, useRef, useState } from 'react';
import {
  PORTFOLIO_PROJECTS,
  type PortfolioProject,
  type ProjectIconGlyph,
} from '../data/projects';

const HAND_FOLDER_URL = '/assets/cinema/hand_folder_wide.webp';

// Center of the blue folder top opening slot inside the full-viewport icon canopy
const SLOT_X_PCT = 50.0;
const SLOT_Y_PCT = 47.0;

// Narrow screens: two tidy rows of three above the folder
const MOBILE_SPOTS = [
  { x: 20, y: 12 },
  { x: 50, y: 10 },
  { x: 80, y: 12 },
  { x: 20, y: 30 },
  { x: 50, y: 28 },
  { x: 80, y: 30 },
];

// Dual-layer monochrome photographic 35mm film grain matching the heavy analog grain of hand_folder_cutout.png
const FILM_GRAIN_FINE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23g)' opacity='0.95'/%3E%3C/svg%3E\")";

const FILM_GRAIN_COARSE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.44' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23c)' opacity='0.9'/%3E%3C/svg%3E\")";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Minimal, clean geometric SVG glyph for each of the 8 resume projects.
 */
function ProjectMinimalGlyph({ glyph }: { glyph: ProjectIconGlyph }) {
  const stroke = 'currentColor';
  switch (glyph) {
    case 'askcm':
      // Multi-agent analytics nodes + query spark
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
          <circle cx="14" cy="7.5" r="2.6" stroke={stroke} strokeWidth="1.5" />
          <circle cx="7.5" cy="19.5" r="2.4" stroke={stroke} strokeWidth="1.5" />
          <circle cx="20.5" cy="19.5" r="2.4" stroke={stroke} strokeWidth="1.5" />
          <path
            d="M12.6 9.8L8.9 17.2M15.4 9.8L19.1 17.2M10 19.5H18"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sql-migration':
      // PostgreSQL -> ClickHouse database transfer arrow
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
          <ellipse cx="9" cy="8.5" rx="4.5" ry="2.1" stroke={stroke} strokeWidth="1.4" />
          <path d="M4.5 8.5V14C4.5 15.2 6.5 16.1 9 16.1C11.5 16.1 13.5 15.2 13.5 14V8.5" stroke={stroke} strokeWidth="1.4" />
          <path d="M16 14H23.5M20.8 11.2L23.5 14L20.8 16.8" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 20.5H23" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'validation-agent':
      // Dual-source comparison & verified check
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
          <rect x="4.5" y="6" width="8" height="10" rx="1.4" stroke={stroke} strokeWidth="1.4" />
          <rect x="15.5" y="6" width="8" height="10" rx="1.4" stroke={stroke} strokeWidth="1.4" opacity="0.7" />
          <path d="M9.5 21L12.5 23.5L18.5 18" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'mis-explainer':
      // Code parsing -> plain-English docs
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
          <path d="M9.5 9.5L5.5 13.5L9.5 17.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.5 9.5L18.5 13.5L14.5 17.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
          <path d="M7 22H21" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'mlops-pipelines':
      // Branching data + MLflow pipeline
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
          <circle cx="6.5" cy="14" r="2.1" stroke={stroke} strokeWidth="1.4" />
          <circle cx="21.5" cy="8.5" r="2.1" stroke={stroke} strokeWidth="1.4" />
          <circle cx="21.5" cy="19.5" r="2.1" stroke={stroke} strokeWidth="1.4" />
          <path
            d="M8.6 14H14C15.5 14 16 8.5 19.4 8.5M14 14C15.5 14 16 19.5 19.4 19.5"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'job-platform':
      // Seven-agent orchestrator hub
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
          <circle cx="14" cy="14" r="3" stroke={stroke} strokeWidth="1.5" />
          <circle cx="14" cy="14" r="8.2" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.8" />
          <circle cx="14" cy="5.8" r="1.4" fill={stroke} />
          <circle cx="21.2" cy="18.2" r="1.4" fill={stroke} />
          <circle cx="6.8" cy="18.2" r="1.4" fill={stroke} />
        </svg>
      );
  }
}

export interface FolderRevealStageProps {
  /** Overall page scroll progress 0..1 */
  scrollProgress: number;
  /** 0 → 1 while the screen hands over to Skills (icons return, hand leaves) */
  exitProgress?: number;
  /** Normalized cursor -1..1 */
  cursorRef: React.RefObject<{ x: number; y: number }>;
  /** Active project ID while opening/open/closing (hides stationary icon so physical fold transition IS the icon!) */
  activeProjectId: string | null;
  /** Registers a live DOMRect getter for each project's exact folded paper sheet */
  onRegisterIconRectGetter?: (getter: (projectId: string) => DOMRect | null) => void;
  /** Fires when user clicks a folded project icon, passing its exact paper sheet rect */
  onOpenProject: (project: PortfolioProject, originRect: DOMRect) => void;
}

/**
 * Page 02 — Textured Analog-Grain Dark Stage + Parallax Hand Holding Folder +
 * 8 Minimal Folded-Document Project Icons emerging from the glowing blue folder.
 */
export function FolderRevealStage({
  scrollProgress,
  exitProgress = 0,
  cursorRef,
  activeProjectId,
  onRegisterIconRectGetter,
  onOpenProject,
}: FolderRevealStageProps) {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef<HTMLDivElement | null>(null);
  const lipFlareRef = useRef<HTMLDivElement | null>(null);
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);
  const paperSheetRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const preloadedAskCMRef = useRef(false);
  const projectOpen = Boolean(activeProjectId);

  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;
  const exitRef = useRef(exitProgress);
  exitRef.current = exitProgress;

  useEffect(() => {
    if (!onRegisterIconRectGetter) return;
    onRegisterIconRectGetter((projectId: string) => {
      const sheet = paperSheetRefs.current[projectId];
      return sheet ? sheet.getBoundingClientRect() : null;
    });
  }, [onRegisterIconRectGetter]);

  // Enable clicking the folded project icons as soon as they bloom above the glowing folder on Page 02
  const iconsInteractive = scrollProgress >= 0.72 && !projectOpen && exitProgress < 0.02;

  // Silently preload AskCM Scene 1, Scene 2 & Scene 3 layers once user reaches Page 02 so unfold is instant
  useEffect(() => {
    if (scrollProgress < 0.72 || preloadedAskCMRef.current) return;
    preloadedAskCMRef.current = true;
    const urls = [
      '/assets/askcm/askcm_s1_doc.webp',
      '/assets/askcm/askcm_s1_guy.webp',
      '/assets/askcm/askcm_s1_hand_1.webp',
      '/assets/askcm/askcm_s1_hand_2.webp',
      '/assets/askcm/askcm_s1_hand_3.webp',
      '/assets/askcm/askcm_s1_hand_4.webp',
      '/assets/askcm/askcm_s2_sky.webp',
      '/assets/askcm/askcm_s2_frame.webp',
      '/assets/askcm/askcm_s2_hand_tl.webp',
      '/assets/askcm/askcm_s2_hand_tr.webp',
      '/assets/askcm/askcm_s2_hand_bl.webp',
      '/assets/askcm/askcm_s2_hand_br.webp',
      '/assets/askcm/askcm_s2_back_tl.webp',
      '/assets/askcm/askcm_s2_back_tr.webp',
      '/assets/askcm/askcm_s2_back_br.webp',
      '/assets/askcm/askcm_s3_window.webp',
      '/assets/askcm/askcm_s3_clock.webp',
      '/assets/askcm/askcm_s3_clock_back.webp',
      '/assets/askcm/askcm_s3_hand.webp',
      '/assets/askcm/askcm_s4_left.webp',
      '/assets/askcm/askcm_s4_right.webp',
      '/assets/askcm/askcm_s4_paper.webp',
      '/assets/sql/sql_s1_laptop.webp',
      '/assets/sql/sql_s1_left_guy.webp',
      '/assets/sql/sql_s1_back_guy.webp',
      '/assets/sql/sql_s1_right_guy.webp',
      '/assets/sql/sql_s1_books_left.webp',
      '/assets/sql/sql_s1_books_right.webp',
      '/assets/sql/sql_s1_wing_left.webp',
      '/assets/sql/sql_s1_wing_right.webp',
      '/assets/sql/sql_s1_glow.webp',
      '/assets/sql/sql_s2_people.webp',
      '/assets/sql/sql_s2_clouds.webp',
      '/assets/sql/sql_s2_meadow.webp',
      '/assets/validation/val_s1_bg.webp',
      '/assets/validation/val_s1_char.webp',
      '/assets/validation/val_s2_bg.webp',
      '/assets/validation/val_s2_char.webp',
      '/assets/validation/val_s3_bg.webp',
      '/assets/validation/val_s3_char.webp',
      '/assets/validation/val_s4_scene.webp',
      '/assets/monitoring/mon_s1_robot.webp',
      '/assets/monitoring/mon_s1_human.webp',
      '/assets/monitoring/mon_s1_spark.webp',
      '/assets/monitoring/mon_s2_crt.webp',
      '/assets/monitoring/mon_s2_wirehand.webp',
      '/assets/monitoring/mon_s2_humanhand.webp',
      '/assets/monitoring/mon_s2_starburst.webp',
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, [scrollProgress]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let smoothCurX = 0;
    let smoothCurY = 0;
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

      const sp = scrollRef.current;
      const motion = reducedMotion ? 0 : 1;

      const cur = cursorRef.current;
      const alpha = 1 - Math.exp(-6.5 * dt);
      smoothCurX += (cur.x - smoothCurX) * alpha;
      smoothCurY += (cur.y - smoothCurY) * alpha;

      // Stage visibility: fades in cleanly once Page 01 reaches deep darkness (0.50 -> 0.58)
      const stageVis = clamp01((sp - 0.5) / 0.08);
      if (stageContainerRef.current) {
        stageContainerRef.current.style.opacity = stageVis.toFixed(4);
      }

      // 1. Hand + Folder Glide In From Left -> Center (0.54 -> 0.72)
      const entryRaw = clamp01((sp - 0.54) / 0.18);
      const entry = easeOutCubic(entryRaw);

      // 2. Folder Opens + Soft Bloom + All 8 Folded Project Pages Emerge (0.66 -> 0.88, holding calmly through 1.00!)
      const openRaw = clamp01((sp - 0.66) / 0.22);
      const openEase = easeInOutCubic(openRaw);

      // Handoff to Skills: icons slip back into the folder, then the hand glides off to the left
      const ex = exitRef.current;
      const collapse = 1 - easeInOutCubic(clamp01(ex / 0.3));
      const leave = easeInOutCubic(clamp01((ex - 0.25) / 0.5));
      const slideX = (1 - entry) * -78 - leave * 118;
      const slideY = (1 - entry) * 7;
      const wristTilt = (1 - entry) * -5.5;
      const settleScale = 0.94 + entry * 0.06 + openEase * 0.025;
      const px = -smoothCurX * 14 * motion * entry;
      const py = -smoothCurY * 9 * motion * entry;
      const breathY = Math.sin(elapsed * 1.15) * 3.2 * motion * entry;

      if (rigRef.current) {
        rigRef.current.style.transform = `translate3d(calc(${slideX.toFixed(3)}vw + ${px.toFixed(2)}px), calc(${slideY.toFixed(3)}vh + ${(py + breathY).toFixed(2)}px), 0) rotate(${wristTilt.toFixed(3)}deg) scale(${settleScale.toFixed(4)})`;
      }

      if (auraRef.current) {
        const cobaltPulse = 0.88 + 0.12 * Math.sin(elapsed * 1.6 * motion);
        const auraOpacity = entry * (0.48 + openEase * 0.34) * cobaltPulse * (1 - leave);
        auraRef.current.style.opacity = auraOpacity.toFixed(3);
      }

      if (burstRef.current) {
        const flicker = 0.94 + 0.06 * Math.sin(elapsed * 3.1 * motion);
        const burstOpacity = Math.pow(openEase, 0.75) * flicker * collapse;
        const burstScaleX = 0.38 + openEase * 0.72;
        const burstScaleY = 0.25 + openEase * 0.88;
        burstRef.current.style.opacity = burstOpacity.toFixed(3);
        burstRef.current.style.transform = `translate(-50%, -50%) scale(${burstScaleX.toFixed(3)}, ${burstScaleY.toFixed(3)})`;
      }

      if (lipFlareRef.current) {
        const lipOpacity = Math.pow(openEase, 0.65) * 0.95 * collapse;
        lipFlareRef.current.style.opacity = lipOpacity.toFixed(3);
        lipFlareRef.current.style.transform = `translate(-50%, -50%) scaleX(${(0.45 + openEase * 0.6).toFixed(3)})`;
      }

      // 3. Staggered 8 Minimal Folded-Document Project Icons Emerging From the Folder Lip
      for (let i = 0; i < PORTFOLIO_PROJECTS.length; i++) {
        const el = iconRefs.current[i];
        if (!el) continue;
        const spec = PORTFOLIO_PROJECTS[i];

        const localRaw = clamp01((openRaw - spec.startAt) / (spec.endAt - spec.startAt));
        const localEase = easeOutCubic(localRaw) * collapse;

        const arcLift = Math.sin(localEase * Math.PI) * -3.6;
        const compact = window.innerWidth < 700;
        const tx = compact ? MOBILE_SPOTS[i % MOBILE_SPOTS.length].x : spec.targetX;
        const ty = compact ? MOBILE_SPOTS[i % MOBILE_SPOTS.length].y : spec.targetY;
        const curX = SLOT_X_PCT + (tx - SLOT_X_PCT) * localEase;
        const curY = SLOT_Y_PCT + (ty - SLOT_Y_PCT) * localEase + arcLift;

        const floatY = Math.sin(elapsed * 1.35 + spec.floatPhase) * 4.5 * motion * localEase;
        const iconPx = -smoothCurX * 15 * spec.depth * motion * localEase;
        const iconPy = -smoothCurY * 10 * spec.depth * motion * localEase;

        const scale = 0.26 + localEase * 0.74;
        const rot = spec.tiltStart + (spec.tiltEnd - spec.tiltStart) * localEase;
        const opacity = clamp01(localRaw * 2.5) * collapse;

        el.style.left = `${curX.toFixed(3)}%`;
        el.style.top = `${curY.toFixed(3)}%`;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(calc(-50% + ${iconPx.toFixed(2)}px), calc(-50% + ${(iconPy + floatY).toFixed(2)}px), 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [cursorRef]);

  const handleProjectClick = (
    project: PortfolioProject,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (!iconsInteractive) return;
    if (project.available) {
      setNotice(null);
      const sheetEl = paperSheetRefs.current[project.id];
      const rect = sheetEl ? sheetEl.getBoundingClientRect() : e.currentTarget.getBoundingClientRect();
      onOpenProject(project, rect);
      return;
    }

    setNotice(`${project.screenCode} · ${project.fullTitle} — coming next. Open 2.1, 2.2, 2.3, or 2.4 to explore.`);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 3400);
  };

  return (
    <div
      ref={stageContainerRef}
      aria-label="Project archive folder"
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#040508]"
      style={{ opacity: 0 }}
    >
      {/* Subtle dark nocturnal vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 54%, rgba(20, 32, 56, 0.3) 0%, rgba(5, 6, 10, 0.94) 68%, #030406 100%)',
        }}
      />

      {/* hint, top-left */}
      <p
        aria-hidden={!iconsInteractive}
        className="pointer-events-none absolute top-5 left-5 z-30 max-w-[70vw] font-mono text-[11px] tracking-[0.2em] text-white/70 uppercase transition-opacity duration-500 sm:top-8 sm:left-9 sm:text-xs"
        style={{ opacity: iconsInteractive ? 1 : 0 }}
      >
        <span className="mr-2 inline-block size-1.5 animate-pulse rounded-full bg-[#58b8ff] align-middle shadow-[0_0_10px_#58b8ff]" />
        Touch the icons to explore the projects
      </p>

      {/* Tiny blue halftone dots that light up along the cursor path */}
      <CursorDotField className="absolute inset-0 h-full w-full" />

      {/* Dual-Scale Film Grain Layers — rich 35mm analog grain matching hand_folder_cutout.png seamlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: FILM_GRAIN_FINE_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '210px 210px',
          opacity: 0.28,
          mixBlendMode: 'screen',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: FILM_GRAIN_COARSE_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '260px 260px',
          opacity: 0.16,
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Full-Viewport Responsive Stage (ZERO 16:9 box letterboxing — forearm extends all the way to left edge in full screen!) */}
      <div className="relative h-full w-full">
        <div ref={rigRef} className="relative h-full w-full will-change-transform">
          {/* Layer A: Tightly Cropped & Extended Forearm + Blue Folder Anchor (2820x760 = 3.71:1, folder center X = 57.45%)
              height = clamp(240px, 56dvh, 66vw) guarantees:
              - Folder always occupies a clean ~56% lower stage so the upper 44% stays 100% open for all 8 folded project pages!
              - Extended forearm reaches x=0 left edge seamlessly across 16:10, 16:9, 2:1 full-screen, and 21:9 ultrawide! */}
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 z-20"
            style={{
              height: 'clamp(240px, 56dvh, 66vw)',
              aspectRatio: '2820 / 760',
              transform: 'translateX(-57.45%)',
            }}
          >
            {/* Soft Cobalt Ambient Underglow Behind the Blue Folder (pure soft bloom — ZERO glow lines!) */}
            <div
              ref={auraRef}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full"
              style={{
                left: '57.45%',
                top: '42%',
                width: '30%',
                height: '86%',
                transform: 'translate(-50%, -50%)',
                background:
                  'radial-gradient(circle, rgba(64, 134, 255, 0.44) 0%, rgba(32, 86, 224, 0.18) 46%, rgba(0, 0, 0, 0) 76%)',
                filter: 'blur(42px)',
                opacity: 0,
              }}
            />

            {/* Pure Soft Cool-Blue & White Atmospheric Glow Rising Gently From Folder Opening (NO conic-gradient ray lines!) */}
            <div
              ref={burstRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-10 will-change-transform"
              style={{
                left: '57.45%',
                top: '4%',
                width: '32%',
                height: '76%',
                mixBlendMode: 'screen',
                opacity: 0,
              }}
            >
              {/* Soft natural inverse-square cool-white/cobalt bloom — zero lines, zero orange tint */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 46% 42% at 50% 66%, rgba(235, 248, 255, 0.52) 0%, rgba(126, 188, 255, 0.25) 28%, rgba(62, 128, 245, 0.08) 54%, rgba(0, 0, 0, 0) 80%)',
                  filter: 'blur(26px)',
                }}
              />
            </div>

            {/* Exact Studio Cutout of Extended Forearm + Hand Holding Glowing Blue Folder */}
            <img decoding="async"
              src={HAND_FOLDER_URL}
              alt="Hand holding glowing blue project folder"
              draggable={false}
              referrerPolicy="no-referrer"
              className="pointer-events-none relative z-20 h-full w-full select-none object-contain"
            />

            {/* Subtle Luminous Inner Folder Paper Slit Highlight (soft white-blue lip bloom, zero hard lines) */}
            <div
              ref={lipFlareRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-22 will-change-transform"
              style={{
                left: '57.45%',
                top: '12.5%',
                width: '19.5%',
                height: '11%',
                mixBlendMode: 'screen',
                opacity: 0,
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 50% 42% at 50% 52%, rgba(255, 255, 255, 0.85) 0%, rgba(186, 224, 255, 0.36) 46%, rgba(92, 162, 255, 0.08) 76%, rgba(0, 0, 0, 0) 100%)',
                  filter: 'blur(8px)',
                }}
              />
            </div>
          </div>

          {/* Layer B (z-25): 8 Minimal Folded-Document Project Pages fanning cleanly above the folder & always 100% clickable! */}
          <div className="pointer-events-none absolute inset-0 z-25 mx-auto max-w-[1480px]">
            {PORTFOLIO_PROJECTS.map((project, idx) => (
              <div
                key={project.id}
                ref={(el) => {
                  iconRefs.current[idx] = el;
                }}
                className={`absolute z-25 will-change-transform ${
                  iconsInteractive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                style={{
                  left: `${SLOT_X_PCT}%`,
                  top: `${SLOT_Y_PCT}%`,
                  width: 'clamp(50px, 5.2vw, 76px)',
                  opacity: 0,
                }}
              >
                <button
                  type="button"
                  onClick={(e) => handleProjectClick(project, e)}
                  title={`${project.screenCode} · ${project.fullTitle}`}
                  aria-label={`Open ${project.fullTitle}`}
                  className="group relative flex w-full cursor-pointer flex-col items-center focus:outline-none"
                >
                  {/* Minimal Folded Paper Sheet Icon (hidden while this exact document is unfolded on screen) */}
                  <span
                    ref={(el) => {
                      paperSheetRefs.current[project.id] = el;
                    }}
                    className="relative block aspect-[1/1.18] w-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.08] group-focus-visible:-translate-y-1.5 group-focus-visible:scale-[1.08]"
                    style={{
                      opacity: activeProjectId === project.id ? 0 : 1,
                      filter: `drop-shadow(0 6px 16px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 14px ${project.accentGlow})`,
                    }}
                  >
                    {/* Folded Paper Body (dog-eared top-right clip) */}
                    <span
                      className="relative flex h-full w-full items-center justify-center overflow-hidden border transition-colors duration-300"
                      style={{
                        clipPath: 'polygon(0 0, 72% 0, 100% 24%, 100% 100%, 0 100%)',
                        borderRadius: '4px',
                        background: project.available
                          ? 'linear-gradient(155deg, rgba(244, 248, 255, 0.95) 0%, rgba(214, 226, 245, 0.9) 100%)'
                          : 'linear-gradient(155deg, rgba(26, 32, 46, 0.92) 0%, rgba(12, 16, 25, 0.95) 100%)',
                        borderColor: project.available
                          ? 'rgba(255, 255, 255, 0.9)'
                          : 'rgba(196, 214, 242, 0.28)',
                        color: project.available ? '#0a1428' : '#e6eefc',
                      }}
                    >
                      {/* Subtle vertical center fold crease indicating this document unfolds open */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2"
                        style={{
                          background: project.available
                            ? 'linear-gradient(180deg, rgba(14,24,48,0.06) 0%, rgba(14,24,48,0.18) 50%, rgba(14,24,48,0.06) 100%)'
                            : 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.03) 100%)',
                        }}
                      />

                      {/* Minimal Geometric Project Glyph */}
                      <ProjectMinimalGlyph glyph={project.glyph} />

                    </span>

                    {/* Realistic Folded Top-Right Dog-Ear Flap */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 h-[24%] w-[28%] origin-bottom-left transition-transform duration-300 ease-out group-hover:scale-110"
                      style={{
                        clipPath: 'polygon(0 0, 0 100%, 100% 100%)',
                        background: project.available
                          ? 'linear-gradient(225deg, rgba(140, 168, 214, 0.95) 0%, rgba(182, 202, 232, 0.95) 100%)'
                          : 'linear-gradient(225deg, rgba(72, 88, 118, 0.9) 0%, rgba(44, 54, 76, 0.95) 100%)',
                        boxShadow: '-1px 1px 4px rgba(0, 0, 0, 0.35)',
                      }}
                    />
                  </span>

                  {/* Clean Minimal Project Label Underneath */}
                  <span
                    className={`mt-1.5 w-max max-w-[92px] text-center font-mono text-[9px] leading-[1.2] tracking-[0.05em] transition-colors duration-200 sm:max-w-[138px] sm:text-[10px] ${
                      project.available
                        ? 'font-semibold text-[#f5f9ff] group-hover:text-white'
                        : 'text-[#b8c8e2]/85 group-hover:text-[#edf4ff]'
                    }`}
                    style={{
                      textShadow: '0 2px 10px rgba(0, 0, 0, 0.96)',
                    }}
                  >
                    {project.shortLabel}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unifying Top Grain Pass so Hand Cutout & Dark Backdrop Share One Cohesive 35mm Film Stock */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-35"
        style={{
          backgroundImage: FILM_GRAIN_FINE_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
          opacity: 0.11,
          mixBlendMode: 'overlay',
        }}
      />

      {/* Quiet Toast Feedback when clicking non-active 2.2–2.8 icons */}
      {notice && !projectOpen && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-7 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/15 bg-black/75 px-4 py-1.5 font-mono text-[11px] tracking-[0.06em] text-[#dce8fa] backdrop-blur-md"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
