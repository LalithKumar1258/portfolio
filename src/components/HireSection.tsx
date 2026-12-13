import { useEffect, useRef, useState } from 'react';
import { Mail, Phone, Play } from 'lucide-react';
import { KineticTextReveal } from './KineticTextReveal';
import { ResumeModal } from './ResumeModal';
import { PROFILE } from '../data/profile';

const RED = '255, 56, 56';
const PHONE = '+91 8838267505';
const EMAIL = 'lalithkumar7278@gmail.com';

function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

interface PillProps {
  left: string;
  label: string;
  text: string;
  color: string;
  onClick: () => void;
}

function Pill({ left, label, text, color, onClick }: PillProps) {
  return (
    <>
      {/* invisible hit area over the pill in the hand */}
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        tabIndex={-1}
        className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
        style={{ left, top: '70.5%', width: '7%', aspectRatio: '1' }}
      />
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="font-mono absolute z-10 -translate-x-1/2 cursor-pointer rounded-full border px-[1.3cqw] py-[0.45cqw] text-[1.05cqw] font-medium tracking-[0.18em] uppercase transition hover:scale-105 focus-visible:scale-105"
        style={{ left, top: '80.7%', color, borderColor: color, background: `${color}1f`, boxShadow: `0 0 18px ${color}55` }}
      >
        {text}
      </button>
    </>
  );
}

/** Last screen: HIRE ME (red pill = resume, blue pill = LinkedIn), contact, project film. */
export function HireSection() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [contactRef, contactSeen] = useInView<HTMLDivElement>();
  const [videoRef2, videoSeen] = useInView<HTMLDivElement>();

  const play = () => {
    setPlaying(true);
    requestAnimationFrame(() => void videoRef.current?.play());
  };

  return (
    <section id="page-04-hire" className="relative z-[36] w-full overflow-hidden " aria-label="Page 04 Hire me">
      <style>{`@keyframes hirePulse{0%,100%{transform:scale(1);opacity:.65}50%{transform:scale(1.12);opacity:1}}`}</style>

      {/* HIRE ME hero */}
      <div className="relative z-[1] flex justify-center pt-[16dvh] md:pt-[26dvh] [container-type:inline-size]">
        <div className="relative overflow-hidden" style={{ aspectRatio: narrow ? '1 / 0.96' : '1470 / 727', width: narrow ? '100vw' : 'min(74vw, 130dvh)', containerType: 'inline-size' }}>
          <img decoding="async"
            src="/assets/hire/hire.webp"
            alt="Lalith holding a red pill and a blue pill under a glowing HIRE ME sign"
            className="absolute left-0 w-full select-none"
            style={{ top: narrow ? '-11.1%' : '-11.4%', width: narrow ? '190%' : '100%', left: narrow ? '-45%' : 0, maxWidth: 'none', WebkitMaskImage: 'linear-gradient(180deg,#000 72%,transparent 99%)', maskImage: 'linear-gradient(180deg,#000 72%,transparent 99%)' }}
            draggable={false}
          />
          <div className="hidden md:block">
          <Pill left="41.5%" label="Open Lalith's resume" text="Resume" color="#ff4545" onClick={() => setResumeOpen(true)} />
          <Pill left="58.6%" label="Open Lalith's LinkedIn" text="LinkedIn" color="#4aa8ff" onClick={() => window.open(PROFILE.links.linkedin, '_blank', 'noopener,noreferrer')} />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[2%] z-10 flex justify-center gap-3 md:hidden">
          <button type="button" onClick={() => setResumeOpen(true)} className="font-mono rounded-full border border-[#ff4545] bg-[#ff45451f] px-4 py-2 text-xs tracking-[0.16em] text-[#ff4545] uppercase">Resume</button>
          <button type="button" onClick={() => window.open(PROFILE.links.linkedin, '_blank', 'noopener,noreferrer')} className="font-mono rounded-full border border-[#4aa8ff] bg-[#4aa8ff1f] px-4 py-2 text-xs tracking-[0.16em] text-[#4aa8ff] uppercase">LinkedIn</button>
        </div>
      </div>

      {/* Contact */}
      <div ref={contactRef} className="relative z-[1] mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3 px-6 pb-20">
        {[
          { Icon: Phone, text: PHONE, href: 'tel:+918838267505' },
          { Icon: Mail, text: EMAIL, href: `mailto:${EMAIL}` },
        ].map(({ Icon, text, href }, i) => (
          <a
            key={text}
            href={href}
            className="flex items-center gap-2.5 rounded-full border border-red-500/35 bg-red-500/[0.06] px-4 py-2 font-sans text-sm text-white transition hover:border-red-400/80 hover:bg-red-500/15"
            style={{ opacity: contactSeen ? 1 : 0, transform: contactSeen ? 'none' : 'translateY(10px)', transition: `all 400ms ease ${i * 90}ms` }}
          >
            <Icon className="h-4 w-4 shrink-0 text-red-400" />
            {text}
          </a>
        ))}
      </div>

      {/* Project film */}
      <div ref={videoRef2} className="relative z-[1] mx-auto flex max-w-2xl flex-col items-center px-6 pb-24 text-center">
        <KineticTextReveal as="div" text="Too lazy to scroll through all this?" effect="scramble" active={videoSeen} accentRgb={RED} className="font-display text-[clamp(1.2rem,2.2vw,1.7rem)] font-semibold text-white" />
        <KineticTextReveal as="p" text="Watch my projects in a video instead. I promise it won't be boring." effect="scramble" active={videoSeen} delayMs={100} accentRgb={RED} className="mt-2 font-sans text-sm text-white/75" />
        <div className="relative mt-6 w-full overflow-hidden rounded-2xl border border-red-500/40 bg-black shadow-[0_0_60px_-10px_rgba(255,40,40,0.45)]" style={{ aspectRatio: '16 / 9' }}>
          <video
            ref={videoRef}
            src="/assets/hire/projects.mp4#t=1.5"
            className="h-full w-full object-cover"
            controls={playing}
            playsInline
            preload="metadata"
            onEnded={() => setPlaying(false)}
          />
          {!playing && (
            <button
              type="button"
              aria-label="Play project video"
              onClick={play}
              className="group absolute inset-0 flex cursor-pointer items-center justify-center bg-black/35 transition hover:bg-black/15"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 shadow-[0_0_40px_6px_rgba(255,40,40,0.6)] transition group-hover:scale-110">
                <Play className="ml-1 h-6 w-6 fill-white text-white" />
              </span>
            </button>
          )}
        </div>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
}
