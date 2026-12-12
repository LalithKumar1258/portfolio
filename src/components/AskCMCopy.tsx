import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KineticTextReveal } from './KineticTextReveal';

const SHADOW = '0 2px 14px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.8)';

interface SideCopyProps {
  active: boolean;
  opacity: number;
  side: 'left' | 'right';
  kicker: string;
  title: string;
  bullets: string[];
  stats?: { value: string; label: string }[];
  /** Dark translucent card behind the copy (for bright backgrounds) */
  panel?: boolean;
}

/**
 * Side copy block for AskCM scenes 1 & 3: sits beside the (sharp, non-upscaled) artwork on landscape,
 * and docks at the bottom on portrait so the image keeps its breathing room.
 */
export function AskCMSideCopy({ active, opacity, side, kicker, title, bullets, stats, panel = false }: SideCopyProps) {
  const pos =
    side === 'left'
      ? 'landscape:left-[4.5vw] landscape:right-auto'
      : 'landscape:right-[4.5vw] landscape:left-auto';
  return (
    <div
      aria-hidden={opacity < 0.05}
      className={`pointer-events-none absolute inset-x-5 bottom-[5dvh] z-30 landscape:inset-x-auto landscape:bottom-auto landscape:top-1/2 landscape:w-[min(29vw,460px)] landscape:-translate-y-1/2 ${pos}`}
      style={{
        opacity,
        visibility: opacity < 0.01 ? 'hidden' : 'visible',
        ...(panel
          ? { padding: '1.4rem 1.5rem', borderRadius: '1.1rem', background: 'rgba(2,16,8,0.62)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.12)' }
          : null),
      }}
    >
      <KineticTextReveal
        as="p"
        text={kicker}
        effect="scramble"
        active={active}
        replayOnHover
        speed={1.1}
        className="font-mono text-[11px] tracking-[0.24em] text-white uppercase sm:text-xs"
        style={{ textShadow: SHADOW }}
      />
      <KineticTextReveal
        as="div"
        text={title}
        effect="scramble"
        active={active}
        replayOnHover
        delayMs={120}
        className="font-display mt-2.5 text-[clamp(1.5rem,2.7vw,2.5rem)] leading-[1.08] font-semibold tracking-[0.02em] text-white"
        style={{ textShadow: SHADOW }}
      />
      <ul className="pointer-events-auto mt-4 space-y-2.5 landscape:mt-5">
        {bullets.map((b, i) => (
          <li key={b} className="flex gap-2.5">
            <span className="mt-[0.62em] size-1.5 shrink-0 rounded-full bg-[#58b8ff] shadow-[0_0_10px_#58b8ff]" />
            <KineticTextReveal
              as="span"
              text={b}
              effect="stagger"
              active={active}
              replayOnHover
              delayMs={380 + i * 220}
              spreadMs={520}
              className="optical-copy font-sans text-[13px] leading-snug text-white/95 sm:text-[14.5px]"
              style={{ textShadow: SHADOW }}
            />
          </li>
        ))}
      </ul>
      {stats && (
        <div className="mt-5 flex gap-7">
          {stats.map((s, i) => (
            <div key={s.label}>
              <KineticTextReveal
                as="div"
                text={s.value}
                effect="scramble"
                active={active}
                delayMs={1100 + i * 160}
                className="font-display text-[clamp(1.4rem,2.4vw,2.2rem)] leading-none font-semibold text-white"
                style={{ textShadow: SHADOW }}
              />
              <div className="mt-1 font-mono text-[10px] tracking-[0.16em] text-white/65 uppercase">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Text that lives INSIDE the wooden photo frame of scene 2 (positions are % of the scene box). */
export function AskCMFrameCopy({ active }: { active: boolean }) {
  const agents = [['Agent', '1'], ['Agent', '2'], ['Agent', '3']];
  return (
    <div
      className="pointer-events-none absolute z-[15] flex flex-col items-center justify-center text-center"
      style={{ left: '35.1%', top: '28.1%', width: '28.8%', height: '45.2%', padding: '1.2cqw', background: 'radial-gradient(ellipse at center, rgba(4,20,52,0.62) 0%, rgba(4,20,52,0.38) 60%, transparent 100%)' }}
    >
      <KineticTextReveal
        as="p"
        text="Multi-agent"
        effect="scramble"
        active={active}
        className="font-mono uppercase text-white"
        style={{ fontSize: '0.95cqw', letterSpacing: '0.24em', textShadow: SHADOW }}
      />
      <KineticTextReveal
        as="div"
        text="Agents that think like your data team"
        effect="scramble"
        active={active}
        delayMs={140}
        className="font-display font-semibold text-white"
        style={{ fontSize: '2.05cqw', lineHeight: 1.12, marginTop: '0.55cqw', textShadow: SHADOW }}
      />
      <div style={{ marginTop: '1.4cqw', display: 'grid', gap: '0.7cqw', justifyItems: 'center' }}>
        {agents.map(([a, b], i) => (
          <div
            key={`${a}${b}`}
            className="flex items-center gap-[0.7cqw] rounded-full border border-white/50 bg-black/35 backdrop-blur-[2px]"
            style={{ padding: '0.35cqw 1.1cqw' }}
          >
            <KineticTextReveal
              as="span"
              text={`${a} ${b}`}
              effect="stagger"
              active={active}
              delayMs={520 + i * 220}
              className="font-sans font-semibold text-white"
              style={{ fontSize: '1.3cqw', textShadow: SHADOW }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Text printed on the fortune-cookie prediction paper: follows the paper's tilt and stays between the shells. */
export function AskCMPaperCopy({ active }: { active: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div
        className="flex flex-col items-center text-center"
        style={{ width: '17.5cqw', transform: 'rotate(-5.8deg) translateY(0.2cqw)', transformOrigin: 'center' }}
      >
        <KineticTextReveal
          as="p"
          text="Cost per question"
          effect="scramble"
          active={active}
          delayMs={300}
          className="font-mono uppercase"
          style={{ fontSize: '0.78cqw', letterSpacing: '0.2em', color: '#6b5440' }}
        />
        <KineticTextReveal
          as="div"
          text="~85% cheaper"
          effect="scramble"
          active={active}
          delayMs={450}
          className="font-display font-bold"
          style={{ fontSize: '2.3cqw', lineHeight: 1.05, color: '#241a10', marginTop: '0.25cqw', mixBlendMode: 'multiply' }}
        />
        <KineticTextReveal
          as="div"
          text="Rs. 2.75 → Rs. 0.44"
          effect="stagger"
          active={active}
          delayMs={800}
          className="font-mono font-semibold"
          style={{ fontSize: '1.2cqw', color: '#a3330f', marginTop: '0.45cqw', mixBlendMode: 'multiply' }}
        />
      </div>
    </div>
  );
}

/** 90s CRT television body: plastic bezel, recessed screen well, brand plate, knobs and speaker slits. */
export function AskCMTv({ className, label, children, style }: { className: string; label: string; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div className={`relative shrink-0 [container-type:inline-size] ${className}`} style={style}>
      <div
        className="relative"
        style={{
          padding: '2.4cqw 2.4cqw 6.4cqw',
          borderRadius: '4.2cqw',
          background: 'linear-gradient(150deg,#55585d 0%,#34373b 38%,#232528 72%,#181a1c 100%)',
          boxShadow:
            'inset 0 0.25cqw 0 rgba(255,255,255,0.22), inset 0 -0.4cqw 0.8cqw rgba(0,0,0,0.55), 0 3cqw 9cqw rgba(0,0,0,0.7), 0 0 0 0.15cqw rgba(0,0,0,0.6)',
        }}
      >
        {/* recessed screen well */}
        <div
          style={{
            padding: '0.9cqw',
            borderRadius: '3.3cqw',
            background: '#050607',
            boxShadow: 'inset 0 0 1.4cqw #000, 0 0 0 0.2cqw rgba(255,255,255,0.1), 0 0.3cqw 0.6cqw rgba(0,0,0,0.6)',
          }}
        >
          {children}
        </div>
        {/* control strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between"
          style={{ height: '6.4cqw', padding: '0 4.2cqw' }}
        >
          <div
            className="font-mono uppercase"
            style={{
              fontSize: '1cqw',
              letterSpacing: '0.34em',
              color: 'rgba(235,238,245,0.7)',
              padding: '0.45cqw 1.3cqw',
              borderRadius: '0.5cqw',
              background: 'rgba(0,0,0,0.32)',
              boxShadow: 'inset 0 0.1cqw 0.3cqw rgba(0,0,0,0.6), 0 0.1cqw 0 rgba(255,255,255,0.08)',
            }}
          >
            {label}
          </div>
          <div className="flex items-center" style={{ gap: '1.5cqw' }}>
            <span
              style={{
                width: '0.8cqw',
                height: '0.8cqw',
                borderRadius: '50%',
                background: '#ff5a4d',
                boxShadow: '0 0 1.2cqw #ff5a4d',
              }}
            />
            {[0, 1].map((k) => (
              <span
                key={k}
                style={{
                  width: '2.5cqw',
                  height: '2.5cqw',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 35% 30%,#8b8f96,#2a2c30 70%)',
                  boxShadow: '0 0.3cqw 0.6cqw rgba(0,0,0,0.7), inset 0 0.1cqw 0 rgba(255,255,255,0.3)',
                  position: 'relative',
                  transform: `rotate(${k ? 38 : -52}deg)`,
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '12%',
                    width: '0.18cqw',
                    height: '0.8cqw',
                    marginLeft: '-0.09cqw',
                    background: 'rgba(255,255,255,0.75)',
                  }}
                />
              </span>
            ))}
            <div className="flex" style={{ gap: '0.35cqw', marginLeft: '0.6cqw' }}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <span key={k} style={{ width: '0.22cqw', height: '2.6cqw', background: 'rgba(0,0,0,0.65)', borderRadius: '0.2cqw' }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const CRT_CSS = `
@keyframes crtTopOn{0%,22%{transform:translateY(0)}100%{transform:translateY(-101%)}}
@keyframes crtBotOn{0%,22%{transform:translateY(0)}100%{transform:translateY(101%)}}
@keyframes crtLineOn{0%{transform:scaleX(.01);opacity:1}22%{transform:scaleX(1);opacity:1}60%{opacity:1}100%{opacity:0}}
@keyframes crtFlashOn{0%,24%{opacity:0}34%{opacity:.55}100%{opacity:0}}
@keyframes crtTopOff{0%{transform:translateY(-101%)}55%,100%{transform:translateY(0)}}
@keyframes crtBotOff{0%{transform:translateY(101%)}55%,100%{transform:translateY(0)}}
@keyframes crtLineOff{0%,50%{transform:scaleX(1);opacity:0}56%{transform:scaleX(1);opacity:1}86%{transform:scaleX(.012);opacity:1}100%{transform:scaleX(.012);opacity:0}}
@keyframes crtFlicker{0%,100%{opacity:1}47%{opacity:1}50%{opacity:.9}53%{opacity:1}}
`;

/**
 * CRT glass: scanlines, curved-tube vignette, reflection, and a real power cycle —
 * the picture snaps to a bright line and dies to a dot when `on` goes false, and
 * a line blooms open into the picture when `on` goes true.
 */
export function AskCMCrtGlass({ on = true }: { on?: boolean }) {
  const [phase, setPhase] = useState<'closed' | 'on' | 'off'>('closed');
  const wasOn = useRef(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reduced) return;
    if (on) {
      const id = requestAnimationFrame(() => setPhase('on'));
      wasOn.current = true;
      return () => cancelAnimationFrame(id);
    }
    if (wasOn.current) setPhase('off');
    return undefined;
  }, [on, reduced]);

  const panel = (side: 'top' | 'bot') => {
    const dir = side === 'top' ? 'Top' : 'Bot';
    const anim =
      phase === 'on' ? `crt${dir}On 0.95s cubic-bezier(.3,.7,.2,1) forwards` : phase === 'off' ? `crt${dir}Off 0.7s ease-in forwards` : 'none';
    const base: React.CSSProperties = {
      position: 'absolute',
      left: 0,
      right: 0,
      height: '50.2%',
      background: '#000',
      animation: anim,
    };
    return <div style={side === 'top' ? { ...base, top: 0 } : { ...base, bottom: 0 }} />;
  };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[70]">
      <style>{CRT_CSS}</style>
      <div className="absolute inset-0" style={{ animation: 'crtFlicker 7s infinite' }}>
        <div
          className="absolute inset-0"
          style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.13) 0 1px, transparent 1px 3px)', mixBlendMode: 'multiply' }}
        />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 78% 78% at 50% 50%, transparent 62%, rgba(0,0,0,0.5) 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(128deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 28%)' }} />
        <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 3cqw rgba(0,0,0,0.65)', borderRadius: 'inherit' }} />
      </div>
      {!reduced && (
        <>
          {panel('top')}
          {panel('bot')}
          <div
            className="absolute inset-x-0"
            style={{
              top: 'calc(50% - 1.5px)',
              height: 3,
              background: '#fff',
              boxShadow: '0 0 14px 3px rgba(190,225,255,0.95), 0 0 40px 10px rgba(88,184,255,0.5)',
              opacity: 0,
              animation:
                phase === 'on' ? 'crtLineOn 0.95s ease-out forwards' : phase === 'off' ? 'crtLineOff 0.7s ease-in forwards' : 'none',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: '#cfe6ff',
              opacity: 0,
              mixBlendMode: 'screen',
              animation: phase === 'on' ? 'crtFlashOn 0.95s ease-out forwards' : 'none',
            }}
          />
          {phase === 'closed' && <div className="absolute inset-0 bg-black" />}
        </>
      )}
    </div>
  );
}
