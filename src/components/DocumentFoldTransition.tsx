import { useEffect, useRef } from 'react';
import type { PortfolioProject } from '../data/projects';

// Dual-layer analog film grain matching Page 02 & inner project dark stages
const FINE_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.94'/%3E%3C/svg%3E\")";

export type FoldMotionState = 'opening' | 'open' | 'closing';

export interface DocumentFoldTransitionProps {
  project: PortfolioProject;
  /** Current transition state driven by the host project stage */
  phase: FoldMotionState;
  /** Exact bounding rect of the paper icon sheet on Page 02 */
  originRect: DOMRect | null;
  /** Called once the opening fold completes and inner stage should take over */
  onOpenComplete: () => void;
  /** Called once the closing fold finishes docking inside the icon */
  onCloseComplete: () => void;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Minimal geometric glyph matching the exact icon on Page 02 so the folded cover
 * transforms seamlessly out of (and back into!) the clicked project icon.
 */
function CoverGlyph({ id }: { id: string }) {
  if (id === 'askcm') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
        <circle cx="14" cy="7.5" r="2.6" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="7.5" cy="19.5" r="2.4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="20.5" cy="19.5" r="2.4" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12.6 9.8L8.9 17.2M15.4 9.8L19.1 17.2M10 19.5H18"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === 'validation-agent') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
        <rect x="4.5" y="6" width="8" height="10" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
        <rect
          x="15.5"
          y="6"
          width="8"
          height="10"
          rx="1.4"
          stroke="currentColor"
          strokeWidth="1.4"
          opacity="0.7"
        />
        <path
          d="M9.5 21L12.5 23.5L18.5 18"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'scale-monitoring') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
        <path
          d="M4 15.5H8.5L11.2 9L14.8 19.5L17.8 12.5L20 15.5H24"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="15.5" r="1.4" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" fill="none" className="h-[46%] w-[46%]" aria-hidden="true">
      <ellipse cx="9" cy="8.5" rx="4.5" ry="2.1" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M4.5 8.5V14C4.5 15.2 6.5 16.1 9 16.1C11.5 16.1 13.5 15.2 13.5 14V8.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M16 14H23.5M20.8 11.2L23.5 14L20.8 16.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15 20.5H23" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/**
 * Physical 3D Document Fold Transition:
 * - Driven via a single precision requestAnimationFrame timeline (no CSS double-mount glitches!).
 * - OPENING (0 -> 1 over 880ms):
 *     • 0.00 -> 0.42: Exact folded paper document lifts off the Page 02 icon's exact (left, top, width, height)
 *       and glides smoothly to center screen while scaling into a tactile closed folio.
 *     • 0.30 -> 0.86: The front paper cover leaf physically hinges open 180deg along its left spine
 *       with dynamic directional crease lighting & cast shadow, revealing the dark analog-grain interior.
 *     • 0.56 -> 1.00: The unfolded dark spread seamlessly expands to 100vw x 100vh full screen!
 * - CLOSING (1 -> 0 over 840ms):
 *     • Exact physical mirror in reverse: full-screen dark spread pulls into the open folio -> front
 *       paper cover physically folds shut 180deg -> folded paper document arcs back & docks pixel-exact
 *       inside the live Page 02 icon while Page 02 smoothly reveals underneath!
 */
export function DocumentFoldTransition({
  project,
  phase,
  originRect,
  onOpenComplete,
  onCloseComplete,
}: DocumentFoldTransitionProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const coverLeafRef = useRef<HTMLDivElement | null>(null);
  const coverSheenRef = useRef<HTMLDivElement | null>(null);
  const innerShadowRef = useRef<HTMLDivElement | null>(null);
  const spineGlowRef = useRef<HTMLDivElement | null>(null);

  const onOpenCompleteRef = useRef(onOpenComplete);
  onOpenCompleteRef.current = onOpenComplete;
  const onCloseCompleteRef = useRef(onCloseComplete);
  onCloseCompleteRef.current = onCloseComplete;
  const originRectRef = useRef(originRect);
  originRectRef.current = originRect;

  useEffect(() => {
    if (phase === 'open') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      if (phase === 'opening') onOpenCompleteRef.current();
      else onCloseCompleteRef.current();
      return;
    }

    const isOpening = phase === 'opening';
    const durationMs = isOpening ? 880 : 840;
    const startTime = performance.now();
    let rafId = 0;
    let disposed = false;

    const applyFrame = (p: number) => {
      // p = 0 -> folded document sitting pixel-exact on Page 02 icon
      // p = 1 -> fully unfolded dark spread covering 100vw x 100vh
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const rect = originRectRef.current;

      const iconW = rect ? rect.width : 64;
      const iconH = rect ? rect.height : 76;
      const iconCx = rect ? rect.left + iconW / 2 : vw / 2;
      const iconCy = rect ? rect.top + iconH / 2 : vh / 2;

      // Mid-stage centered folded folio dimensions (natural paper proportion, slightly larger on desktop)
      const midH = Math.min(vh * 0.56, vw * 0.72);
      const midW = midH * (iconW / Math.max(iconH, 1));

      // Phase A (0.00 -> 0.44): Lift off icon & glide smoothly to centered folio
      const liftT = easeOutCubic(clamp01(p / 0.44));
      // Phase B (0.28 -> 0.84): Hinge front paper cover physically open 0deg -> -178deg
      const hingeT = easeInOutCubic(clamp01((p - 0.28) / 0.56));
      // Phase C (0.50 -> 1.00): Expand unfolded interior spread seamlessly to full 100vw x 100vh!
      const expandT = easeInOutCubic(clamp01((p - 0.5) / 0.5));

      // Interpolate width & height smoothly: icon -> mid folio -> full screen
      const baseW = lerp(iconW, midW, liftT);
      const baseH = lerp(iconH, midH, liftT);
      const curW = lerp(baseW, vw + 4, expandT);
      const curH = lerp(baseH, vh + 4, expandT);

      // Interpolate center position smoothly: icon center -> viewport center
      // Subtle organic lift arc along Y so flight feels weightless and tactile
      const arcY = Math.sin(liftT * Math.PI) * -18 * (1 - expandT);
      const curCx = lerp(iconCx, vw / 2, liftT);
      const curCy = lerp(iconCy, vh / 2, liftT) + arcY;

      // Subtle 3D tilt during flight that flattens cleanly as document reaches full screen
      const tiltX = Math.sin(liftT * Math.PI) * 14 * (1 - expandT);
      const tiltY = lerp(iconCx < vw / 2 ? 12 : -12, 0, easeOutCubic(clamp01(p / 0.65))) * (1 - expandT);
      const borderRad = lerp(4, 0, expandT);

      // Cover hinge angle: 0deg (closed white folded paper) -> -178deg (swung open revealing dark stage!)
      const coverAngle = -178 * hingeT;
      // Cover leaf smoothly dissolves once swung past 115deg and screen expands to full viewport
      const coverOpacity = 1 - clamp01((hingeT - 0.64) / 0.32);

      // Backdrop darkens smoothly behind the unfolding document on open, and reveals Page 02 early on close!
      const bgAlpha = isOpening
        ? easeInOutCubic(clamp01((p - 0.14) / 0.68))
        : easeInOutCubic(clamp01((p - 0.18) / 0.58));

      if (backdropRef.current) {
        backdropRef.current.style.opacity = bgAlpha.toFixed(4);
      }

      if (sheetRef.current) {
        sheetRef.current.style.width = `${curW.toFixed(2)}px`;
        sheetRef.current.style.height = `${curH.toFixed(2)}px`;
        sheetRef.current.style.left = `${(curCx - curW / 2).toFixed(2)}px`;
        sheetRef.current.style.top = `${(curCy - curH / 2).toFixed(2)}px`;
        sheetRef.current.style.borderRadius = `${borderRad.toFixed(2)}px`;
        sheetRef.current.style.transform = `perspective(2000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        // Deep floating shadow while mid-air, flattens cleanly at full screen
        const shadowAlpha = (1 - expandT) * 0.72;
        sheetRef.current.style.boxShadow = `0 ${(12 + liftT * 26).toFixed(1)}px ${(24 + liftT * 52).toFixed(1)}px rgba(0, 0, 0, ${shadowAlpha.toFixed(3)}), 0 0 ${(18 * (1 - expandT)).toFixed(1)}px rgba(118, 190, 255, ${(0.38 * (1 - expandT)).toFixed(3)})`;
      }

      if (coverLeafRef.current) {
        coverLeafRef.current.style.transform = `rotateY(${coverAngle.toFixed(2)}deg)`;
        coverLeafRef.current.style.opacity = coverOpacity.toFixed(4);
      }

      if (coverSheenRef.current) {
        // Specular light sweeps realistically across paper cover as it tilts past 45deg -> 90deg
        const sheen = Math.sin(hingeT * Math.PI) * 0.65;
        coverSheenRef.current.style.opacity = sheen.toFixed(3);
      }

      if (innerShadowRef.current) {
        // Cast shadow falls across interior page from spine when cover is half-open, fades as it opens flat
        const castShadow = Math.sin(hingeT * Math.PI) * 0.78 * (1 - expandT * 0.8);
        innerShadowRef.current.style.opacity = castShadow.toFixed(3);
      }

      if (spineGlowRef.current) {
        const glow = Math.sin(hingeT * Math.PI) * (1 - expandT);
        spineGlowRef.current.style.opacity = glow.toFixed(3);
      }
    };

    // Paint initial frame immediately so there is zero 1-frame flash
    applyFrame(isOpening ? 0 : 1);

    const tick = (now: number) => {
      if (disposed) return;
      const raw = clamp01((now - startTime) / durationMs);
      const p = isOpening ? raw : 1 - raw;
      applyFrame(p);

      if (raw >= 1) {
        if (isOpening) onOpenCompleteRef.current();
        else onCloseCompleteRef.current();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [phase]);

  if (phase === 'open') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      style={{ perspective: '2000px' }}
    >
      {/* Smooth nocturnal backdrop veil behind the unfolding/closing paper document */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#040508]"
        style={{ opacity: phase === 'opening' ? 0 : 1 }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: FINE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '220px 220px',
            opacity: 0.25,
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* The Physical 3D Document Sheet (Base Interior Page + Hinged Paper Front Cover!) */}
      <div
        ref={sheetRef}
        className="fixed will-change-[transform,width,height,left,top]"
        style={{
          transformStyle: 'preserve-3d',
          backgroundColor: '#05070b',
        }}
      >
        {/* Interior Dark Film-Grain Base Page (revealed as the paper cover opens!) */}
        <div
          className="absolute inset-0 overflow-hidden border border-white/12 bg-[#05070b]"
          style={{ borderRadius: 'inherit' }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: FINE_GRAIN_URI,
              backgroundRepeat: 'repeat',
              backgroundSize: '210px 210px',
              opacity: 0.26,
              mixBlendMode: 'screen',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 65% at 50% 48%, rgba(44, 108, 214, 0.12) 0%, rgba(5, 7, 11, 0.85) 75%)',
            }}
          />
          {/* Dynamic Cast Fold Shadow falling from the left spine onto the dark interior page */}
          <div
            ref={innerShadowRef}
            className="absolute inset-0"
            style={{
              opacity: 0,
              background:
                'linear-gradient(90deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 28%, rgba(0, 0, 0, 0) 68%)',
            }}
          />
        </div>

        {/* Luminous Vertical Spine Crease Highlight during fold */}
        <div
          ref={spineGlowRef}
          className="absolute inset-y-0 left-0 w-[3px]"
          style={{
            opacity: 0,
            background:
              'linear-gradient(180deg, rgba(160, 212, 255, 0) 0%, rgba(210, 236, 255, 0.85) 50%, rgba(160, 212, 255, 0) 100%)',
          }}
        />

        {/* Hinged Front Paper Cover Leaf (pixel-accurate match to Page 02 folded document icon!) */}
        <div
          ref={coverLeafRef}
          className="absolute inset-0 origin-left will-change-[transform,opacity]"
          style={{
            transformStyle: 'preserve-3d',
            borderRadius: 'inherit',
          }}
        >
          {/* FRONT FACE OF COVER: Bright Dog-Eared Folded Paper Icon */}
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <div
              className="relative flex h-full w-full items-center justify-center overflow-hidden border border-white/90 text-[#0a1428]"
              style={{
                clipPath: 'polygon(0 0, 72% 0, 100% 24%, 100% 100%, 0 100%)',
                borderRadius: 'inherit',
                background:
                  'linear-gradient(155deg, rgba(246, 250, 255, 0.98) 0%, rgba(214, 226, 245, 0.96) 100%)',
              }}
            >
              {/* Subtle vertical paper fold crease */}
              <span
                className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(14,24,48,0.06) 0%, rgba(14,24,48,0.22) 50%, rgba(14,24,48,0.06) 100%)',
                }}
              />
              {/* Matching minimal project glyph */}
              <CoverGlyph id={project.id} />
              {/* Screen code bottom-left stamp */}
              <span className="absolute bottom-[5%] left-[8%] font-mono text-[clamp(8px,1.5vh,14px)] leading-none font-medium tracking-wider opacity-60">
                {project.screenCode}
              </span>
              {/* Moving specular light sheen sweeping across cover as it bends open */}
              <div
                ref={coverSheenRef}
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: 0,
                  background:
                    'linear-gradient(115deg, rgba(255,255,255,0) 15%, rgba(255,255,255,0.75) 48%, rgba(18,32,64,0.28) 85%)',
                }}
              />
            </div>

            {/* Realistic Folded Top-Right Dog-Ear Flap */}
            <span
              className="pointer-events-none absolute top-0 right-0 h-[24%] w-[28%]"
              style={{
                clipPath: 'polygon(0 0, 0 100%, 100% 100%)',
                background:
                  'linear-gradient(225deg, rgba(140, 168, 214, 0.96) 0%, rgba(182, 202, 232, 0.96) 100%)',
                boxShadow: '-2px 2px 6px rgba(0, 0, 0, 0.35)',
              }}
            />
          </div>

          {/* BACK FACE OF COVER: Dark Matte Interior Paper Spread (seen as cover swings past 90deg!) */}
          <div
            className="absolute inset-0 overflow-hidden border border-white/15 bg-[#0c1018]"
            style={{
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              borderRadius: 'inherit',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: FINE_GRAIN_URI,
                backgroundRepeat: 'repeat',
                backgroundSize: '200px 200px',
                opacity: 0.24,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(270deg, rgba(120, 186, 255, 0.16) 0%, rgba(0, 0, 0, 0.4) 30%, rgba(4, 6, 10, 0.72) 100%)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
