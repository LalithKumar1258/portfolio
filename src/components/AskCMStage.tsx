import { CursorDotField } from './CursorDotField';
import { AskCMFrameCopy, AskCMPaperCopy, AskCMSideCopy, AskCMTv, AskCMCrtGlass } from './AskCMCopy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { DocumentFoldTransition, type FoldMotionState } from './DocumentFoldTransition';

// ── SCENE 1 ASSETS (2692x1504 Pure-Black-BG image_026d1dc4.png) ──────────────
const S1_DOC = {
  src: '/assets/askcm/askcm_s1_doc.webp',
  leftPct: 38.2615,
  topPct: 27.2606,
  widthPct: 29.9034,
  heightPct: 38.2314,
} as const;

const S1_GUY = {
  src: '/assets/askcm/askcm_s1_guy.webp',
  leftPct: 10.0297,
  topPct: 0.7979,
  widthPct: 37.3328,
  heightPct: 99.2021,
} as const;

const S1_HANDS = [
  {
    id: 'hand-1',
    src: '/assets/askcm/askcm_s1_hand_1.webp',
    leftPct: 64.2645,
    topPct: 2.992,
    widthPct: 35.7355,
    heightPct: 31.9149,
    enterDelayMs: 620,
    enterOffsetX: 44,
    enterOffsetY: -9,
    enterRotDeg: 5,
    zDepth: 14,
    parallax: 1.05,
    phase: 0.4,
  },
  {
    id: 'hand-2',
    src: '/assets/askcm/askcm_s1_hand_2.webp',
    leftPct: 72.2511,
    topPct: 34.5745,
    widthPct: 27.7489,
    heightPct: 19.2819,
    enterDelayMs: 920,
    enterOffsetX: 48,
    enterOffsetY: 0,
    enterRotDeg: 2.5,
    zDepth: 20,
    parallax: 1.25,
    phase: 1.8,
  },
  {
    id: 'hand-3',
    src: '/assets/askcm/askcm_s1_hand_3.webp',
    leftPct: 62.5929,
    topPct: 43.2181,
    widthPct: 37.4071,
    heightPct: 39.5612,
    enterDelayMs: 1220,
    enterOffsetX: 44,
    enterOffsetY: 6,
    enterRotDeg: -3,
    zDepth: 26,
    parallax: 1.4,
    phase: 3.1,
  },
  {
    id: 'hand-4',
    src: '/assets/askcm/askcm_s1_hand_4.webp',
    leftPct: 58.1352,
    topPct: 62.1676,
    widthPct: 41.8648,
    heightPct: 37.8324,
    enterDelayMs: 1520,
    enterOffsetX: 42,
    enterOffsetY: 11,
    enterRotDeg: -4.5,
    zDepth: 32,
    parallax: 1.55,
    phase: 4.5,
  },
] as const;

// ── SCENE 2 ASSETS (2660x1536 Pure-Black-BG image_64c1d4dc.png) ──────────────
const S2_FRAME = {
  skySrc: '/assets/askcm/askcm_s2_sky.webp',
  frameSrc: '/assets/askcm/askcm_s2_frame.webp',
  leftPct: 29.9248,
  topPct: 20.3125,
  widthPct: 39.1729,
  heightPct: 61.1979,
} as const;

const S2_INNER_CLIP = {
  left: 35.1,
  top: 28.1,
  width: 28.8,
  height: 45.2,
} as const;

const S2_CORNER_HANDS = [
  {
    id: 'tl',
    frontSrc: '/assets/askcm/askcm_s2_hand_tl.webp',
    leftPct: 0,
    topPct: 0,
    widthPct: 50.4887,
    heightPct: 54.4922,
    backSrc: '/assets/askcm/askcm_s2_back_tl.webp',
    backLeftPct: 35.0376,
    backTopPct: 28.125,
    backWidthPct: 8.8722,
    backHeightPct: 20.8333,
    enterX: -48,
    enterY: -48,
    enterRot: -6,
    delayMs: 560,
    parallax: 1.25,
    phase: 0.5,
  },
  {
    id: 'tr',
    frontSrc: '/assets/askcm/askcm_s2_hand_tr.webp',
    leftPct: 46.6541,
    topPct: 0,
    widthPct: 53.3459,
    heightPct: 51.6927,
    backSrc: '/assets/askcm/askcm_s2_back_tr.webp',
    backLeftPct: 56.7669,
    backTopPct: 28.125,
    backWidthPct: 7.594,
    backHeightPct: 17.7083,
    enterX: 48,
    enterY: -48,
    enterRot: 6,
    delayMs: 700,
    parallax: 1.32,
    phase: 2.0,
  },
  {
    id: 'bl',
    frontSrc: '/assets/askcm/askcm_s2_hand_bl.webp',
    leftPct: 0,
    topPct: 45.1823,
    widthPct: 53.1203,
    heightPct: 54.8177,
    backSrc: null,
    backLeftPct: 0,
    backTopPct: 0,
    backWidthPct: 0,
    backHeightPct: 0,
    enterX: -48,
    enterY: 48,
    enterRot: 5,
    delayMs: 840,
    parallax: 1.38,
    phase: 3.4,
  },
  {
    id: 'br',
    frontSrc: '/assets/askcm/askcm_s2_hand_br.webp',
    leftPct: 52.3308,
    topPct: 47.2656,
    widthPct: 47.6692,
    heightPct: 52.7344,
    backSrc: '/assets/askcm/askcm_s2_back_br.webp',
    backLeftPct: 55.4135,
    backTopPct: 56.5104,
    backWidthPct: 8.9474,
    backHeightPct: 17.0573,
    enterX: 48,
    enterY: 48,
    enterRot: -5,
    delayMs: 980,
    parallax: 1.44,
    phase: 4.8,
  },
] as const;

// ── SCENE 3 ASSETS (2720x1530 Pure-Black-BG image_5f35204b.png — Sand Clock Archway) ──
const S3_WINDOW = {
  src: '/assets/askcm/askcm_s3_window.webp',
  leftPct: 30.8088,
  topPct: 3.1373,
  widthPct: 38.2353,
  heightPct: 93.9869,
} as const;

const S3_CLOCK = {
  frontSrc: '/assets/askcm/askcm_s3_clock.webp',
  backSrc: '/assets/askcm/askcm_s3_clock_back.webp',
  leftPct: 42.3529,
  topPct: 36.2092,
  widthPct: 18.9706,
  heightPct: 53.4641,
} as const;

const S3_HAND = {
  src: '/assets/askcm/askcm_s3_hand.webp',
  leftPct: 32.2059,
  topPct: 38.1699,
  widthPct: 14.2647,
  heightPct: 23.0065,
} as const;

// ── SCENE 4 ASSETS (2688x1504 Fortune Cookie Opening to Clean Blank Prediction Paper!) ──
const S4_PAPER = {
  src: '/assets/askcm/askcm_s4_paper.webp',
  leftPct: 39.2485,
  topPct: 34.9069,
  widthPct: 25.2976,
  heightPct: 24.2686,
} as const;

const S4_LEFT = {
  src: '/assets/askcm/askcm_s4_left.webp',
  leftPct: 0,
  topPct: 27.9255,
  widthPct: 44.0848,
  heightPct: 72.0745,
} as const;

const S4_RIGHT = {
  src: '/assets/askcm/askcm_s4_right.webp',
  leftPct: 59.7098,
  topPct: 13.2979,
  widthPct: 40.2902,
  heightPct: 61.1702,
} as const;

// Rich dual-layer analog film grain matching Page 02 seamlessly
const FINE_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.94'/%3E%3C/svg%3E\")";

const COARSE_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.44' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23c)' opacity='0.88'/%3E%3C/svg%3E\")";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

interface SandGrain {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  tone: number;
}

interface HourglassSandCanvasProps {
  /** True once the golden left hand has touched the hourglass */
  active: boolean;
  /** Scroll-driven drain progress 0..1 inside Scene 3 */
  drainProgressRef: React.RefObject<number>;
}

/**
 * Live Golden Risograph-Stippled Sand Simulation mounted physically INSIDE the tilted
 * hourglass glass bulbs (between askcm_s3_clock_back.png and askcm_s3_clock.png):
 * - Starts full in the upper bulb when the clock appears.
 * - Begins flowing as soon as the golden hand touches the clock.
 * - Accelerates dramatically as the user scrolls through Scene 3, rapidly draining
 *   the upper bulb through the narrow glass neck into the rising bottom sand mound!
 */
function HourglassSandCanvas({ active, drainProgressRef }: HourglassSandCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 258;
    const H = 409;
    canvas.width = W;
    canvas.height = H;

    const U_CX = 140;
    const U_CY = 130;
    const U_RX = 61;
    const U_RY = 72;

    const NECK_X = 131;
    const NECK_Y = 212;

    const L_CX = 122;
    const L_CY = 294;
    const L_RX = 61;
    const L_RY = 72;

    const patCanvas = document.createElement('canvas');
    patCanvas.width = 48;
    patCanvas.height = 48;
    const pctx = patCanvas.getContext('2d');
    if (pctx) {
      pctx.fillStyle = '#d9b539';
      pctx.fillRect(0, 0, 48, 48);
      for (let py = 0; py < 48; py += 2) {
        for (let px = 0; px < 48; px += 2) {
          const h = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
          const r = h - Math.floor(h);
          if (r < 0.24) {
            pctx.fillStyle = '#1b1608';
            pctx.fillRect(px, py, 1.5, 1.5);
          } else if (r < 0.44) {
            pctx.fillStyle = '#9a791c';
            pctx.fillRect(px, py, 1.5, 1.5);
          } else if (r > 0.82) {
            pctx.fillStyle = '#f3d86b';
            pctx.fillRect(px, py, 1.5, 1.5);
          }
        }
      }
    }
    const sandPattern = ctx.createPattern(patCanvas, 'repeat');

    const GRAINS = 110;
    const grains: SandGrain[] = [];
    const spawnGrain = (g: SandGrain, randomY = false) => {
      g.x = NECK_X + (Math.random() - 0.5) * 5.2;
      g.y = randomY ? NECK_Y + Math.random() * 145 : NECK_Y - 4 + Math.random() * 10;
      g.vy = 115 + Math.random() * 95;
      g.vx = (Math.random() - 0.5) * 14;
      g.size = 1.3 + Math.random() * 1.9;
      g.tone = Math.random();
    };
    for (let i = 0; i < GRAINS; i++) {
      const g: SandGrain = { x: 0, y: 0, vy: 0, vx: 0, size: 1.5, tone: 0.5 };
      spawnGrain(g, true);
      grains.push(g);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let smoothDrain = 0;
    let autoFlow = 0;
    let last = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let disposed = false;

    const traceUpperBulb = () => {
      ctx.beginPath();
      ctx.moveTo(U_CX - U_RX, U_CY - 8);
      ctx.bezierCurveTo(U_CX - U_RX - 2, U_CY - U_RY, U_CX + U_RX + 4, U_CY - U_RY + 4, U_CX + U_RX, U_CY - 4);
      ctx.bezierCurveTo(U_CX + U_RX - 2, U_CY + 44, NECK_X + 18, NECK_Y - 12, NECK_X + 4, NECK_Y);
      ctx.lineTo(NECK_X - 4, NECK_Y);
      ctx.bezierCurveTo(NECK_X - 18, NECK_Y - 14, U_CX - U_RX + 2, U_CY + 40, U_CX - U_RX, U_CY - 8);
      ctx.closePath();
    };

    const traceLowerBulb = () => {
      ctx.beginPath();
      ctx.moveTo(NECK_X - 4, NECK_Y);
      ctx.lineTo(NECK_X + 4, NECK_Y);
      ctx.bezierCurveTo(NECK_X + 20, NECK_Y + 14, L_CX + L_RX + 2, L_CY - 38, L_CX + L_RX, L_CY + 8);
      ctx.bezierCurveTo(L_CX + L_RX - 2, L_CY + L_RY, L_CX - L_RX + 2, L_CY + L_RY - 2, L_CX - L_RX, L_CY + 4);
      ctx.bezierCurveTo(L_CX - L_RX - 2, L_CY - 42, NECK_X - 20, NECK_Y + 14, NECK_X - 4, NECK_Y);
      ctx.closePath();
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      elapsed += dt;

      const isActive = activeRef.current;
      const scrollDrain = drainProgressRef.current ?? 0;

      if (isActive && !reducedMotion) {
        const autoSpeed = 0.045 + scrollDrain * 0.22;
        autoFlow = Math.min(0.28, autoFlow + dt * autoSpeed);
      } else if (!isActive) {
        autoFlow = Math.max(0, autoFlow - dt * 0.5);
      }

      const targetDrain = isActive ? clamp01(Math.max(autoFlow, scrollDrain * 0.96 + 0.04)) : 0;
      const lerpRate = scrollDrain > 0.04 ? 11.5 : 4.5;
      const prevDrain = smoothDrain;
      smoothDrain += (targetDrain - smoothDrain) * (1 - Math.exp(-lerpRate * dt));

      const drainVelocity = Math.abs(smoothDrain - prevDrain) / Math.max(dt, 0.001);
      const speedBoost = 1.0 + scrollDrain * 4.8 + Math.min(4.2, drainVelocity * 6.0);

      ctx.clearRect(0, 0, W, H);

      ctx.save();
      traceUpperBulb();
      const glassGradTop = ctx.createRadialGradient(U_CX - 18, U_CY - 22, 8, U_CX, U_CY, U_RY);
      glassGradTop.addColorStop(0, 'rgba(255, 244, 232, 0.14)');
      glassGradTop.addColorStop(0.75, 'rgba(255, 224, 200, 0.04)');
      glassGradTop.addColorStop(1, 'rgba(20, 8, 12, 0.14)');
      ctx.fillStyle = glassGradTop;
      ctx.fill();
      ctx.restore();

      ctx.save();
      traceLowerBulb();
      const glassGradBot = ctx.createRadialGradient(L_CX - 18, L_CY - 16, 8, L_CX, L_CY, L_RY);
      glassGradBot.addColorStop(0, 'rgba(255, 244, 232, 0.12)');
      glassGradBot.addColorStop(0.75, 'rgba(255, 224, 200, 0.04)');
      glassGradBot.addColorStop(1, 'rgba(20, 8, 12, 0.16)');
      ctx.fillStyle = glassGradBot;
      ctx.fill();
      ctx.restore();

      // 1. Upper bulb golden sand
      const topFill = clamp01(0.86 * (1 - smoothDrain * 0.96));
      if (topFill > 0.015) {
        ctx.save();
        traceUpperBulb();
        ctx.clip();

        const surfaceY = NECK_Y - 12 - topFill * 108;
        const funnelDepth = (isActive ? 10 + scrollDrain * 18 : 4) * Math.min(1, topFill * 2.5);
        const ripple = Math.sin(elapsed * 6.5 * Math.min(speedBoost, 3)) * 1.4 * (isActive ? 1 : 0);

        ctx.beginPath();
        ctx.moveTo(U_CX - U_RX - 8, surfaceY - 4);
        ctx.quadraticCurveTo(U_CX - 22, surfaceY - 5 + ripple, NECK_X, surfaceY + funnelDepth);
        ctx.quadraticCurveTo(U_CX + 26, surfaceY - 3 - ripple, U_CX + U_RX + 8, surfaceY + 4);
        ctx.lineTo(U_CX + U_RX + 8, NECK_Y + 6);
        ctx.lineTo(U_CX - U_RX - 8, NECK_Y + 6);
        ctx.closePath();

        ctx.fillStyle = sandPattern || '#d9b539';
        ctx.fill();

        const topShade = ctx.createLinearGradient(U_CX - 48, surfaceY, U_CX + 46, NECK_Y);
        topShade.addColorStop(0, 'rgba(255, 232, 128, 0.34)');
        topShade.addColorStop(0.45, 'rgba(180, 134, 24, 0.06)');
        topShade.addColorStop(0.85, 'rgba(24, 18, 6, 0.54)');
        topShade.addColorStop(1, 'rgba(14, 10, 4, 0.72)');
        ctx.fillStyle = topShade;
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 235, 132, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(U_CX - U_RX, surfaceY - 3);
        ctx.quadraticCurveTo(U_CX - 22, surfaceY - 5 + ripple, NECK_X, surfaceY + funnelDepth);
        ctx.quadraticCurveTo(U_CX + 26, surfaceY - 3 - ripple, U_CX + U_RX, surfaceY + 4);
        ctx.stroke();

        ctx.restore();
      }

      // 2. Lower bulb golden sand mound
      const botFill = clamp01(0.14 + smoothDrain * 0.80);
      const pilePeakY = L_CY + L_RY - 8 - botFill * 116;

      ctx.save();
      traceLowerBulb();
      ctx.clip();

      const coneRise = Math.min(34, 12 + botFill * 28) * (1 - botFill * 0.35);
      const edgeY = pilePeakY + coneRise;

      ctx.beginPath();
      ctx.moveTo(L_CX - L_RX - 8, edgeY + 4);
      ctx.quadraticCurveTo(L_CX - 24, pilePeakY + coneRise * 0.35, NECK_X - 2, pilePeakY);
      ctx.quadraticCurveTo(L_CX + 24, pilePeakY + coneRise * 0.42, L_CX + L_RX + 8, edgeY + 8);
      ctx.lineTo(L_CX + L_RX + 8, L_CY + L_RY + 10);
      ctx.lineTo(L_CX - L_RX - 8, L_CY + L_RY + 10);
      ctx.closePath();

      ctx.fillStyle = sandPattern || '#d9b539';
      ctx.fill();

      const botShade = ctx.createLinearGradient(L_CX - 54, pilePeakY, L_CX + 48, L_CY + L_RY);
      botShade.addColorStop(0, 'rgba(255, 236, 136, 0.36)');
      botShade.addColorStop(0.42, 'rgba(176, 132, 24, 0.08)');
      botShade.addColorStop(0.82, 'rgba(22, 16, 4, 0.58)');
      botShade.addColorStop(1, 'rgba(10, 8, 2, 0.78)');
      ctx.fillStyle = botShade;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 232, 120, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(L_CX - L_RX, edgeY + 3);
      ctx.quadraticCurveTo(L_CX - 24, pilePeakY + coneRise * 0.35, NECK_X - 2, pilePeakY);
      ctx.quadraticCurveTo(L_CX + 24, pilePeakY + coneRise * 0.42, L_CX + L_RX, edgeY + 7);
      ctx.stroke();

      ctx.restore();

      // 3. Fast-falling golden sand stream & cascading grains
      const streamActive = isActive && topFill > 0.025 && !reducedMotion;
      if (streamActive) {
        ctx.save();
        traceLowerBulb();
        ctx.clip();

        const streamWidth = 2.0 + Math.min(4.2, scrollDrain * 3.8 + drainVelocity * 1.4);
        const streamEndY = Math.max(NECK_Y + 6, pilePeakY + 4);

        const jetGrad = ctx.createLinearGradient(NECK_X, NECK_Y, NECK_X, streamEndY);
        jetGrad.addColorStop(0, 'rgba(255, 234, 136, 0.96)');
        jetGrad.addColorStop(0.55, 'rgba(224, 182, 54, 0.92)');
        jetGrad.addColorStop(1, 'rgba(255, 224, 114, 0.85)');

        ctx.strokeStyle = jetGrad;
        ctx.lineWidth = streamWidth;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(NECK_X, NECK_Y - 2);
        const sway = Math.sin(elapsed * 22) * 0.9;
        ctx.quadraticCurveTo(NECK_X - 1 + sway, (NECK_Y + streamEndY) * 0.5, NECK_X - 2, streamEndY);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(26, 20, 6, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(NECK_X + streamWidth * 0.5, NECK_Y);
        ctx.lineTo(NECK_X - 2 + streamWidth * 0.5, streamEndY);
        ctx.stroke();

        const activeCount = Math.min(GRAINS, Math.round(34 + scrollDrain * 76));
        for (let i = 0; i < activeCount; i++) {
          const g = grains[i];
          g.y += g.vy * speedBoost * dt;
          g.x += g.vx * dt * (g.y > streamEndY - 12 ? 3.2 : 0.25);

          if (g.y > streamEndY + 8) {
            spawnGrain(g, false);
          }

          const distToPeak = Math.abs(g.y - streamEndY);
          const splashX = distToPeak < 14 ? (g.tone - 0.5) * (14 - distToPeak) * (0.9 + scrollDrain * 1.4) : 0;

          ctx.fillStyle =
            g.tone > 0.72 ? '#ffea8a' : g.tone > 0.28 ? '#dfb83d' : '#241c08';
          const stretch = Math.min(5.5, 1.0 + speedBoost * 0.65);
          ctx.fillRect(g.x + splashX, g.y, g.size, g.size * stretch);
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [drainProgressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export interface AskCMStageProps {
  project: PortfolioProject;
  /** Exact bounding rect of the clicked folded paper sheet on Page 02 */
  originRect: DOMRect | null;
  /** Live icon rect getter so closing always docks pixel-accurately inside the Page 02 icon */
  getOriginRect?: () => DOMRect | null;
  /** Normalized cursor -1..1 for live 3D camera & multi-plane depth parallax */
  cursorRef: React.RefObject<{ x: number; y: number }>;
  onClose: () => void;
}

/**
 * AskCM Interactive 4-Scene Full-Screen 3D Dossier:
 * - Physical DocumentFoldTransition opening straight from the Page 02 icon & folding back inside on close.
 * - Edge-to-edge responsive full-screen framing across desktop & mobile.
 * - Final scroll at the end of Scene 4 naturally folds the document shut and returns to Page 02!
 */
export function AskCMStage({
  project,
  originRect,
  getOriginRect,
  cursorRef,
  onClose,
}: AskCMStageProps) {
  const [foldPhase, setFoldPhase] = useState<FoldMotionState>('opening');
  const [activeOriginRect, setActiveOriginRect] = useState<DOMRect | null>(originRect);
  const [innerProgress, setInnerProgress] = useState(0);

  // Scene 1 entrance states
  const [s1DocVisible, setS1DocVisible] = useState(false);
  const [s1HandsVisible, setS1HandsVisible] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);
  const [s1GuyVisible, setS1GuyVisible] = useState(false);

  // Scene 2 entrance states
  const [s2Entered, setS2Entered] = useState(false);
  const [s2FrameVisible, setS2FrameVisible] = useState(false);
  const [s2HandsVisible, setS2HandsVisible] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);

  // Scene 3 entrance states
  const [s3Entered, setS3Entered] = useState(false);
  const [s3WindowVisible, setS3WindowVisible] = useState(false);
  const [s3ClockVisible, setS3ClockVisible] = useState(false);
  const [s3HandVisible, setS3HandVisible] = useState(false);
  const [s3ClockTouched, setS3ClockTouched] = useState(false);

  // Scene 4 entrance states (Closed Fortune Cookie -> Hands Pull Open -> Blank Prediction Paper Emerges!)
  const [s4Entered, setS4Entered] = useState(false);
  const [s4CookieIn, setS4CookieIn] = useState(false);
  const [s4Opened, setS4Opened] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const innerProgressRef = useRef(0);
  const s3DrainRef = useRef(0);
  const closingTriggeredRef = useRef(false);

  // Live 3D parallax refs across all 4 scenes
  const s1StageRef = useRef<HTMLDivElement | null>(null);
  const s1DocParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1GuyParallaxRef = useRef<HTMLDivElement | null>(null);
  const s1HandParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);

  const s2StageRef = useRef<HTMLDivElement | null>(null);
  const s2FrameParallaxRef = useRef<HTMLDivElement | null>(null);
  const s2HandParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const s2BackParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);

  const s3StageRef = useRef<HTMLDivElement | null>(null);
  const s3ClockParallaxRef = useRef<HTMLDivElement | null>(null);
  const s3HandParallaxRef = useRef<HTMLDivElement | null>(null);

  const s4StageRef = useRef<HTMLDivElement | null>(null);
  const s4LeftParallaxRef = useRef<HTMLDivElement | null>(null);
  const s4RightParallaxRef = useRef<HTMLDivElement | null>(null);
  const s4PaperParallaxRef = useRef<HTMLDivElement | null>(null);

  const s1TimersRef = useRef<number[]>([]);
  const s2TimersRef = useRef<number[]>([]);
  const s3TimersRef = useRef<number[]>([]);
  const s4TimersRef = useRef<number[]>([]);

  const clearTimers = useCallback((listRef: React.MutableRefObject<number[]>) => {
    for (const id of listRef.current) window.clearTimeout(id);
    listRef.current = [];
  }, []);

  // ── Scene 1 Entrance ──
  const runScene1Choreography = useCallback(
    (initialWaitMs: number) => {
      clearTimers(s1TimersRef);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        setS1DocVisible(true);
        setS1HandsVisible([true, true, true, true]);
        setS1GuyVisible(true);
        return;
      }

      setS1DocVisible(false);
      setS1HandsVisible([false, false, false, false]);
      setS1GuyVisible(false);

      s1TimersRef.current.push(
        window.setTimeout(() => setS1DocVisible(true), initialWaitMs),
      );

      S1_HANDS.forEach((hand, idx) => {
        s1TimersRef.current.push(
          window.setTimeout(() => {
            setS1HandsVisible((prev) => {
              const next: [boolean, boolean, boolean, boolean] = [...prev];
              next[idx] = true;
              return next;
            });
          }, initialWaitMs + hand.enterDelayMs),
        );
      });

      s1TimersRef.current.push(
        window.setTimeout(() => setS1GuyVisible(true), initialWaitMs + 1960),
      );
    },
    [clearTimers],
  );

  // ── Scene 2 Entrance ──
  useEffect(() => {
    clearTimers(s2TimersRef);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!s2Entered) {
      setS2FrameVisible(false);
      setS2HandsVisible([false, false, false, false]);
      return;
    }
    if (reducedMotion) {
      setS2FrameVisible(true);
      setS2HandsVisible([true, true, true, true]);
      return;
    }

    s2TimersRef.current.push(window.setTimeout(() => setS2FrameVisible(true), 90));
    S2_CORNER_HANDS.forEach((hand, idx) => {
      s2TimersRef.current.push(
        window.setTimeout(() => {
          setS2HandsVisible((prev) => {
            const next: [boolean, boolean, boolean, boolean] = [...prev];
            next[idx] = true;
            return next;
          });
        }, hand.delayMs),
      );
    });
    return () => clearTimers(s2TimersRef);
  }, [clearTimers, s2Entered]);

  // ── Scene 3 Entrance ──
  useEffect(() => {
    clearTimers(s3TimersRef);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!s3Entered) {
      setS3WindowVisible(false);
      setS3ClockVisible(false);
      setS3HandVisible(false);
      setS3ClockTouched(false);
      return;
    }
    if (reducedMotion) {
      setS3WindowVisible(true);
      setS3ClockVisible(true);
      setS3HandVisible(true);
      setS3ClockTouched(true);
      return;
    }

    s3TimersRef.current.push(window.setTimeout(() => setS3WindowVisible(true), 80));
    s3TimersRef.current.push(window.setTimeout(() => setS3ClockVisible(true), 520));
    s3TimersRef.current.push(window.setTimeout(() => setS3HandVisible(true), 1040));
    s3TimersRef.current.push(window.setTimeout(() => setS3ClockTouched(true), 1620));

    return () => clearTimers(s3TimersRef);
  }, [clearTimers, s3Entered]);

  // ── Scene 4 Entrance (Fortune Cookie Closed Together -> Hands Pull Cookie Apart -> Blank Paper Emerges!) ──
  useEffect(() => {
    clearTimers(s4TimersRef);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!s4Entered) {
      setS4CookieIn(false);
      setS4Opened(false);
      return;
    }
    if (reducedMotion) {
      setS4CookieIn(true);
      setS4Opened(true);
      return;
    }

    // 1. Both hands enter gripping the closed fortune cookie
    s4TimersRef.current.push(window.setTimeout(() => setS4CookieIn(true), 90));
    // 2. Smooth dramatic pull apart revealing the clean blank white prediction paper slip!
    s4TimersRef.current.push(window.setTimeout(() => setS4Opened(true), 680));

    return () => clearTimers(s4TimersRef);
  }, [clearTimers, s4Entered]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearTimers(s1TimersRef);
      clearTimers(s2TimersRef);
      clearTimers(s3TimersRef);
      clearTimers(s4TimersRef);
    };
  }, [clearTimers]);

  const handleOpenComplete = useCallback(() => {
    setFoldPhase('open');
    scrollContainerRef.current?.focus({ preventScroll: true });
    runScene1Choreography(40);
  }, [runScene1Choreography]);

  const handleClose = useCallback(() => {
    if (closingTriggeredRef.current || foldPhase === 'closing') return;
    closingTriggeredRef.current = true;
    clearTimers(s1TimersRef);
    clearTimers(s2TimersRef);
    clearTimers(s3TimersRef);
    clearTimers(s4TimersRef);
    const liveRect = getOriginRect?.() ?? originRect;
    setActiveOriginRect(liveRect);
    setFoldPhase('closing');
  }, [clearTimers, foldPhase, getOriginRect, originRect]);

  const handleCloseComplete = useCallback(() => {
    onClose();
  }, [onClose]);

  // ── Native Scroll Listener Driving All 4 Scenes + Last-Scroll Auto Fold-Close! ──
  const handleInternalScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || closingTriggeredRef.current) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const p = clamp01(el.scrollTop / maxScroll);
    innerProgressRef.current = p;
    setInnerProgress(p);

    // Trigger choreographies cleanly within each scene's scroll band
    setS2Entered(p >= 0.17 && p <= 0.52);
    setS3Entered(p >= 0.41 && p <= 0.76);
    setS4Entered(p >= 0.67);

    // Fast-falling hourglass sand accelerates smoothly through Scene 3 (0.49 -> 0.69)
    s3DrainRef.current = clamp01((p - 0.49) / 0.2);

    // Scrolling to the very end of the project naturally folds and closes it back into the AskCM icon!
    if (p >= 0.985) {
      handleClose();
    }
  }, [handleClose]);

  // Smooth step-scroll button: Scene 1 -> Scene 2 -> Scene 3 -> Fast Sand -> Scene 4 -> Fold & Close
  const handleScrollNext = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const cur = innerProgressRef.current;
    if (cur >= 0.84) {
      el.scrollTo({ top: maxScroll, behavior: 'smooth' });
      return;
    }
    const targetFrac =
      cur < 0.21 ? 0.33 : cur < 0.43 ? 0.52 : cur < 0.64 ? 0.68 : 0.86;
    el.scrollTo({ top: Math.round(maxScroll * targetFrac), behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }
      const el = scrollContainerRef.current;
      if (!el || foldPhase !== 'open') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        el.scrollBy({ top: e.key === 'PageDown' ? el.clientHeight * 0.75 : 220, behavior: 'smooth' });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        el.scrollBy({ top: e.key === 'PageUp' ? -el.clientHeight * 0.75 : -220, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [foldPhase, handleClose]);

  // Continuous live 3D camera tilt + multi-plane depth parallax across all 4 scenes
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let smoothX = 0;
    let smoothY = 0;
    let last = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      elapsed += dt;

      const motion = reducedMotion ? 0 : 1;
      const cur = cursorRef.current;
      const lerp = 1 - Math.exp(-5.5 * dt);
      smoothX += (cur.x - smoothX) * lerp;
      smoothY += (cur.y - smoothY) * lerp;

      // Scene 1
      if (s1StageRef.current) {
        s1StageRef.current.style.transform = `rotateY(${(smoothX * 3.6 * motion).toFixed(3)}deg) rotateX(${(smoothY * 2.4 * motion).toFixed(3)}deg)`;
      }
      if (s1DocParallaxRef.current) {
        const dx = -smoothX * 15 * motion;
        const dy = smoothY * 10 * motion + Math.sin(elapsed * 1.25) * 2.2 * motion;
        s1DocParallaxRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 34px)`;
      }
      if (s1GuyParallaxRef.current) {
        const gx = -smoothX * 20 * motion;
        const gy = smoothY * 11 * motion;
        s1GuyParallaxRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 44px)`;
      }
      for (let i = 0; i < S1_HANDS.length; i++) {
        const el = s1HandParallaxRefs.current[i];
        if (!el) continue;
        const spec = S1_HANDS[i];
        const hx = -smoothX * 13 * spec.parallax * motion + Math.sin(elapsed * 1.15 + spec.phase) * 2.6 * motion;
        const hy = smoothY * 9 * spec.parallax * motion + Math.cos(elapsed * 1.35 + spec.phase) * 2.2 * motion;
        el.style.transform = `translate3d(${hx.toFixed(2)}px, ${hy.toFixed(2)}px, ${spec.zDepth}px)`;
      }

      // Scene 2
      if (s2StageRef.current) {
        s2StageRef.current.style.transform = `rotateY(${(smoothX * 3.5 * motion).toFixed(3)}deg) rotateX(${(smoothY * 2.4 * motion).toFixed(3)}deg)`;
      }
      if (s2FrameParallaxRef.current) {
        const fx = -smoothX * 10 * motion;
        const fy = smoothY * 8 * motion + Math.sin(elapsed * 1.05) * 2.0 * motion;
        s2FrameParallaxRef.current.style.transform = `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 18px)`;
      }
      for (let i = 0; i < S2_CORNER_HANDS.length; i++) {
        const spec = S2_CORNER_HANDS[i];
        const hx = -smoothX * 15 * spec.parallax * motion + Math.sin(elapsed * 1.1 + spec.phase) * 2.0 * motion;
        const hy = smoothY * 11 * spec.parallax * motion + Math.cos(elapsed * 1.2 + spec.phase) * 1.8 * motion;

        const frontEl = s2HandParallaxRefs.current[i];
        if (frontEl) frontEl.style.transform = `translate3d(${hx.toFixed(2)}px, ${hy.toFixed(2)}px, 38px)`;
        const backEl = s2BackParallaxRefs.current[i];
        if (backEl) backEl.style.transform = `translate3d(${(hx * 0.78).toFixed(2)}px, ${(hy * 0.78).toFixed(2)}px, 6px)`;
      }

      // Scene 3
      if (s3StageRef.current) {
        s3StageRef.current.style.transform = `rotateY(${(smoothX * 3.2 * motion).toFixed(3)}deg) rotateX(${(smoothY * 2.2 * motion).toFixed(3)}deg)`;
      }
      if (s3ClockParallaxRef.current) {
        const cx = -smoothX * 12 * motion;
        const cy = smoothY * 8 * motion;
        s3ClockParallaxRef.current.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 28px)`;
      }
      if (s3HandParallaxRef.current) {
        const hx = -smoothX * 9 * motion;
        const hy = smoothY * 7 * motion + Math.sin(elapsed * 1.45) * 1.6 * motion;
        s3HandParallaxRef.current.style.transform = `translate3d(${hx.toFixed(2)}px, ${hy.toFixed(2)}px, 36px)`;
      }

      // Scene 4 (Fortune Cookie Hands + Blank Prediction Paper)
      if (s4StageRef.current) {
        s4StageRef.current.style.transform = `rotateY(${(smoothX * 3.2 * motion).toFixed(3)}deg) rotateX(${(smoothY * 2.2 * motion).toFixed(3)}deg)`;
      }
      if (s4LeftParallaxRef.current) {
        const lx = -smoothX * 14 * motion + Math.sin(elapsed * 1.15) * 2.0 * motion;
        const ly = smoothY * 10 * motion + Math.cos(elapsed * 1.2) * 1.8 * motion;
        s4LeftParallaxRef.current.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 36px)`;
      }
      if (s4RightParallaxRef.current) {
        const rx = -smoothX * 14 * motion - Math.sin(elapsed * 1.15) * 2.0 * motion;
        const ry = smoothY * 10 * motion - Math.cos(elapsed * 1.2) * 1.8 * motion;
        s4RightParallaxRef.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 36px)`;
      }
      if (s4PaperParallaxRef.current) {
        const px = -smoothX * 9 * motion;
        const py = smoothY * 7 * motion;
        s4PaperParallaxRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 16px)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [cursorRef]);

  // Smooth cross-dissolve opacities across all 4 scenes + final closing scroll band (0.90 -> 1.00)
  const s1Opacity = 1 - smoothstep(0.17, 0.24, innerProgress);
  const s2Opacity = smoothstep(0.18, 0.25, innerProgress) * (1 - smoothstep(0.41, 0.48, innerProgress));
  const s3Opacity = smoothstep(0.42, 0.49, innerProgress) * (1 - smoothstep(0.67, 0.74, innerProgress));
  const s4Opacity = smoothstep(0.68, 0.75, innerProgress);

  // Subtle vertical parallax glide during cross-scene transitions
  const s1GlideY = smoothstep(0.17, 0.24, innerProgress) * -4.2;
  const s2GlideY = (1 - smoothstep(0.18, 0.25, innerProgress)) * 4.2 - smoothstep(0.41, 0.48, innerProgress) * 4.2;
  const s3GlideY = (1 - smoothstep(0.42, 0.49, innerProgress)) * 4.2 - smoothstep(0.67, 0.74, innerProgress) * 4.2;
  const s4GlideY = (1 - smoothstep(0.68, 0.75, innerProgress)) * 4.2;

  // Extra scroll-linked stretch on Scene 4 so scrolling deeper gently pulls the cookie open wider
  const s4ScrollStretch = smoothstep(0.76, 0.89, innerProgress);
  // Final closing pull (0.90 -> 0.985) signals upcoming paper fold-close!
  const endPull = smoothstep(0.9, 0.985, innerProgress);

  const showInteractiveStage = foldPhase === 'open';
  const isAtCloseScroll = innerProgress >= 0.84;
  const showScrollCue = showInteractiveStage && s1GuyVisible && innerProgress < 0.98;

  return (
    <>
      {/* Physical 3D Document Fold Opening & Closing Shell */}
      <DocumentFoldTransition
        project={project}
        phase={foldPhase}
        originRect={activeOriginRect}
        onOpenComplete={handleOpenComplete}
        onCloseComplete={handleCloseComplete}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={project.shortLabel}
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className={`fixed inset-0 z-40 overflow-hidden bg-black ${
          showInteractiveStage ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{
          transition: 'opacity 180ms ease-out',
        }}
      >
        {/* Pure black stage + tiny blue halftone dots that light up along the cursor path */}
        <CursorDotField className="fixed inset-0 z-0 h-full w-full" />

        {/* Rich Dual-Layer Analog Black Grain matching Page 02 seamlessly */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: FINE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '220px 220px',
            opacity: 0.25,
            mixBlendMode: 'screen',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: COARSE_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '260px 260px',
            opacity: 0.15,
            mixBlendMode: 'soft-light',
          }}
        />

        {/* Native Scrollable 4-Scene Timeline + Last-Scroll Fold-Close (data-lenis-prevent!) */}
        <div
          ref={scrollContainerRef}
          tabIndex={-1}
          onScroll={handleInternalScroll}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="relative z-10 h-full w-full overflow-y-auto overscroll-contain focus:outline-none"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* 620vh continuous scroll track: Scene 1 -> Scene 2 -> Scene 3 (Fast Sand) -> Scene 4 (Fortune Cookie) -> Fold & Close */}
          <div className="relative w-full" style={{ height: '422vh' }}>
            <div
              className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden"
              style={{
                transform: `scale(${(1 - endPull * 0.055).toFixed(4)})`,
                opacity: 1 - endPull * 0.25,
              }}
            >
              {/* ══════════════════════════════════════════════════════════════
                  SCENE 1: AskCM Pure-Black Document Stack + 4 Hands + Office Guy
                 ══════════════════════════════════════════════════════════════ */}
              {/* Side copy (kinetic type) — scene 1 left of the artwork, scene 3 right of it */}
              <AskCMSideCopy
                side="left"
                opacity={s1Opacity}
                active={s1Opacity > 0.6 && foldPhase === 'open'}
                kicker="2.1 · AskCM"
                title="Multi-agent analytics hub"
                bullets={[
                  'Evolved a RAG text-to-SQL system into a customised LibreChat deployment.',
                  'Custom MCP server with 8 tools: glossary search, describe_table, run_query and spend tracking.',
                  'Specialist agents answer business questions straight from governed data.',
                  'ClickHouse backend: 6 golden tables pre-joined from ~12 source tables.',
                ]}
              />
              <AskCMSideCopy
                side="left"
                opacity={s3Opacity}
                active={s3Opacity > 0.6 && foldPhase === 'open'}
                kicker="Time saved"
                title="From ~2 hours to under 10 minutes"
                bullets={[
                  'A typical business data request used to take ~2 hours of analyst time.',
                  'Before that, requests could wait ~2 days in the data team queue.',
                  'Answers now come back in under 10 minutes, straight from chat.',
                ]}
                stats={[
                  { value: '~2h → <10m', label: 'per request' },
                  { value: '~2 days', label: 'queue wait removed' },
                ]}
              />

              <AskCMSideCopy
                side="right"
                opacity={s2Opacity}
                active={s2FrameVisible && s2Opacity > 0.55 && foldPhase === 'open'}
                kicker="Agents & guardrails"
                title="Built to be trusted with real data"
                bullets={[
                  'Each agent replicates one of the data team’s business SPOCs.',
                  'Table allowlist, read-only access and audit logging; credentials never exposed to the model.',
                  'All 39 adversarial test queries refused.',
                  'Cross-checked 13 queries (17 checks) against real data, including an exact match on 453,702 logged-in users.',
                ]}
              />
              <AskCMSideCopy
                side="right"
                opacity={s4Opacity}
                active={s4Opened && s4Opacity > 0.5 && foldPhase === 'open'}
                kicker="Cost saved"
                title="~85% lower cost per question"
                bullets={[
                  'Rs. 2.75 down to Rs. 0.44 for every question asked.',
                  'Model switching: the right-sized model for each request.',
                  'A halved prompt, cutting tokens on every call.',
                  'Per-user budgets with a live spend dashboard.',
                ]}
                stats={[{ value: 'Rs. 0.44', label: 'per question now' }]}
              />

              <div
                aria-hidden={s1Opacity < 0.02}
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                style={{
                  opacity: s1Opacity,
                  transform: `translate3d(0, ${s1GlideY.toFixed(3)}vh, 0)`,
                  perspective: '1500px',
                }}
              >
                <AskCMTv label="AskCM" className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:translate-x-[15vw]">
                <div className="relative aspect-[2692/1504] w-full overflow-hidden [container-type:inline-size]" style={{ borderRadius: '2.4cqw' }}>
                <div
                  ref={s1StageRef}
                  className="relative h-full w-full will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[46%] left-[52%] h-[58%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-700"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(46, 122, 245, 0.2) 0%, rgba(16, 36, 78, 0.08) 48%, rgba(0, 0, 0, 0) 76%)',
                      filter: 'blur(38px)',
                      opacity: s1DocVisible ? 1 : 0,
                    }}
                  />

                  <div
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${S1_DOC.leftPct}%`,
                      top: `${S1_DOC.topPct}%`,
                      width: `${S1_DOC.widthPct}%`,
                      height: `${S1_DOC.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s1DocParallaxRef} className="h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S1_DOC.src}
                        alt="AskCM document stack"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s1DocVisible ? 1 : 0,
                          transform: s1DocVisible
                            ? 'translate3d(0, 0, 0) scale(1) rotateX(0deg)'
                            : 'translate3d(0, 14%, -90px) scale(0.84) rotateX(11deg)',
                          filter: s1DocVisible
                            ? 'drop-shadow(0 26px 40px rgba(0, 0, 0, 0.82))'
                            : 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.3))',
                          transition:
                            'transform 820ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 520ms ease-out, filter 820ms ease-out',
                        }}
                      />
                    </div>
                  </div>

                  {S1_HANDS.map((hand, idx) => {
                    const visible = s1HandsVisible[idx];
                    return (
                      <div
                        key={hand.id}
                        className="pointer-events-none absolute z-25"
                        style={{
                          left: `${hand.leftPct}%`,
                          top: `${hand.topPct}%`,
                          width: `${hand.widthPct}%`,
                          height: `${hand.heightPct}%`,
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        <div
                          ref={(el) => {
                            s1HandParallaxRefs.current[idx] = el;
                          }}
                          className="h-full w-full will-change-transform"
                        >
                          <img decoding="async"
                            src={hand.src}
                            alt={`Reaching hand ${idx + 1}`}
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="h-full w-full select-none will-change-[transform,opacity]"
                            style={{
                              opacity: visible ? 1 : 0,
                              transform: visible
                                ? 'translate3d(0%, 0%, 0px) rotate(0deg)'
                                : `translate3d(${hand.enterOffsetX}%, ${hand.enterOffsetY}%, 0px) rotate(${hand.enterRotDeg}deg)`,
                              transition:
                                'transform 760ms cubic-bezier(0.16, 0.92, 0.24, 1), opacity 420ms ease-out',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div
                    className="pointer-events-none absolute z-30"
                    style={{
                      left: `${S1_GUY.leftPct}%`,
                      top: `${S1_GUY.topPct}%`,
                      width: `${S1_GUY.widthPct}%`,
                      height: `${S1_GUY.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s1GuyParallaxRef} className="h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S1_GUY.src}
                        alt="Analyst holding AskCM stack"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s1GuyVisible ? 1 : 0,
                          transform: s1GuyVisible
                            ? 'translate3d(0%, 0%, 0px) scale(1)'
                            : 'translate3d(-38%, 2%, 0px) scale(0.98)',
                          filter: 'drop-shadow(12px 18px 28px rgba(0, 0, 0, 0.7))',
                          transition:
                            'transform 880ms cubic-bezier(0.16, 0.9, 0.22, 1), opacity 520ms ease-out',
                        }}
                      />
                    </div>
                  </div>
                </div>
            <AskCMCrtGlass on={s1Opacity > 0.9 && foldPhase === 'open'} />
                </div>
                </AskCMTv>
              </div>

            {/* ══════════════════════════════════════════════════════════════
                SCENE 2: Wooden Frame FIRST -> 4 Corner Hands Grip Frame
               ══════════════════════════════════════════════════════════════ */}
            <div
              aria-hidden={s2Opacity < 0.02}
              className="pointer-events-none absolute inset-0 flex items-start justify-center pt-[56px] landscape:items-center landscape:pt-0"
              style={{
                opacity: s2Opacity,
                transform: `translate3d(0, ${s2GlideY.toFixed(3)}vh, 0)`,
                perspective: '1500px',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[60vh] w-[60vh] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000"
                style={{
                  background:
                    'radial-gradient(circle, rgba(58, 148, 240, 0.22) 0%, rgba(18, 42, 82, 0.1) 46%, rgba(0, 0, 0, 0) 74%)',
                  filter: 'blur(42px)',
                  opacity: s2FrameVisible ? 1 : 0,
                }}
              />

              <AskCMTv label="AskCM" className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:-translate-x-[15vw]">
                <div className="relative aspect-[2660/1536] w-full overflow-hidden [container-type:inline-size]" style={{ borderRadius: '2.4cqw' }}>
                <div
                  ref={s2StageRef}
                  className="relative h-full w-full will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div
                    ref={s2FrameParallaxRef}
                    className="pointer-events-none absolute inset-0 will-change-transform"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div
                      className="absolute z-10"
                      style={{
                        left: `${S2_FRAME.leftPct}%`,
                        top: `${S2_FRAME.topPct}%`,
                        width: `${S2_FRAME.widthPct}%`,
                        height: `${S2_FRAME.heightPct}%`,
                      }}
                    >
                      <img decoding="async"
                        src={S2_FRAME.skySrc}
                        alt="Blue sky inside wooden frame"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s2FrameVisible ? 1 : 0,
                          transform: s2FrameVisible
                            ? 'translate3d(0, 0, 0) scale(1)'
                            : 'translate3d(0, 5%, -100px) scale(0.82)',
                          transition:
                            'transform 820ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 540ms ease-out',
                        }}
                      />
                    </div>

                    <div
                      className="pointer-events-none absolute z-15 overflow-hidden"
                      style={{
                        left: `${S2_INNER_CLIP.left}%`,
                        top: `${S2_INNER_CLIP.top}%`,
                        width: `${S2_INNER_CLIP.width}%`,
                        height: `${S2_INNER_CLIP.height}%`,
                      }}
                    >
                      {S2_CORNER_HANDS.map((hand, idx) => {
                        if (!hand.backSrc) return null;
                        const visible = s2HandsVisible[idx];
                        const relLeft = ((hand.backLeftPct - S2_INNER_CLIP.left) / S2_INNER_CLIP.width) * 100;
                        const relTop = ((hand.backTopPct - S2_INNER_CLIP.top) / S2_INNER_CLIP.height) * 100;
                        const relW = (hand.backWidthPct / S2_INNER_CLIP.width) * 100;
                        const relH = (hand.backHeightPct / S2_INNER_CLIP.height) * 100;

                        return (
                          <div
                            key={`back-${hand.id}`}
                            className="absolute"
                            style={{
                              left: `${relLeft.toFixed(3)}%`,
                              top: `${relTop.toFixed(3)}%`,
                              width: `${relW.toFixed(3)}%`,
                              height: `${relH.toFixed(3)}%`,
                            }}
                          >
                            <div
                              ref={(el) => {
                                s2BackParallaxRefs.current[idx] = el;
                              }}
                              className="h-full w-full will-change-transform"
                            >
                              <img decoding="async"
                                src={hand.backSrc}
                                alt=""
                                draggable={false}
                                referrerPolicy="no-referrer"
                                className="h-full w-full select-none will-change-[transform,opacity]"
                                style={{
                                  opacity: visible ? 1 : 0,
                                  transform: visible
                                    ? 'translate3d(0%, 0%, 0px)'
                                    : `translate3d(${hand.enterX * 1.1}%, ${hand.enterY * 1.1}%, 0px)`,
                                  transition:
                                    'transform 860ms cubic-bezier(0.16, 0.92, 0.22, 1), opacity 420ms ease-out',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <AskCMFrameCopy active={s2FrameVisible && s2Opacity > 0.55 && foldPhase === 'open'} />
                    <div
                      className="absolute z-20"
                      style={{
                        left: `${S2_FRAME.leftPct}%`,
                        top: `${S2_FRAME.topPct}%`,
                        width: `${S2_FRAME.widthPct}%`,
                        height: `${S2_FRAME.heightPct}%`,
                      }}
                    >
                      <img decoding="async"
                        src={S2_FRAME.frameSrc}
                        alt="Wooden terracotta frame"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s2FrameVisible ? 1 : 0,
                          transform: s2FrameVisible
                            ? 'translate3d(0, 0, 0) scale(1)'
                            : 'translate3d(0, 5%, -100px) scale(0.82)',
                          filter:
                            'drop-shadow(0 28px 54px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 22px rgba(48, 128, 224, 0.16))',
                          transition:
                            'transform 820ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 540ms ease-out',
                        }}
                      />
                    </div>
                  </div>

                  {S2_CORNER_HANDS.map((hand, idx) => {
                    const visible = s2HandsVisible[idx];
                    return (
                      <div
                        key={hand.id}
                        className="pointer-events-none absolute z-25"
                        style={{
                          left: `${hand.leftPct}%`,
                          top: `${hand.topPct}%`,
                          width: `${hand.widthPct}%`,
                          height: `${hand.heightPct}%`,
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        <div
                          ref={(el) => {
                            s2HandParallaxRefs.current[idx] = el;
                          }}
                          className="h-full w-full will-change-transform"
                        >
                          <img decoding="async"
                            src={hand.frontSrc}
                            alt={`Corner hand ${hand.id}`}
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="h-full w-full select-none will-change-[transform,opacity]"
                            style={{
                              opacity: visible ? 1 : 0,
                              transform: visible
                                ? 'translate3d(0%, 0%, 0px) rotate(0deg)'
                                : `translate3d(${hand.enterX}%, ${hand.enterY}%, 0px) rotate(${hand.enterRot}deg)`,
                              filter: 'drop-shadow(0 14px 28px rgba(0, 0, 0, 0.72))',
                              transition:
                                'transform 860ms cubic-bezier(0.16, 0.92, 0.22, 1), opacity 460ms ease-out',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              <AskCMCrtGlass on={s2Opacity > 0.9 && foldPhase === 'open'} />
                </div>
                </AskCMTv>
            </div>

            {/* ══════════════════════════════════════════════════════════════
                SCENE 3: Arched Sunset Window -> Tilted Sand Clock ->
                Golden Hand From Left Edge Touches Clock -> Sand Cascades FAST!
               ══════════════════════════════════════════════════════════════ */}
            <div
              aria-hidden={s3Opacity < 0.02}
              className="pointer-events-none absolute inset-0 flex items-start justify-center pt-[56px] landscape:items-center landscape:pt-0"
              style={{
                opacity: s3Opacity,
                transform: `translate3d(0, ${s3GlideY.toFixed(3)}vh, 0)`,
                perspective: '1500px',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[74vh] w-[52vh] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000"
                style={{
                  background:
                    'radial-gradient(circle, rgba(212, 84, 52, 0.22) 0%, rgba(164, 54, 34, 0.1) 46%, rgba(0, 0, 0, 0) 76%)',
                  filter: 'blur(48px)',
                  opacity: s3WindowVisible ? 1 : 0,
                }}
              />

              <AskCMTv label="AskCM" className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:translate-x-[15vw]">
                <div className="relative aspect-[2720/1530] w-full overflow-hidden [container-type:inline-size]" style={{ borderRadius: '2.4cqw' }}>
                <div
                  ref={s3StageRef}
                  className="relative h-full w-full will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* 1ST: Empty Arched Sunset Window */}
                  <div
                    className="pointer-events-none absolute z-10"
                    style={{
                      left: `${S3_WINDOW.leftPct}%`,
                      top: `${S3_WINDOW.topPct}%`,
                      width: `${S3_WINDOW.widthPct}%`,
                      height: `${S3_WINDOW.heightPct}%`,
                    }}
                  >
                    <img decoding="async"
                      src={S3_WINDOW.src}
                      alt="Arched sunset window"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full select-none will-change-[transform,opacity]"
                      style={{
                        opacity: s3WindowVisible ? 1 : 0,
                        transform: s3WindowVisible
                          ? 'translate3d(0, 0, 0) scale(1)'
                          : 'translate3d(0, 5%, -80px) scale(0.9)',
                        filter: 'drop-shadow(0 30px 64px rgba(0, 0, 0, 0.88))',
                        transition:
                          'transform 860ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 580ms ease-out',
                      }}
                    />
                  </div>

                  {/* 2ND: Tilted Blue-Gold Sand Clock + Live Fast-Falling Golden Sand INSIDE Glass */}
                  <div
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${S3_CLOCK.leftPct}%`,
                      top: `${S3_CLOCK.topPct}%`,
                      width: `${S3_CLOCK.widthPct}%`,
                      height: `${S3_CLOCK.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s3ClockParallaxRef} className="h-full w-full will-change-transform">
                      <div
                        className="relative h-full w-full origin-bottom will-change-[transform,opacity]"
                        style={{
                          opacity: s3ClockVisible ? 1 : 0,
                          transform: !s3ClockVisible
                            ? 'translate3d(0, 12%, -70px) scale(0.86) rotate(-2deg)'
                            : s3ClockTouched
                              ? 'translate3d(1.2%, 0, 0) scale(1) rotate(1.35deg)'
                              : 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
                          transition: s3ClockTouched
                            ? 'transform 420ms cubic-bezier(0.22, 1.35, 0.36, 1), opacity 520ms ease-out'
                            : 'transform 820ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 520ms ease-out',
                        }}
                      >
                        <img decoding="async"
                          src={S3_CLOCK.backSrc}
                          alt=""
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full select-none"
                        />

                        <HourglassSandCanvas
                          active={s3ClockTouched}
                          drainProgressRef={s3DrainRef}
                        />

                        <img decoding="async"
                          src={S3_CLOCK.frontSrc}
                          alt="Tilted sand clock"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full select-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3RD: Golden Pointing Hand Emerging Strictly From Left Inner Edge of Arched Window */}
                  <div
                    className="pointer-events-none absolute z-30 overflow-hidden"
                    style={{
                      left: `${S3_HAND.leftPct}%`,
                      top: `${S3_HAND.topPct}%`,
                      width: `${S3_HAND.widthPct}%`,
                      height: `${S3_HAND.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s3HandParallaxRef} className="h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S3_HAND.src}
                        alt="Golden hand touching sand clock"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s3HandVisible ? 1 : 0,
                          transform: s3HandVisible
                            ? 'translate3d(0%, 0%, 0px)'
                            : 'translate3d(-104%, 2%, 0px)',
                          filter: 'drop-shadow(6px 10px 16px rgba(0, 0, 0, 0.48))',
                          transition:
                            'transform 760ms cubic-bezier(0.18, 0.92, 0.24, 1), opacity 280ms ease-out',
                        }}
                      />
                    </div>
                  </div>
                </div>
              <AskCMCrtGlass on={s3Opacity > 0.9 && foldPhase === 'open'} />
                </div>
                </AskCMTv>
            </div>

            {/* ══════════════════════════════════════════════════════════════
                SCENE 4 (FINAL LAST IMAGE): Fortune Cookie Splitting Open to
                Reveal Clean Blank White Prediction Paper ("AI Predictions" Removed!)
               ══════════════════════════════════════════════════════════════ */}
            <div
              aria-hidden={s4Opacity < 0.02}
              className="pointer-events-none absolute inset-0 flex items-start justify-center pt-[56px] landscape:items-center landscape:pt-0"
              style={{
                opacity: s4Opacity,
                transform: `translate3d(0, ${s4GlideY.toFixed(3)}vh, 0)`,
                perspective: '1500px',
              }}
            >
              {/* Subtle luminous paper-white ambient halo behind the opening fortune cookie */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[48%] left-1/2 h-[44vh] w-[58vh] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000"
                style={{
                  background:
                    'radial-gradient(circle, rgba(226, 234, 248, 0.16) 0%, rgba(120, 142, 175, 0.06) 46%, rgba(0, 0, 0, 0) 74%)',
                  filter: 'blur(42px)',
                  opacity: s4Opened ? 1 : 0,
                }}
              />

              <AskCMTv label="AskCM" className="w-[96vw] max-w-[1500px] landscape:w-[min(64vw,130dvh)] landscape:-translate-x-[15vw]">
                <div className="relative aspect-[2688/1504] w-full overflow-hidden [container-type:inline-size]" style={{ borderRadius: '2.4cqw' }}>
                <div
                  ref={s4StageRef}
                  className="relative h-full w-full will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Layer 1 (z-15 — TUCKED PHYSICALLY BEHIND BOTH COOKIE SHELLS!):
                      Clean BLANK White Prediction Paper Slip (ready for AskCM points inside!) */}
                  <div
                    className="pointer-events-none absolute z-15"
                    style={{
                      left: `${S4_PAPER.leftPct}%`,
                      top: `${S4_PAPER.topPct}%`,
                      width: `${S4_PAPER.widthPct}%`,
                      height: `${S4_PAPER.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s4PaperParallaxRef} className="relative h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S4_PAPER.src}
                        alt="Clean blank prediction paper inside fortune cookie"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s4Opened ? 1 : 0,
                          transform: s4Opened
                            ? `scaleX(${(1 + s4ScrollStretch * 0.035).toFixed(4)})`
                            : 'scaleX(0.16)',
                          filter: 'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.78))',
                          transition:
                            'transform 920ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 520ms ease-out',
                        }}
                      />
                      <AskCMPaperCopy active={s4Opened && s4Opacity > 0.5 && foldPhase === 'open'} />
                    </div>
                  </div>

                  {/* Layer 2 (z-20): Left Hand + Left Half of Fortune Cookie (starts pressed closed -> pulls left!) */}
                  <div
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${S4_LEFT.leftPct}%`,
                      top: `${S4_LEFT.topPct}%`,
                      width: `${S4_LEFT.widthPct}%`,
                      height: `${S4_LEFT.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s4LeftParallaxRef} className="h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S4_LEFT.src}
                        alt="Left hand pulling fortune cookie open"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s4CookieIn ? 1 : 0,
                          // Starts off-left -> enters gripping closed cookie (+22%) -> pulls open smoothly to rest (0%)!
                          transform: !s4CookieIn
                            ? 'translate3d(-24%, 10%, 0px) rotate(-3deg)'
                            : s4Opened
                              ? `translate3d(${(-s4ScrollStretch * 1.4).toFixed(2)}%, 0%, 0px) rotate(0deg)`
                              : 'translate3d(21%, -2.8%, 0px) rotate(2.2deg)',
                          filter: 'drop-shadow(0 20px 36px rgba(0, 0, 0, 0.85))',
                          transition:
                            'transform 920ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 540ms ease-out',
                        }}
                      />
                    </div>
                  </div>

                  {/* Layer 3 (z-20): Right Hand + Right Half of Fortune Cookie (starts pressed closed -> pulls right!) */}
                  <div
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${S4_RIGHT.leftPct}%`,
                      top: `${S4_RIGHT.topPct}%`,
                      width: `${S4_RIGHT.widthPct}%`,
                      height: `${S4_RIGHT.heightPct}%`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div ref={s4RightParallaxRef} className="h-full w-full will-change-transform">
                      <img decoding="async"
                        src={S4_RIGHT.src}
                        alt="Right hand pulling fortune cookie open"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none will-change-[transform,opacity]"
                        style={{
                          opacity: s4CookieIn ? 1 : 0,
                          // Starts off-right -> enters gripping closed cookie (-22%) -> pulls open smoothly to rest (0%)!
                          transform: !s4CookieIn
                            ? 'translate3d(24%, -8%, 0px) rotate(3deg)'
                            : s4Opened
                              ? `translate3d(${(s4ScrollStretch * 1.4).toFixed(2)}%, 0%, 0px) rotate(0deg)`
                              : 'translate3d(-21%, 2.8%, 0px) rotate(-2.2deg)',
                          filter: 'drop-shadow(0 20px 36px rgba(0, 0, 0, 0.85))',
                          transition:
                            'transform 920ms cubic-bezier(0.18, 0.9, 0.22, 1), opacity 540ms ease-out',
                        }}
                      />
                    </div>
                  </div>
                </div>
              <AskCMCrtGlass on={s4Opacity > 0.9 && foldPhase === 'open'} />
                </div>
                </AskCMTv>
            </div>

            {/* Quiet Downward Scroll Cue (switches to "Scroll to fold & close" at the end!) */}
            {showScrollCue && (
              <button
                type="button"
                onClick={handleScrollNext}
                aria-label={isAtCloseScroll ? 'Scroll to fold and close AskCM' : 'Scroll AskCM experience'}
                className="pointer-events-auto absolute bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white focus:outline-none sm:bottom-6"
              >
                <ArrowDown className="size-3.5 animate-bounce" />
                <span>{isAtCloseScroll ? 'Scroll to fold & close' : 'Scroll'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Subtle Unifying Top Film Grain Pass across AskCM */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          backgroundImage: FINE_GRAIN_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
          opacity: 0.08,
          mixBlendMode: 'overlay',
        }}
      />

      {/* Minimal Top-Left Bar: Back Button + AskCM ONLY */}
      <div className="fixed top-4 left-4 z-50 flex items-center gap-3 sm:top-7 sm:left-8 sm:gap-3.5">
        <button
          type="button"
          onClick={handleClose}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono text-xs tracking-wider text-white/90 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-black/80 hover:text-white focus:outline-none"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back</span>
        </button>

        <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xs">
          {project.shortLabel}
        </span>
      </div>
    </div>
    </>
  );
}
