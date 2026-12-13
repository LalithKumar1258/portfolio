import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*';

// Single crisp luminous blue flashing strictly DURING kinetic motion / hover before settling back to pure white

export type KineticRevealEffect = 'scramble' | 'blur' | 'stagger' | 'flip';

export interface KineticTextRevealProps {
  text: string;
  effect: KineticRevealEffect;
  /** True when the text has scrolled into view above the grassland ridge */
  active: boolean;
  /** Replay the kinetic animation & enable single-blue letter hover whenever cursor touches text */
  replayOnHover?: boolean;
  /** Enable crisp blue kinetic glint during transitions while keeping resting font pure white */
  colorKinetic?: boolean;
  /** Kinetic accent colour as 'r, g, b' (default brand blue) */
  accentRgb?: string;
  /** Optional delay in ms before this line starts its reveal */
  delayMs?: number;
  /** Total stagger spread across all characters in ms (Enrichr default: 420ms) */
  spreadMs?: number;
  /** Speed multiplier (1 = original Enrichr timing) */
  speed?: number;
  className?: string;
  style?: CSSProperties;
  as?: 'h1' | 'p' | 'span' | 'div';
}

/** Keep each word unbreakable so scramble text wraps between words, never mid-word. */
function groupWords(nodes: ReactNode[]): ReactNode[] {
  const out: ReactNode[] = [];
  let word: ReactNode[] = [];
  const flush = (k: number) => {
    if (word.length) out.push(<span key={`w${k}`} className="inline-block whitespace-nowrap">{word}</span>);
    word = [];
  };
  nodes.forEach((n, i) => {
    if (n === ' ') {
      flush(i);
      out.push(' ');
    } else word.push(n);
  });
  flush(nodes.length);
  return out;
}

function randomGlyph(): string {
  return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
}

/**
 * Faithful React implementation of Enrichr-Dev's "Kinetic type reveals"
 * (https://codepen.io/Enrichr-Dev/pen/azJPjPW) with single-blue kinetic illumination:
 * - Resting typography stays pure white with subtle glow.
 * - During reveal AND whenever the user moves the cursor over the text, letters flash with
 *   one crisp electric blue & kinetic spring motion before resolving smoothly back into white.
 */
export function KineticTextReveal({
  text,
  effect,
  active,
  replayOnHover = false,
  colorKinetic = true,
  accentRgb = '88, 184, 255',
  delayMs = 0,
  spreadMs = 420,
  speed: speedProp = 1,
  className = '',
  style,
  as: Tag = 'div',
}: KineticTextRevealProps) {
  const speed = speedProp * 2.4; // faster than the original pacing
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isIn, setIsIn] = useState(false);
  const [instantReset, setInstantReset] = useState(false);
  const [waveColorActive, setWaveColorActive] = useState(false);
  const [hoveredCharIdx, setHoveredCharIdx] = useState<number | null>(null);
  const [scrambleState, setScrambleState] = useState<{
    chars: string[];
    revealedCount: number;
  }>(() => ({
    chars: Array.from(text),
    revealedCount: text.length,
  }));
  const [hoverTick, setHoverTick] = useState(0);

  const rafRef = useRef(0);
  const replayRafRef = useRef(0);
  const delayTimerRef = useRef<number | null>(null);
  const colorFadeTimerRef = useRef<number | null>(null);
  const lastHoverAtRef = useRef(0);
  const isHoverReplayRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pre-split into unbreakable word groups with global character index (matching azJPjPW split())
  const words = useMemo(() => {
    const chars = Array.from(text);
    const maxIdx = Math.max(chars.length - 1, 1);
    const groups: { ch: string; delay: number; globalIdx: number }[][] = [];
    let current: { ch: string; delay: number; globalIdx: number }[] = [];

    chars.forEach((ch, idx) => {
      if (/\s/.test(ch)) {
        if (current.length) {
          groups.push(current);
          current = [];
        }
      } else {
        const d = Math.round(((idx / maxIdx) * spreadMs) / speed);
        current.push({ ch, delay: d, globalIdx: idx });
      }
    });
    if (current.length) groups.push(current);
    return groups;
  }, [text, spreadMs, speed]);

  const handleLineMouseEnter = () => {
    if (!replayOnHover || !active || reducedMotion) return;
    const now = performance.now();
    if (now - lastHoverAtRef.current < 580) return;
    lastHoverAtRef.current = now;
    isHoverReplayRef.current = true;
    setHoverTick((t) => t + 1);
  };

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    cancelAnimationFrame(replayRafRef.current);
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (colorFadeTimerRef.current !== null) {
      window.clearTimeout(colorFadeTimerRef.current);
      colorFadeTimerRef.current = null;
    }

    if (reducedMotion) {
      setInstantReset(false);
      setWaveColorActive(false);
      setIsIn(true);
      setScrambleState({ chars: Array.from(text), revealedCount: text.length });
      return;
    }

    if (!active) {
      setInstantReset(false);
      setWaveColorActive(false);
      setIsIn(false);
      if (effect === 'scramble') {
        setScrambleState({
          chars: Array.from(text).map((ch) => (ch === ' ' ? ' ' : randomGlyph())),
          revealedCount: 0,
        });
      }
      return;
    }

    const fromHover = isHoverReplayRef.current;
    isHoverReplayRef.current = false;

    const runScramble = (runSpeed: number) => {
      setIsIn(true);
      const targetChars = Array.from(text);
      let revealed = 0;
      let frame = 0;
      let clock = 0;
      let nextTick = 34;
      let last = performance.now();

      const step = (now: number) => {
        const dt = Math.min(50, Math.max(0, now - last));
        last = now;
        if (!document.hidden) {
          clock += dt * runSpeed;
          while (clock >= nextTick) {
            nextTick += 34;
            frame++;
            const nextChars: string[] = new Array(targetChars.length);
            for (let i = 0; i < targetChars.length; i++) {
              if (targetChars[i] === ' ') {
                nextChars[i] = ' ';
              } else {
                nextChars[i] = i < revealed ? targetChars[i] : randomGlyph();
              }
            }
            setScrambleState({ chars: nextChars, revealedCount: revealed });
            if (frame % 2 === 0) revealed++;
            if (revealed > targetChars.length) {
              setScrambleState({ chars: targetChars, revealedCount: targetChars.length });
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    };

    const startReveal = () => {
      if (effect === 'scramble') {
        runScramble(fromHover ? speed * 1.25 : speed);
        return;
      }

      if (colorKinetic) {
        setWaveColorActive(true);
        const settleAfter = Math.round((spreadMs + 560) / speed);
        colorFadeTimerRef.current = window.setTimeout(() => {
          setWaveColorActive(false);
        }, settleAfter);
      }

      if (fromHover) {
        setInstantReset(true);
        setIsIn(false);
        replayRafRef.current = requestAnimationFrame(() => {
          replayRafRef.current = requestAnimationFrame(() => {
            setInstantReset(false);
            setIsIn(true);
          });
        });
      } else {
        setInstantReset(false);
        setIsIn(true);
      }
    };

    if (!fromHover && delayMs > 0) {
      delayTimerRef.current = window.setTimeout(startReveal, delayMs);
    } else {
      startReveal();
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(replayRafRef.current);
      if (delayTimerRef.current !== null) {
        window.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (colorFadeTimerRef.current !== null) {
        window.clearTimeout(colorFadeTimerRef.current);
        colorFadeTimerRef.current = null;
      }
    };
  }, [active, colorKinetic, delayMs, effect, hoverTick, reducedMotion, speed, spreadMs, text]);

  // ── SCRAMBLE MODE (Colored cycling glyphs locking into crisp pure white + hover letter color glint) ──
  if (effect === 'scramble') {
    const chars = reducedMotion ? Array.from(text) : scrambleState.chars;
    const revealedCount = reducedMotion ? chars.length : scrambleState.revealedCount;

    return (
      <Tag
        onMouseEnter={replayOnHover ? handleLineMouseEnter : undefined}
        onMouseLeave={() => setHoveredCharIdx(null)}
        className={`${className}${replayOnHover ? ' cursor-default select-none' : ''}`}
        style={style}
      >
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {isIn || reducedMotion
            ? groupWords(chars.map((ch, idx) => {
                if (ch === ' ') return ' ';
                const isScrambling = idx >= revealedCount;
                const isJustLocked =
                  !isScrambling &&
                  revealedCount < chars.length &&
                  idx >= revealedCount - 3;
                const isNearHover =
                  hoveredCharIdx !== null && Math.abs(idx - hoveredCharIdx) <= 1;
                const lit = colorKinetic && (isScrambling || isJustLocked || isNearHover);

                return (
                  <span
                    key={idx}
                    onMouseEnter={replayOnHover ? () => setHoveredCharIdx(idx) : undefined}
                    className="inline-block transition-[color,transform,text-shadow] duration-300"
                    style={{
                      color: lit ? `rgb(${accentRgb})` : undefined,
                      transform:
                        isNearHover && !reducedMotion
                          ? idx === hoveredCharIdx
                            ? 'translateY(-0.14em) scale(1.12)'
                            : 'translateY(-0.06em) scale(1.04)'
                          : undefined,
                      textShadow: lit
                        ? `0 0 22px rgba(${accentRgb}, 0.9), 0 0 8px rgba(${accentRgb}, 0.6), 0 2px 14px rgba(2, 8, 18, 0.92)`
                        : undefined,
                    }}
                  >
                    {ch}
                  </span>
                );
              }))
            : ''}
        </span>
      </Tag>
    );
  }

  // ── BLUR / STAGGER / FLIP MODES (Vivid kinetic color wave resolving into crisp pure white) ──
  const dur = effect === 'blur' ? Math.round(620 / speed) : Math.round(520 / speed);

  return (
    <Tag
      onMouseEnter={replayOnHover ? handleLineMouseEnter : undefined}
      onMouseLeave={() => setHoveredCharIdx(null)}
      className={`${className}${replayOnHover ? ' cursor-default select-none' : ''}`}
      style={{
        ...style,
        ...(effect === 'flip' ? { perspective: '600px' } : undefined),
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wIdx) => (
          <span key={wIdx}>
            <span className="inline-block whitespace-nowrap">
              {word.map((item, cIdx) => {
                let hiddenTransform = 'none';
                let hiddenFilter: string | undefined;
                let timingFn = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

                if (effect === 'blur') {
                  hiddenTransform = 'scale(1.06) translateY(0.18em)';
                  hiddenFilter = 'blur(14px)';
                } else if (effect === 'stagger') {
                  hiddenTransform = 'translateY(0.524em)';
                } else if (effect === 'flip') {
                  hiddenTransform = 'rotateX(90deg) translateY(0.143em)';
                  timingFn = 'cubic-bezier(0.2, 0.9, 0.3, 1.2)';
                }

                const show = reducedMotion || isIn;
                const noAnim = reducedMotion || instantReset;

                const isDirectHover = hoveredCharIdx === item.globalIdx;
                const isNeighborHover =
                  hoveredCharIdx !== null && Math.abs(item.globalIdx - hoveredCharIdx) === 1;
                const isColorLit =
                  colorKinetic &&
                  !reducedMotion &&
                  (waveColorActive || isDirectHover || isNeighborHover);

                const settledTransform = isDirectHover
                  ? 'translateY(-0.13em) scale(1.09)'
                  : isNeighborHover
                    ? 'translateY(-0.05em) scale(1.03)'
                    : 'none';

                return (
                  <span
                    key={cIdx}
                    onMouseEnter={
                      replayOnHover ? () => setHoveredCharIdx(item.globalIdx) : undefined
                    }
                    className="inline-block will-change-[transform,opacity,filter,color]"
                    style={{
                      opacity: show ? 1 : 0,
                      color: isColorLit ? `rgb(${accentRgb})` : undefined,
                      transform: show ? settledTransform : hiddenTransform,
                      filter:
                        effect === 'blur'
                          ? show
                            ? 'blur(0px)'
                            : hiddenFilter
                          : undefined,
                      textShadow: isColorLit
                        ? `0 0 24px rgba(${accentRgb}, 0.9), 0 0 9px rgba(${accentRgb}, 0.6), 0 4px 20px rgba(2, 8, 18, 0.88)`
                        : undefined,
                      transformOrigin: effect === 'flip' ? '50% 100%' : undefined,
                      transitionProperty:
                        effect === 'blur'
                          ? 'opacity, filter, transform, color, text-shadow'
                          : 'opacity, transform, color, text-shadow',
                      transitionDuration: noAnim
                        ? '0ms'
                        : isDirectHover || isNeighborHover
                          ? '220ms'
                          : `${dur}ms`,
                      transitionTimingFunction: timingFn,
                      transitionDelay:
                        noAnim || !isIn || isDirectHover || isNeighborHover
                          ? '0ms'
                          : `${item.delay}ms`,
                    }}
                  >
                    {item.ch}
                  </span>
                );
              })}
            </span>
            {wIdx < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
