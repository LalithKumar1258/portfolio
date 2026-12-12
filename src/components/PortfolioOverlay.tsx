import { ArrowDown, ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { KineticTextReveal } from './KineticTextReveal';
import { GlassButton } from './liquid-glass/glass-button';

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface RisingHeroContentProps {
  scrollProgress: number;
}

/**
 * Mounted INSIDE StormLandscapeStage Layer 2 (physically BEHIND the single green grassland layer!):
 * - At scroll = 0: tucked cleanly behind the rolling hills so the opening storm landscape shines unobstructed.
 * - Scroll 0.03 -> 0.27: rises smoothly UP from behind the grassland into the center of the night sky
 *   while firing the Enrichr-Dev Kinetic Type Reveals (Blur Focus, Scramble, and Stagger Fade from azJPjPW).
 * - Scroll 0.36 -> 0.50: drifts upward and dissolves smoothly as the landscape darkens into night.
 */
export function RisingHeroContent({ scrollProgress }: RisingHeroContentProps) {
  const emergeRaw = clamp01((scrollProgress - 0.03) / 0.24);
  const emerge = easeOutCubic(emergeRaw);

  const exitRaw = clamp01((scrollProgress - 0.36) / 0.15);
  const exit = exitRaw * exitRaw;

  // Starts 58vh below center (completely tucked behind the green hills), rises cleanly into open sky center (-6vh)
  const translateY = 58 * (1 - emerge) - 6 * emerge - 14 * exit;
  const scale = 0.92 + 0.08 * emerge - 0.03 * exit;
  const containerOpacity = clamp01(emergeRaw * 1.65) * (1 - exit);

  // Trigger Enrichr Kinetic Type Reveals cleanly once the text emerges above the hill crest,
  // and reset smoothly if user scrolls back to top (0%) so it replays cleanly every time!
  const revealTriggered = scrollProgress >= 0.075 && scrollProgress < 0.50;

  // Enable hover replay strictly while text is clearly visible on Page 01
  const canInteract = emergeRaw > 0.3 && exitRaw < 0.5;

  const titleShadow =
    '0 0 24px rgba(138, 206, 255, 0.38), 0 0 8px rgba(255, 255, 255, 0.28), 0 8px 36px rgba(2, 8, 18, 0.92)';
  const bodyShadow =
    '0 0 15px rgba(132, 200, 255, 0.32), 0 0 5px rgba(255, 255, 255, 0.22), 0 2px 20px rgba(2, 8, 18, 0.94)';

  return (
    <main
      aria-hidden={containerOpacity < 0.05}
      className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 text-center sm:px-10"
      style={{
        transform: `translate3d(0, ${translateY.toFixed(3)}vh, 0) scale(${scale.toFixed(4)})`,
        opacity: Number(containerOpacity.toFixed(4)),
        willChange: 'transform, opacity',
      }}
    >
      {/* Subtle feathered atmospheric scrim strictly behind the text so white type stays crisp even over the glowing moon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[155%] w-[118%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            'radial-gradient(ellipse 56% 52% at 50% 50%, rgba(4, 10, 20, 0.52) 0%, rgba(4, 10, 20, 0.24) 48%, rgba(4, 10, 20, 0) 76%)',
        }}
      />

      <div
        className={`mx-auto flex w-full flex-col items-center ${
          canInteract ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Crisp Kinetic Scramble (Zero Blur!) */}
        <KineticTextReveal
          as="h1"
          text={PROFILE.name}
          effect="scramble"
          active={revealTriggered}
          replayOnHover
          colorKinetic
          delayMs={0}
          speed={1.05}
          className="font-display whitespace-nowrap text-[clamp(1.5rem,5.6vw,5rem)] leading-[1.02] font-semibold tracking-[0.05em] text-white"
          style={{
            textWrap: "nowrap",
            textShadow: titleShadow,
          }}
        />

        {/* Crisp Kinetic Scramble */}
        <KineticTextReveal
          as="p"
          text={PROFILE.headline}
          effect="scramble"
          active={revealTriggered}
          replayOnHover
          colorKinetic
          delayMs={120}
          speed={1.25}
          className="mt-4 min-h-[1.5em] font-mono text-xs tracking-[0.18em] text-white sm:text-[13px]"
          style={{ textShadow: bodyShadow }}
        />

        {/* Crisp Kinetic 3D Flip (Zero Blur!) */}
        <KineticTextReveal
          as="p"
          text={PROFILE.intro}
          effect="flip"
          active={revealTriggered}
          replayOnHover
          colorKinetic
          delayMs={240}
          spreadMs={420}
          className="optical-copy mt-5 max-w-xl font-sans text-base leading-relaxed font-normal text-white sm:text-[19px]"
          style={{ textShadow: bodyShadow }}
        />

        <div
          className="my-5 h-px w-14 bg-white/35 transition-opacity duration-500"
          style={{ opacity: revealTriggered ? 1 : 0 }}
          aria-hidden="true"
        />

        {/* Crisp Kinetic 3D Flip (Zero Blur!) */}
        <KineticTextReveal
          as="p"
          text={PROFILE.featuredAchievement}
          effect="flip"
          active={revealTriggered}
          replayOnHover
          colorKinetic
          delayMs={400}
          spreadMs={420}
          className="optical-copy max-w-xl font-sans text-sm leading-relaxed text-white sm:text-[15px]"
          style={{ textShadow: bodyShadow }}
        />

        <div
          className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 font-mono text-[11px] tracking-[0.06em] text-white sm:text-xs"
          style={{ textShadow: bodyShadow }}
        >
          <KineticTextReveal
            as="span"
            text={PROFILE.businessImpact[0]}
            effect="scramble"
            active={revealTriggered}
            replayOnHover
            colorKinetic
            delayMs={540}
            speed={1.3}
          />
          <span
            className="hidden text-white/55 transition-opacity duration-500 sm:inline"
            style={{ opacity: revealTriggered ? 1 : 0 }}
            aria-hidden="true"
          >
            ·
          </span>
          <KineticTextReveal
            as="span"
            text={PROFILE.businessImpact[1]}
            effect="scramble"
            active={revealTriggered}
            replayOnHover
            colorKinetic
            delayMs={660}
            speed={1.3}
          />
        </div>
      </div>
    </main>
  );
}

interface PortfolioChromeProps {
  scrollProgress: number;
  onJumpToSection: (section: 'landing' | 'intro' | 'folder') => void;
}

/**
 * Ultra-clean minimal bottom-right scroll action only (all circled header, status, and social pills removed!).
 */
export function PortfolioChrome({ scrollProgress, onJumpToSection }: PortfolioChromeProps) {
  const isPageTwo = scrollProgress >= 0.56;

  return (
    <div className="pointer-events-none fixed right-5 bottom-5 z-40 sm:right-9 sm:bottom-7">
      <div className="pointer-events-auto">
        {!isPageTwo ? (
          <GlassButton
            size="sm"
            material="clear"
            tint={0.28}
            onClick={() => onJumpToSection(scrollProgress < 0.16 ? 'intro' : 'folder')}
            icon={<ArrowDown className="size-3.5" />}
            iconPosition="end"
            className="font-mono text-xs tracking-wider text-white"
          >
            {scrollProgress < 0.16 ? 'Reveal' : 'Next'}
          </GlassButton>
        ) : (
          <GlassButton
            size="sm"
            material="clear"
            tint={0.28}
            onClick={() => onJumpToSection('landing')}
            icon={<ArrowUp className="size-3.5" />}
            iconPosition="start"
            className="font-mono text-xs tracking-wider text-white"
          >
            Top
          </GlassButton>
        )}
      </div>
    </div>
  );
}
