import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { FolderRevealStage } from './components/FolderRevealStage';
import { PortfolioChrome } from './components/PortfolioOverlay';
import { HireSection } from './components/HireSection';
import { SkillsStage } from './components/SkillsStage';
import { HeroImageStage } from './components/HeroImageStage';
import type { PortfolioProject } from './data/projects';

// Project screens load only when one is opened, so the first page weighs far less
const AskCMStage = lazy(() => import('./components/AskCMStage').then((m) => ({ default: m.AskCMStage })));
const MisStage = lazy(() => import('./components/MisStage').then((m) => ({ default: m.MisStage })));
const MlopsStage = lazy(() => import('./components/MlopsStage').then((m) => ({ default: m.MlopsStage })));
const JobStage = lazy(() => import('./components/JobStage').then((m) => ({ default: m.JobStage })));
const MigrationValidationStage = lazy(() => import('./components/MigrationValidationStage').then((m) => ({ default: m.MigrationValidationStage })));
const SqlMigrationStage = lazy(() => import('./components/SqlMigrationStage').then((m) => ({ default: m.SqlMigrationStage })));

gsap.registerPlugin(ScrollTrigger);

interface ActiveProjectState {
  project: PortfolioProject;
  originRect: DOMRect;
}

export default function App() {
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const projectOpenRef = useRef(false);
  const cursorRef = useRef({ x: 0, y: 0 });
  const iconRectGetterRef = useRef<((projectId: string) => DOMRect | null) | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [skillsT, setSkillsT] = useState(0);
  const [skillsLift, setSkillsLift] = useState(0);
  const [exitT, setExitT] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [activeProject, setActiveProject] = useState<ActiveProjectState | null>(null);

  const handleRegisterIconRectGetter = useCallback(
    (getter: (projectId: string) => DOMRect | null) => {
      iconRectGetterRef.current = getter;
    },
    [],
  );

  const getLiveOriginRect = useCallback(
    (projectId: string, fallback: DOMRect) => {
      return iconRectGetterRef.current?.(projectId) ?? fallback;
    },
    [],
  );

  // Dark mode only — lock <html> dark class & colorScheme permanently
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = 'dark';
  }, []);

  // Failsafe so the initial loading veil can never stay stuck even if WebGL or an image stalls
  useEffect(() => {
    if (sceneReady) return;
    const timer = window.setTimeout(() => setSceneReady(true), 700);
    return () => window.clearTimeout(timer);
  }, [sceneReady]);

  // Pause smooth scrolling cleanly while Screen 2.1 is open so Page 02 doesn't drift underneath
  useEffect(() => {
    projectOpenRef.current = Boolean(activeProject);
    const lenis = lenisRef.current;
    if (activeProject) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenis?.start();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeProject]);

  // Track pointer position smoothly for 3D parallax depth across all stages
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      cursorRef.current.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      cursorRef.current.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Project screens scroll natively: add extra steps so they scroll ~1.9x
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 4 && el.closest('[role=dialog]')) {
          el.scrollTop += e.deltaY * 0.9;
          return;
        }
        el = el.parentElement;
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  // Lenis smooth scrolling + GSAP ScrollTrigger driving the entire reversible parallax timeline
  useEffect(() => {
    const track = scrollTrackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      duration: reducedMotion ? 0.01 : 1.0,
      wheelMultiplier: 1.5,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
      touchMultiplier: 1.35,
      prevent: (node) => Boolean(node.closest?.('[data-lenis-prevent]')),
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    });

    // One state flush per frame, values rounded so React only re-renders when something visibly changed
    const q = (v: number) => Math.round(v * 1000) / 1000;
    const trackMaxNow = () => Math.max(track.offsetHeight - window.innerHeight, 1);
    let syncRaf = 0;
    const runSync = () => {
      syncRaf = 0;
      const trackMax = trackMaxNow();
      const y = window.scrollY;
      setScrollProgress(q(Math.min(1, Math.max(0, y / trackMax))));
      const hireEl = document.getElementById('page-04-hire');
      const hireTop = hireEl ? hireEl.getBoundingClientRect().top + y : Infinity;
      setSkillsLift(Math.round(Math.max(0, y - (hireTop - window.innerHeight))));
      // handoff: icons return to the folder, the hand leaves, then the skills box rises
      const ex = Math.min(1, Math.max(0, (y - trackMax) / (window.innerHeight * 1.3)));
      setExitT(q(ex));
      setSkillsT(q(Math.min(1, Math.max(0, (ex - 0.4) / 0.6))));
    };
    const syncNativeScroll = () => {
      if (!syncRaf) syncRaf = requestAnimationFrame(runSync);
    };
    runSync();
    window.addEventListener('scroll', syncNativeScroll, { passive: true });
    window.addEventListener('resize', syncNativeScroll, { passive: true });

    // One gesture moves between screen 1 and screen 2: any scroll down from the top glides straight to the folder
    // screen, and any scroll up from there glides back. (Everything after the folder scrolls normally.)
    let snapping = false;
    const goTo = (y: number) => {
      snapping = true;
      lenis.scrollTo(y, {
        duration: 1.3,
        easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
        lock: true,
        force: true,
        onComplete: () => {
          snapping = false;
        },
      });
    };
    const decide = (down: boolean) => {
      const tm = trackMaxNow();
      const y = window.scrollY;
      if (down && y < tm - 4) return tm;
      if (!down && y > 2 && y <= tm + 4) return 0;
      return null;
    };
    const onSnapWheel = (e: WheelEvent) => {
      if (projectOpenRef.current || Math.abs(e.deltaY) < 3) return;
      if (snapping) {
        e.preventDefault();
        return;
      }
      const to = decide(e.deltaY > 0);
      if (to !== null) {
        e.preventDefault();
        goTo(to);
      }
    };
    let touchY = 0;
    let touchHandled = false;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      touchHandled = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (projectOpenRef.current || (e.target as HTMLElement | null)?.closest?.('[role=dialog],[data-lenis-prevent]')) return;
      if (snapping || touchHandled) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      const dy = touchY - e.touches[0].clientY;
      if (Math.abs(dy) < 10) return;
      const to = decide(dy > 0);
      if (to !== null && e.cancelable) {
        e.preventDefault();
        touchHandled = true;
        goTo(to);
      }
    };
    window.addEventListener('wheel', onSnapWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      window.removeEventListener('wheel', onSnapWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      cancelAnimationFrame(syncRaf);
      window.removeEventListener('scroll', syncNativeScroll);
      window.removeEventListener('resize', syncNativeScroll);
      trigger.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleJumpToSection = useCallback((section: 'landing' | 'intro' | 'folder') => {
    const trackEl = scrollTrackRef.current;
    const maxScroll = Math.max((trackEl?.offsetHeight ?? document.documentElement.scrollHeight) - window.innerHeight, 1);
    const targetFrac = section === 'landing' ? 0 : 1;
    const targetY = Math.round(maxScroll * targetFrac);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.5 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  const handleStageReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleOpenProject = useCallback((project: PortfolioProject, originRect: DOMRect) => {
    setActiveProject({ project, originRect });
  }, []);

  const handleCloseProject = useCallback(() => {
    setActiveProject(null);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#030407] text-white">
      {/* Page 01: Dynamic 3D Storm Landscape (Sky-Only WebGL2 + Single Foreground Grassland,
          Hover-Interactive Kinetic Type Reveal rising from behind the hills, smooth darkening into night) */}
      <HeroImageStage scrollProgress={scrollProgress} onReady={handleStageReady} />

      {/* Page 02: Analog-Grain Dark Stage + Parallax Hand Holding Folder + 8 Minimal Folded Project Icons */}
      <FolderRevealStage
        scrollProgress={scrollProgress}
        exitProgress={exitT}
        cursorRef={cursorRef}
        activeProjectId={activeProject?.project.id ?? null}
        onRegisterIconRectGetter={handleRegisterIconRectGetter}
        onOpenProject={handleOpenProject}
      />

      <Suspense fallback={null}>
      {/* Screen 2.1: AskCM — Physical 3D Document Fold Open/Close + 4-Scene Parallax + Scroll-to-Close */}
      {activeProject && activeProject.project.id === 'askcm' && (
        <AskCMStage
          project={activeProject.project}
          originRect={activeProject.originRect}
          getOriginRect={() => getLiveOriginRect(activeProject.project.id, activeProject.originRect)}
          cursorRef={cursorRef}
          onClose={handleCloseProject}
        />
      )}

      {/* Screen 2.2: AI-Assisted SQL Migration — Physical 3D Document Fold Open/Close + 2 Scenes + Scroll-to-Close */}
      {activeProject && activeProject.project.id === 'sql-migration' && (
        <SqlMigrationStage
          project={activeProject.project}
          originRect={activeProject.originRect}
          getOriginRect={() => getLiveOriginRect(activeProject.project.id, activeProject.originRect)}
          cursorRef={cursorRef}
          onClose={handleCloseProject}
        />
      )}

      {/* Screen 2.3: Migration Validation Agent — Physical 3D Document Fold Open/Close + Layered Halftone Scenes + Scroll-to-Close */}
      {activeProject && activeProject.project.id === 'validation-agent' && (
        <MigrationValidationStage
          project={activeProject.project}
          originRect={activeProject.originRect}
          getOriginRect={() => getLiveOriginRect(activeProject.project.id, activeProject.originRect)}
          cursorRef={cursorRef}
          onClose={handleCloseProject}
        />
      )}

      {/* Screen 2.5: MIS Explainer + LLM-Generated MIS */}
      {activeProject && activeProject.project.id === 'mis-explainer' && (
        <MisStage
          project={activeProject.project}
          originRect={activeProject.originRect}
          getOriginRect={() => getLiveOriginRect(activeProject.project.id, activeProject.originRect)}
          cursorRef={cursorRef}
          onClose={handleCloseProject}
        />
      )}

      {/* Screen 2.7: MLOps and Data Pipelines */}
      {activeProject && activeProject.project.id === 'mlops-pipelines' && (
        <MlopsStage
          project={activeProject.project}
          originRect={activeProject.originRect}
          getOriginRect={() => getLiveOriginRect(activeProject.project.id, activeProject.originRect)}
          onClose={handleCloseProject}
        />
      )}

      {/* Screen 2.8: Multi-Agent AI Job Application Platform */}
      {activeProject && activeProject.project.id === 'job-platform' && (
        <JobStage
          project={activeProject.project}
          originRect={activeProject.originRect}
          getOriginRect={() => getLiveOriginRect(activeProject.project.id, activeProject.originRect)}
          onClose={handleCloseProject}
        />
      )}

      {/* Page 03 / Screen 3: Skills file box */}
      {!activeProject && <SkillsStage t={skillsT} lift={skillsLift} />}

      {/* Graceful initial obsidian veil until the 2720x1530 sky texture binds */}
      </Suspense>

      {!sceneReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-[#030407] transition-opacity duration-500"
        />
      )}

      {/* Minimal Bottom-Right Scroll Control (hidden while inside Screen 2.1) */}
      {!activeProject && (
        <PortfolioChrome
          scrollProgress={scrollProgress}
          onJumpToSection={handleJumpToSection}
        />
      )}

      {/* Continuous Reversible Parallax Scroll Track */}
      <div
        ref={scrollTrackRef}
        aria-label="Cinematic portfolio scroll timeline"
        className="pointer-events-none relative z-0"
      >
        <section
          id="page-01-storm-landscape"
          className="h-[150vh] w-full"
          aria-label="Page 01 Storm Landscape and Rising Introduction"
        />
        <section
          id="page-02-folder-archive"
          className="h-[120vh] w-full"
          aria-label="Page 02 Hand Holding Folder and Folded Project Icons"
        />
      </div>
      <section id="page-03-skills" className="pointer-events-none relative z-0 h-[200vh] w-full" aria-label="Page 03 Skills" />
      {!activeProject && <HireSection />}
    </div>
  );
}
