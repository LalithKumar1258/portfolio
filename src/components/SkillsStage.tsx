import { useEffect, useMemo, useRef, useState } from 'react';
import { KineticTextReveal } from './KineticTextReveal';

interface Group {
  tab: string;
  title: string;
  color: string;
  ink: string;
  items: string[];
}

// Front card first, back card last (order of the resume)
const GROUPS: Group[] = [
  {
    tab: 'LANGUAGES',
    title: 'Languages',
    color: '#d3a46c',
    ink: '#7a5426',
    items: ['Python', 'SQL'],
  },
  {
    tab: 'GENAI / AGENTS',
    title: 'GenAI / Agents',
    color: '#92d070',
    ink: '#2f6a22',
    items: [
      'LLMs',
      'RAG',
      'Prompt Engineering',
      'Text-to-SQL',
      'Multi-Agent Orchestration',
      'Harness Engineering',
      'Context Engineering',
      'MCP',
      'LibreChat',
      'Structured Outputs',
      'Pydantic',
      'LLM APIs',
      'OpenAI',
      'Gemini',
      'Groq',
      'OpenRouter',
      'Llama 3.3',
      'Guardrails',
      'Output Validation',
      'Model Routing and Fallback',
      'LLM Cost Optimisation',
    ],
  },
  {
    tab: 'DATA ENGINEERING',
    title: 'Data Engineering',
    color: '#3f9d3a',
    ink: '#d9f2c4',
    items: ['PostgreSQL', 'ClickHouse', 'CDC', 'ETL Pipelines', 'Data Warehousing', 'pandas', 'AWS S3'],
  },
  {
    tab: 'BACKEND & TOOLS',
    title: 'Backend and Tools',
    color: '#e9b949',
    ink: '#8a5d10',
    items: ['FastAPI', 'Streamlit', 'Docker', 'NGINX', 'Git', 'GitLab'],
  },
  {
    tab: 'ML / MLOPS',
    title: 'ML / MLOps',
    color: '#e8803c',
    ink: '#7d3512',
    items: ['XGBoost', 'MLflow', 'Model Monitoring'],
  },
];

const SLOPE = 0.14;
const SKEW = (Math.atan(SLOPE) * 180) / Math.PI;
const CARD_W = 616;
const CARD_H = 560;
const LIFTS = [250, 335, 305, 285, 255];
const INK = '#0f1f12';
const FS = 18;

function cardOrigin(k: number) {
  const f = 0.12 + 0.17 * k;
  const x = 60 + 440 * f + 12;
  const rimLeft = 560 - 158 * f;
  const y = rimLeft + SLOPE * 12 - (48 + 24 * k);
  return { x, y };
}

function layoutChips(items: string[], maxW: number, fs = FS, rowH = 38) {
  const out: { t: string; x: number; y: number; w: number }[] = [];
  let x = 0;
  let y = 0;
  for (const t of items) {
    const w = t.length * fs * 0.56 + 24;
    if (x + w > maxW) {
      x = 0;
      y += rowH;
    }
    out.push({ t, x, y, w });
    x += w + 8;
  }
  return out;
}

function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export interface SkillsStageProps {
  /** 0 → 1 as the screen scrolls into view */
  t: number;
  /** px the screen has been pushed up by the next page */
  lift?: number;
}

/** Screen 3 — Skills, as a file box whose cards rise to show each skill group. */
export function SkillsStage({ t, lift = 0 }: SkillsStageProps) {
  const [active, setActive] = useState<number | null>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const step = (d: number) => setActive((a) => (((a ?? 0) + d) % GROUPS.length + GROUPS.length) % GROUPS.length);
  const shown = t > 0 ? 1 : 0;
  const rise = 1 - (1 - Math.min(1, t)) ** 3;
  const live = t > 0.9;
  useEffect(() => {
    if (narrow && t > 0.9 && active === null) setActive(0);
  }, [narrow, t, active]);
  // phones: bigger chip text, drawn inside the card like on desktop; the view zooms onto the open card
  // phones: lift the card higher so its whole face (all chips) clears the box rim
  const cardLift = (k: number) => (narrow ? Math.round(LIFTS[k] * 2.05) : LIFTS[k]);
  const fs = narrow ? 25 : FS;
  const rowH = narrow ? 41 : 38;
  const chipH = narrow ? 37 : 31;
  const chips = useMemo(() => GROUPS.map((g) => layoutChips(g.items, CARD_W - 64, fs, rowH)), [fs, rowH]);
  const ao = cardOrigin(active ?? 0);
  const viewBox = narrow
    ? `${(ao.x - 92).toFixed(0)} ${(ao.y - cardLift(active ?? 0) - 40).toFixed(0)} 810 ${(850 - (ao.y - cardLift(active ?? 0) - 40)).toFixed(0)}`
    : '60 90 1100 750';

  const tabPath = (k: number) => {
    const tx = 18 + k * 56;
    const tw = 232;
    return `M0,34 H${tx - 18} L${tx},0 H${tx + tw} L${tx + tw + 18},34 H${CARD_W} V${CARD_H} H0 Z`;
  };

  return (
    <div
      className="fixed inset-0 z-[35] overflow-hidden"
      style={{ opacity: shown, transform: `translate3d(0, calc(${((1 - rise) * 105).toFixed(2)}dvh - ${lift}px), 0)`, pointerEvents: live ? 'auto' : 'none', visibility: shown < 0.01 ? 'hidden' : 'visible' }}
      onPointerLeave={() => !narrow && setActive(null)}
      onTouchStart={(e) => {
        swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const s0 = swipe.current;
        swipe.current = null;
        if (!narrow || !s0) return;
        const dx = e.changedTouches[0].clientX - s0.x;
        const dy = e.changedTouches[0].clientY - s0.y;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
      }}
    >

      <div className="pointer-events-none absolute top-[7dvh] left-[5vw] z-10 max-w-[90vw] md:max-w-[30vw]">
        <KineticTextReveal
          as="p"
          text="03 · Skills"
          effect="scramble"
          active={live}
          className="font-mono text-[11px] tracking-[0.26em] text-white uppercase sm:text-xs"
        />
        <KineticTextReveal
          as="div"
          text="My Skills"
          effect="scramble"
          active={live}
          delayMs={120}
          className="font-display mt-2.5 text-[clamp(1.6rem,3vw,2.9rem)] leading-[1.08] font-semibold tracking-[0.02em] text-white"
        />
        <p className="mt-3 font-sans text-[13px] text-white/50">{narrow ? 'Pick a group to open its card.' : 'Hover a tab. The card rises.'}</p>
      </div>

      {narrow && (
        <div className="absolute inset-x-[5vw] top-[22dvh] z-20">
          <div className="flex flex-wrap gap-1.5">
            {GROUPS.map((g, k) => (
              <button
                key={g.tab}
                type="button"
                onClick={() => setActive(k)}
                className="font-mono rounded-full border px-2.5 py-1 text-[10px] tracking-wider uppercase"
                style={{
                  color: (active ?? 0) === k ? '#0f1f12' : '#fff',
                  background: (active ?? 0) === k ? g.color : 'rgba(255,255,255,0.06)',
                  borderColor: (active ?? 0) === k ? g.color : 'rgba(255,255,255,0.25)',
                }}
              >
                {g.title}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-full border border-white/20 bg-white/[0.06] px-1.5 py-1">
            <button type="button" aria-label="Previous card" onClick={() => step(-1)} className="grid size-9 place-items-center rounded-full text-lg text-white active:bg-white/15">
              ‹
            </button>
            <span className="font-mono text-[11px] tracking-[0.18em] text-white/80 uppercase">
              {(active ?? 0) + 1} / {GROUPS.length} · swipe or tap
            </span>
            <button type="button" aria-label="Next card" onClick={() => step(1)} className="grid size-9 place-items-center rounded-full text-lg text-white active:bg-white/15">
              ›
            </button>
          </div>
        </div>
      )}

      <div
        className="absolute inset-0 z-10 flex items-end justify-center"
        
      >
        <svg
          viewBox={viewBox}
          className={narrow ? 'w-screen h-auto' : 'h-[100dvh] w-auto max-w-[100vw]'}
          style={{ overflow: narrow ? 'hidden' : 'visible' }}
          role="group"
          aria-label="Skills file box"
        >
          <defs>
            <pattern id="skDotsFront" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
              <circle cx="4.5" cy="4.5" r="1.9" fill="#3b3a26" opacity="0.55" />
            </pattern>
            <pattern id="skDotsSide" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
              <circle cx="5" cy="5" r="2.2" fill="#262619" opacity="0.6" />
            </pattern>
            <pattern id="skDotsCard" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
              <circle cx="4" cy="4" r="1.2" fill="#0b1b0d" opacity="0.18" />
            </pattern>
            <linearGradient id="skFrontShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.38" />
            </linearGradient>
            <clipPath id="skAboveRim">
              <polygon points="-300,-1200 1500,-1200 1500,384 700,650 -300,508" />
            </clipPath>
            <filter id="skSpeck" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.05" result="sp" />
              <feComposite in="sp" in2="SourceAlpha" operator="in" />
            </filter>
            <linearGradient id="skPaperShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
              <stop offset="0.12" stopColor="#fff" stopOpacity="0.05" />
              <stop offset="0.7" stopColor="#000" stopOpacity="0.08" />
              <stop offset="1" stopColor="#000" stopOpacity="0.4" />
            </linearGradient>
            <filter id="skGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#58b8ff" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* inside of the box */}
          <polygon points="60,560 500,402 1140,500 700,650" fill="#101d10" stroke={INK} strokeWidth="6" strokeLinejoin="round" />

          {/* cards, back to front */}
          {[...GROUPS.keys()].reverse().map((k) => {
            const g = GROUPS[k];
            const o = cardOrigin(k);
            const isActive = active === k;
            return (
              <g key={g.tab} clipPath="url(#skAboveRim)">
              <g
                style={{
                  transform: `translateY(${isActive ? -cardLift(k) : 0}px)`,
                  transition: 'transform 340ms cubic-bezier(0.2, 0.9, 0.25, 1.04)',
                  filter: isActive ? 'url(#skGlow)' : undefined,
                }}
              >
                <g transform={`translate(${o.x} ${o.y}) skewY(${SKEW})`}>
                  <path d={tabPath(k)} transform="translate(7 9)" fill="#000" opacity="0.5" />
                  <path d={tabPath(k)} fill={g.color} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
                  <path d={tabPath(k)} fill="url(#skPaperShade)" />
                  <path d={tabPath(k)} fill="#000" opacity="0.42" filter="url(#skSpeck)" />
                  <path d={tabPath(k)} fill="url(#skDotsCard)" />
                  <path d={`M${18 + k * 56 + 6},5 H${18 + k * 56 + 226}`} stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
                  <text
                    x={18 + k * 56 + 116}
                    y="26"
                    textAnchor="middle"
                    fontFamily="'Bebas Neue', Impact, sans-serif"
                    fontSize="27"
                    letterSpacing="1.8"
                    fill={g.ink}
                  >
                    {g.tab}
                  </text>

                  {/* card face */}
                  <text
                    x="32"
                    y="98"
                    fontFamily="'Bebas Neue', Impact, sans-serif"
                    fontSize="54"
                    letterSpacing="1.5"
                    fill={g.color === '#3f9d3a' ? '#eaf7da' : '#0f2a12'}
                    style={{ opacity: isActive ? 1 : 0, transition: 'opacity 160ms ease 60ms' }}
                  >
                    {g.title}
                  </text>
                  <text
                    x={CARD_W - 32}
                    y="98"
                    textAnchor="end"
                    fontFamily="'IBM Plex Mono', monospace"
                    fontSize="15"
                    letterSpacing="2"
                    fill={g.color === '#3f9d3a' ? '#eaf7da' : '#0f2a12'}
                    style={{ opacity: isActive ? 0.7 : 0, transition: 'opacity 160ms ease 90ms' }}
                  >
                    {String(g.items.length).padStart(2, '0')} ITEMS
                  </text>
                  <g transform={`translate(32 ${narrow ? 112 : 126})`}>
                    {chips[k].map((c, i) => (
                      <g
                        key={c.t}
                        style={{
                          opacity: isActive ? 1 : 0,
                          transform: `translate(${c.x}px, ${c.y + (isActive ? 0 : 10)}px)`,
                          transition: isActive
                            ? `opacity 200ms ease ${60 + i * 10}ms, transform 260ms cubic-bezier(0.2,0.9,0.3,1) ${60 + i * 10}ms`
                            : 'opacity 120ms ease',
                        }}
                      >
                        <rect
                          width={c.w}
                          height={chipH}
                          rx={chipH / 2}
                          fill={g.color === '#3f9d3a' ? 'rgba(234,247,218,0.16)' : 'rgba(8,30,12,0.13)'}
                          stroke={g.color === '#3f9d3a' ? 'rgba(234,247,218,0.7)' : 'rgba(8,30,12,0.6)'}
                          strokeWidth="1.6"
                        />
                        <text
                          x={c.w / 2}
                          y={chipH / 2 + 7}
                          textAnchor="middle"
                          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                          fontWeight="600"
                          fontSize={fs}
                          fill={g.color === '#3f9d3a' ? '#f1fae6' : '#0f2a12'}
                        >
                          {c.t}
                        </text>
                      </g>
                    ))}
                  </g>
                </g>
              </g>
              </g>
            );
          })}

          {/* right wall */}
          <polygon points="700,650 1140,500 1140,670 700,820" fill="#5d5c45" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <polygon points="700,650 1140,500 1140,670 700,820" fill="url(#skDotsSide)" />
          {/* front wall */}
          <polygon points="60,560 700,650 700,820 60,730" fill="#8b8862" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <polygon points="60,560 700,650 700,820 60,730" fill="url(#skDotsFront)" />
          <polygon points="60,560 700,650 700,820 60,730" fill="url(#skFrontShade)" />
          <polygon points="60,560 700,650 700,820 60,730" fill="#000" opacity="0.4" filter="url(#skSpeck)" />
          <polygon points="700,650 1140,500 1140,670 700,820" fill="#000" opacity="0.4" filter="url(#skSpeck)" />
          {/* rim highlight */}
          <polyline points="66,566 694,656" fill="none" stroke="#c9c590" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          {/* handle slot */}
          <g transform="translate(150 650) skewY(8)">
            <rect width="190" height="52" rx="26" fill="#a87a4a" stroke={INK} strokeWidth="5" />
            <rect x="6" y="8" width="178" height="40" rx="20" fill="#d6a068" />
          </g>

          {/* hit zones: the lifted card's face, then every tab strip on top */}
          {active !== null && (
            <g transform={`translate(${cardOrigin(active).x} ${cardOrigin(active).y - cardLift(active)}) skewY(${SKEW})`}>
              <rect width={CARD_W} height="470" fill="transparent" onPointerEnter={() => setActive(active)} />
            </g>
          )}
          {GROUPS.map((g, k) => {
            const o = cardOrigin(k);
            return (
              <g key={g.tab} transform={`translate(${o.x} ${o.y}) skewY(${SKEW})`}>
                <rect
                  width={CARD_W}
                  height="78"
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  tabIndex={live ? 0 : -1}
                  role="button"
                  aria-label={`Open ${g.title}`}
                  onPointerEnter={() => setActive(k)}
                  onFocus={() => setActive(k)}
                  onClick={() => setActive(k)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export { smooth as skillsSmooth };
