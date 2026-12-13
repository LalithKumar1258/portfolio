import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { CursorDotField } from './CursorDotField';
import { AskCMCrtGlass, AskCMTv } from './AskCMCopy';
import { DocumentFoldTransition, type FoldMotionState } from './DocumentFoldTransition';
import { KineticTextReveal } from './KineticTextReveal';

const RED = '255, 56, 56';

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}
function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

interface Agent {
  name: string;
  point: string;
  x: number; // % across the picture
  headTop: number; // % down to the top of the head
}

const AGENTS: Agent[] = [
  { name: 'Orchestrator', point: 'Runs the whole pipeline and hands each job to the right specialist.', x: 14, headTop: 21 },
  { name: 'Job Researcher', point: 'Finds openings through source adapters, dedupes and ingests into SQLite.', x: 29, headTop: 25 },
  { name: 'JD Analyst', point: 'Reads each job description and scores the fit against the verified profile.', x: 40, headTop: 20 },
  { name: 'Resume Specialist', point: 'Tailors the resume. The master stays immutable; every edit is a new version.', x: 50.5, headTop: 32 },
  { name: 'Application Specialist', point: 'Prepares the application, then waits. Nothing is sent without human approval.', x: 61, headTop: 25 },
  { name: 'Quality Auditor', point: 'Checks every claim. If the content changes, the approval is invalidated.', x: 76, headTop: 23 },
  { name: 'Follow-up', point: 'Tracks each application after it goes out, so no lead goes quiet.', x: 91, headTop: 24 },
];

export interface JobStageProps {
  project: PortfolioProject;
  originRect: DOMRect | null;
  getOriginRect?: () => DOMRect | null;
  onClose: () => void;
}

/** 2.8 — Multi-Agent AI Job Application Platform: how it works on the left, the seven agents on the right. */
export function JobStage({ project, originRect, getOriginRect, onClose }: JobStageProps) {
  const [foldPhase, setFoldPhase] = useState<FoldMotionState>('opening');
  const [activeOriginRect, setActiveOriginRect] = useState<DOMRect | null>(originRect);
  const [p, setP] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState(0);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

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
    const next = 1;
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
          <div className="relative w-full" style={{ height: '170vh' }}>
            <div
              className="sticky top-0 h-[100dvh] w-full overflow-hidden will-change-[transform,opacity]"
              style={{
                transform: `scale(${(1 - closeAnticipation * 0.065).toFixed(4)})`,
                opacity: 1 - closeAnticipation * 0.15,
              }}
            >
              <CursorDotField className="absolute inset-0 z-[6] h-full w-full" />

              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-start gap-3 px-[3vw] pt-14 pb-4 md:flex-row md:justify-between md:gap-[2.5vw]">
                {/* How it works */}
                <div className="pointer-events-auto order-2 w-full max-w-[640px] shrink-0 md:order-1 md:w-[36vw]">
                  <KineticTextReveal as="p" text="2.8 · In development" effect="scramble" active={isOpen} accentRgb={RED} className="font-mono text-[clamp(10px,0.8vw,13px)] tracking-[0.26em] text-white uppercase" />
                  <KineticTextReveal as="div" text="Multi-Agent AI Job Application Platform" effect="scramble" active={isOpen} accentRgb={RED} delayMs={60} className="font-display mt-2 text-[clamp(1.4rem,2.5vw,2.6rem)] leading-[1.1] font-semibold text-white" />
                  <KineticTextReveal as="p" text="Seven agents in one FastAPI app. A job goes in, a vetted application comes out, and a human approves it." effect="stagger" active={isOpen} accentRgb={RED} delayMs={200} spreadMs={500} className="optical-copy mt-3 font-sans text-[clamp(12px,1vw,16px)] text-white/85" />
                  <ol className="mt-5 hidden space-y-[0.8vh] md:block">
                    {AGENTS.map((a, k) => {
                      const on = hover === k;
                      return (
                        <li
                          key={a.name}
                          onPointerEnter={() => setHover(k)}
                          onPointerLeave={() => setHover(null)}
                          className="flex cursor-default gap-3 rounded-xl border px-3 py-[0.9vh] transition-colors duration-200"
                          style={{
                            borderColor: on ? `rgba(${RED},0.9)` : 'rgba(255,255,255,0.08)',
                            background: on ? `rgba(${RED},0.12)` : 'rgba(255,255,255,0.02)',
                            opacity: isOpen ? 1 : 0,
                            transform: isOpen ? 'none' : 'translateX(-14px)',
                            transition: `all 320ms ease ${200 + k * 60}ms`,
                          }}
                        >
                          <span className="font-mono text-[clamp(10px,0.8vw,13px)] tracking-wider" style={{ color: `rgb(${RED})` }}>
                            {String(k + 1).padStart(2, '0')}
                          </span>
                          <span className="font-sans text-[clamp(11px,0.88vw,14.5px)] leading-snug text-white/80">
                            <b className="font-semibold text-white">{a.name}.</b> {a.point}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                  <div className="mt-3 rounded-xl border p-3 md:hidden" style={{ borderColor: `rgba(${RED},0.6)`, background: `rgba(${RED},0.1)` }}>
                    <p className="font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: `rgb(${RED})` }}>
                      Agent {picked + 1} of 7
                    </p>
                    <p className="mt-1 font-sans text-sm leading-snug text-white">
                      <b>{AGENTS[picked].name}.</b> {AGENTS[picked].point}
                    </p>
                    <p className="mt-1.5 font-sans text-[11px] text-white/55">Tap a number on a head to switch agent.</p>
                  </div>
                  <p className="mt-3 font-sans text-[clamp(11px,0.85vw,14px)] leading-snug text-white/70">
                    <b className="font-mono tracking-[0.1em] uppercase" style={{ color: `rgb(${RED})` }}>Rs. 0 budget.</b> Model routing falls back across free tiers (Gemini, Groq, OpenRouter). Pydantic outputs, state machines, idempotency and retries keep it dependable.
                  </p>
                </div>

                {/* The seven agents */}
                <AskCMTv label="AGENTS" className="pointer-events-auto order-1 w-[94vw] shrink-0 md:order-2 md:w-[min(58vw,150dvh)]">
                  <div
                    className="relative w-full overflow-hidden bg-black [container-type:size]"
                    style={{ aspectRatio: '1.95 / 1', borderRadius: '2.4cqw' }}
                  >
                    <img decoding="async"
                      src="/assets/job/agents.webp"
                      alt="Seven AI agents seated in a row"
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ objectPosition: '50% 40%', filter: 'brightness(1.6) contrast(1.05)' }}
                      draggable={false}
                    />
                    {AGENTS.map((a, k) => {
                      const on = narrow ? picked === k : hover === k;
                      return (
                        <div
                          key={a.name}
                          onPointerEnter={() => setHover(k)}
                          onPointerLeave={() => setHover(null)}
                          onClick={() => setPicked(k)}
                          className="absolute -translate-x-1/2 -translate-y-full text-center"
                          style={{ left: `${a.x}%`, top: `${a.headTop}%`, whiteSpace: 'nowrap' }}
                        >
                          <span
                            className="font-display inline-block rounded-full font-semibold tracking-[0.04em] transition-all duration-200"
                            style={{
                              fontSize: narrow ? '9px' : '1.25cqw',
                              padding: narrow ? '2px 6px' : '0.3cqw 0.85cqw',
                              color: '#fff',
                              background: on ? `rgba(${RED},0.92)` : 'rgba(0,0,0,0.6)',
                              border: `1px solid rgba(${RED},${on ? 1 : 0.6})`,
                              boxShadow: on ? `0 0 2cqw rgba(${RED},0.7)` : 'none',
                              transform: on ? 'scale(1.12)' : 'none',
                            }}
                          >
                            {narrow ? k + 1 : a.name}
                          </span>
                        </div>
                      );
                    })}
                    <AskCMCrtGlass on={isOpen} />
                  </div>
                </AskCMTv>
              </div>

              {showCue && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Scroll to fold and close"
                  className="pointer-events-auto absolute right-5 bottom-4 z-40 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 font-mono text-[11px] tracking-wider text-white/90 backdrop-blur-md"
                >
                  <ArrowDown className="size-3.5 animate-bounce" />
                  <span>Scroll to fold &amp; close</span>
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
            Multi-Agent AI Job Platform
          </span>
        </div>
      </div>
    </>
  );
}
