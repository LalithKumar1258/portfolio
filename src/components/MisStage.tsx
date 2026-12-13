import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { CursorDotField } from './CursorDotField';
import { AskCMCrtGlass, AskCMSideCopy, AskCMTv } from './AskCMCopy';
import { DocumentFoldTransition, type FoldMotionState } from './DocumentFoldTransition';
import { KineticTextReveal } from './KineticTextReveal';

const TEAM_SRC = '/assets/mis/mis_team.webp'; // 1183x681
const MULTI_SRC = '/assets/mis/mis_multitask.webp'; // 2000x1129

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}
function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

// Speech bubbles placed over the statues (percent of the TV screen)
const BUBBLES = [
  {
    text: "I can't understand this MIS… whom should I ask?",
    at: 0.05,
    left: 1.5,
    top: 5,
    width: 31,
    tail: 78, // % along the bubble where the tail sits
    tailSide: 'bottom' as const,
  },
  {
    text: "Don't worry! We built an MIS explainer. Ask that, it's easy to understand.",
    at: 0.15,
    left: 33.5,
    top: 3,
    width: 31,
    tail: 24,
    tailSide: 'bottom' as const,
  },
  {
    text: 'Wow… whoever built it is the GOAT!',
    at: 0.26,
    left: 69,
    top: 6,
    width: 29,
    tail: 36,
    tailSide: 'bottom' as const,
  },
];

function Bubble({ b, show }: { b: (typeof BUBBLES)[number]; show: boolean }) {
  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        left: `${b.left}%`,
        top: `${b.top}%`,
        width: `${b.width}%`,
        opacity: show ? 1 : 0,
        transform: show ? 'translateY(0) scale(1)' : 'translateY(1.2cqw) scale(0.9)',
        transformOrigin: `${b.tail}% 100%`,
        transition: 'opacity 380ms ease-out, transform 520ms cubic-bezier(0.18, 0.9, 0.22, 1.2)',
      }}
    >
      <div
        className="relative"
        style={{
          background: '#fff',
          border: '0.28cqw solid #050505',
          borderRadius: '1.6cqw',
          padding: '1.1cqw 1.4cqw',
          boxShadow: '0.35cqw 0.35cqw 0 rgba(0,0,0,0.9)',
        }}
      >
        <KineticTextReveal
          as="p"
          text={b.text}
          effect="scramble"
          active={show}
          speed={1.2}
          className="font-display text-[1.8cqw] leading-[1.22] font-semibold text-black"
        />
        <span
          aria-hidden="true"
          className="absolute"
          style={{
            left: `${b.tail}%`,
            bottom: '-1.05cqw',
            width: '1.7cqw',
            height: '1.7cqw',
            background: '#fff',
            borderRight: '0.28cqw solid #050505',
            borderBottom: '0.28cqw solid #050505',
            transform: 'rotate(45deg)',
          }}
        />
      </div>
    </div>
  );
}

export interface MisStageProps {
  project: PortfolioProject;
  originRect: DOMRect | null;
  getOriginRect?: () => DOMRect | null;
  cursorRef?: React.RefObject<{ x: number; y: number }>;
  onClose: () => void;
}

/**
 * 2.5 — MIS Explainer + LLM-Generated MIS.
 * Scene 1: statues discuss the MIS in speech bubbles. Scene 2: the many-handed monitor-head worker.
 */
export function MisStage({ project, originRect, getOriginRect, onClose }: MisStageProps) {
  const [foldPhase, setFoldPhase] = useState<FoldMotionState>('opening');
  const [activeOriginRect, setActiveOriginRect] = useState<DOMRect | null>(originRect);
  const [p, setP] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pRef = useRef(0);
  const [shown, setShown] = useState(0);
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
    const next = [0.22, 0.5, 1].find((s) => s > pRef.current + 0.02) ?? 1;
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

  // Dialogue plays on its own after opening (not tied to scroll)
  useEffect(() => {
    if (!isOpen) return;
    const ids = [700, 2500, 4300].map((ms, i) => window.setTimeout(() => setShown(i + 1), ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [isOpen]);
  const swap = smoothstep(0.46, 0.53, p);
  const sceneA = 1 - swap;
  const sceneB = swap;
  const inSwap = p > 0.44 && p < 0.56;
  const tvX = 15 - 30 * smoothstep(0.46, 0.52, p);
  const copyA = 1 - smoothstep(0.42, 0.47, p);
  const copyB = smoothstep(0.55, 0.6, p);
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
          <div className="relative w-full" style={{ height: '394vh' }}>
            <div
              className="sticky top-0 h-[100dvh] w-full overflow-hidden will-change-[transform,opacity]"
              style={{
                transform: `scale(${(1 - closeAnticipation * 0.065).toFixed(4)})`,
                opacity: 1 - closeAnticipation * 0.15,
              }}
            >
              {/* Backdrop: black for the explainer, deep green for the LLM-generated MIS */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] bg-black" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{
                  opacity: sceneB,
                  background:
                    'radial-gradient(ellipse 80% 70% at 50% 50%, #0a7a58 0%, #064a37 62%, #03271d 100%)',
                }}
              />
              <CursorDotField className="absolute inset-0 z-[6] h-full w-full" />

              <AskCMSideCopy
                panel
                side="left"
                opacity={copyA}
                active={copyA > 0.6 && isOpen}
                kicker="2.5 · MIS Explainer"
                title="Plain-English explanations for every report"
                bullets={[
                  'A FastAPI / React tool parses the R and SQL reporting codebase.',
                  'It generates plain-English explanations for each report.',
                  'A grounding validator checks every explanation against the code.',
                  'Run across all reports, with the business logic captured correctly.',
                ]}
              />
              <AskCMSideCopy
                panel
                side="right"
                opacity={copyB}
                active={copyB > 0.6 && isOpen}
                kicker="2.5 · LLM-Generated MIS"
                title="First on the team to build AI-powered MIS in R"
                bullets={[
                  'Built with Llama 3.3 70B through the Groq API.',
                  'Only aggregates are ever sent to the model.',
                  'Outputs are validated against source numbers, with a rule-based fallback.',
                  'One API call per day serves Excel, email and the dashboard.',
                ]}
                stats={[
                  { value: '1 call', label: 'per day' },
                  { value: '3 outputs', label: 'Excel · email · dashboard' },
                ]}
              />

              <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center px-2 pt-[56px] pb-10 landscape:items-center landscape:py-10 sm:px-6">
                <AskCMTv
                  label="MIS"
                  className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:[transform:translateX(var(--tvx))]"
                  style={{ '--tvx': `${tvX.toFixed(2)}vw` } as CSSProperties}
                >
                  <div
                    className="relative aspect-[1183/681] w-full overflow-hidden bg-black [container-type:size]"
                    style={{ borderRadius: '2.4cqw' }}
                  >
                    <img decoding="async"
                      src={TEAM_SRC}
                      alt="Four classical statues in yellow, red, green and blue robes studying a scroll"
                      draggable={false}
                      className="absolute inset-0 h-full w-full select-none object-cover"
                      style={{ opacity: sceneA }}
                    />
                    <img decoding="async"
                      src={MULTI_SRC}
                      alt="Worker with a vintage monitor for a head and many arms juggling tasks in front of a laptop"
                      draggable={false}
                      className="absolute inset-0 h-full w-full select-none object-cover"
                      style={{ opacity: sceneB }}
                    />
                    <div className="absolute inset-0" style={{ opacity: sceneA }}>
                      {BUBBLES.map((b, i) => (
                        <Bubble key={b.at} b={b} show={isOpen && !inSwap && i < shown && sceneA > 0.6} />
                      ))}
                    </div>
                    <AskCMCrtGlass on={isOpen && !inSwap} />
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
            MIS Explainer · LLM-Generated MIS
          </span>
        </div>
      </div>
    </>
  );
}
