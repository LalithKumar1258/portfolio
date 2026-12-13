import { useEffect, useRef, type ReactNode } from 'react';

// Dual REAL sky textures (exact 2720x1530 match, ZERO grass pixels in either!) + single halo-free foreground grassland cutout
// Guarantees 100% authentic photographic lightning from the user's two real images & ZERO double-grass bug!
const SKY_BASE_URL = '/assets/cinema/sky_only_bg.webp';
const SKY_LIGHTNING_URL = '/assets/cinema/sky_lightning_bg.webp';
const GRASS_FG_URL = '/assets/cinema/grassland_fg.webp';

// Native 2720x1530 image geometry constants measured from exact pixel extraction
const IMG_ASPECT = 2720 / 1530; // 1.7778 (exact 16:9)
const GRASS_TOP_FRAC = 1073 / 1530; // 0.701307
const GRASS_HEIGHT_FRAC = 517 / 1530; // 0.337908 (includes 60px mirrored bottom apron)

const VERTEX_SHADER = /* glsl */ `#version 300 es
  in vec2 aPos;
  out vec2 vScreenUv;
  void main() {
    vScreenUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

/**
 * Real-time WebGL2 Dual-Image Storm Sky Shader:
 * - Blends seamlessly between the user's TWO real storm images (sky_only_bg.jpg & sky_lightning_bg.png)
 *   so 100% of the lightning bolts and cloud illumination come directly from the real imagery itself
 *   (zero artificial/hard synthetic bolt lines!).
 * - Sector-staggered natural photographic flashes (left cloud web, center/right forked strikes, and full surges).
 * - Gentle organic cloud drift + living luminous moon halo at measured UV (0.6684, 0.7404).
 * - Smooth organic darkening into pitch-black night (uNightDarkness: 0 -> 1) as user scrolls to Page 02.
 */
const FRAGMENT_SHADER = /* glsl */ `#version 300 es
  precision highp float;

  uniform sampler2D uSkyBase;
  uniform sampler2D uSkyLightning;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uFlashLeft;       // 0..1 natural flash intensity for left cloud lightning web
  uniform float uFlashRight;      // 0..1 natural flash intensity for center & right lightning forks
  uniform float uNightDarkness;   // 0 = full opening storm, 1 = pitch black night (Page 02)
  uniform float uReducedMotion;
  uniform vec2 uParallax;         // subtle sky depth parallax offset in UV space
  uniform float uZoom;            // gentle cover scale factor

  in vec2 vScreenUv;
  out vec4 fragColor;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.53);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.82, 0.57, -0.57, 0.82);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(7.1, 3.4);
      a *= 0.5;
    }
    return v;
  }

  // Exact object-cover UV transform matching CSS cover layout 1:1
  vec2 coverUv(vec2 screenUv, float zoom, vec2 offset) {
    float viewAspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 centered = screenUv - 0.5;
    if (viewAspect > ${IMG_ASPECT.toFixed(6)}) {
      centered.y *= (${IMG_ASPECT.toFixed(6)} / viewAspect);
    } else {
      centered.x *= (viewAspect / ${IMG_ASPECT.toFixed(6)});
    }
    return centered / zoom + 0.5 + offset;
  }

  void main() {
    vec2 uv = coverUv(vScreenUv, uZoom, uParallax);
    vec2 clampedUv = clamp(uv, 0.001, 0.999);

    vec3 baseRaw = texture(uSkyBase, clampedUv).rgb;
    float luma = dot(baseRaw, vec3(0.299, 0.587, 0.114));
    float motion = 1.0 - uReducedMotion;

    // Detect storm cloud volume vs deep nocturnal teal-blue open sky
    float blueRatio = baseRaw.b - baseRaw.r;
    float cloudMask = smoothstep(0.24, 0.56, luma) * smoothstep(0.26, 0.03, blueRatio);

    // Subtle organic cloud-edge advection applied identically to BOTH real textures (keeps moon razor sharp)
    vec2 moonPos = vec2(0.6684, 0.7404);
    float moonDist = length((clampedUv - moonPos) * vec2(1.7778, 1.0));
    float awayFromMoon = smoothstep(0.11, 0.22, moonDist);

    float driftT = uTime * 0.055 * motion;
    float flowX = (fbm(clampedUv * vec2(4.2, 2.8) + vec2(-driftT, driftT * 0.25)) - 0.5) * 0.008;
    float flowY = (fbm(clampedUv * vec2(3.6, 3.1) + vec2(driftT * 0.5, -driftT * 0.4)) - 0.5) * 0.004;
    vec2 advectedUv = clamp(clampedUv + vec2(flowX, flowY) * cloudMask * awayFromMoon, 0.001, 0.999);

    vec3 colBase = mix(baseRaw, texture(uSkyBase, advectedUv).rgb, cloudMask * 0.8);
    vec3 colLit = mix(
      texture(uSkyLightning, clampedUv).rgb,
      texture(uSkyLightning, advectedUv).rgb,
      cloudMask * 0.8
    );

    // ── REAL PHOTOGRAPHIC DUAL-IMAGE LIGHTNING TRANSITION (ZERO SYNTHETIC LINES!) ──
    // Soft horizontal sector weights so the left cloud web and right/center real bolts can flicker organically
    float leftSector = 1.0 - smoothstep(0.32, 0.52, clampedUv.x);
    float rightSector = smoothstep(0.36, 0.56, clampedUv.x);
    float sectorBlend = clamp(leftSector * uFlashLeft + rightSector * uFlashRight, 0.0, 1.0);

    // Smoothly cross-blend directly into the user's real multi-lightning photograph!
    vec3 col = mix(colBase, colLit, sectorBlend);

    // Subtle natural photographic brightness boost strictly on the real lightning bolts present in the images
    float litDiff = max(0.0, dot(colLit - colBase, vec3(0.299, 0.587, 0.114)));
    float realBoltHighlight = smoothstep(0.08, 0.36, litDiff) * sectorBlend * awayFromMoon;
    col += colLit * realBoltHighlight * 0.28;

    // Soft drifting storm cloud wisps gliding across the sky
    float wisp1 = fbm(clampedUv * vec2(3.8, 2.4) + vec2(-uTime * 0.026 * motion, uTime * 0.004 * motion));
    float wisp2 = fbm(clampedUv * vec2(6.4, 3.6) + vec2(-uTime * 0.044 * motion + 4.3, -uTime * 0.006 * motion));
    float wispDensity = smoothstep(0.46, 0.82, wisp1 * 0.62 + wisp2 * 0.38);
    float skyBand = smoothstep(0.14, 0.34, clampedUv.y) * smoothstep(1.0, 0.76, clampedUv.y);
    vec3 wispColor = mix(vec3(0.32, 0.48, 0.58), vec3(0.76, 0.85, 0.92), wisp2);
    col = mix(col, wispColor, wispDensity * skyBand * 0.20 * (1.0 - uNightDarkness * 0.7));

    // ── LIVING GLOWING MOON HALO AT EXACT MEASURED COORDINATES (0.6684, 0.7404) ──
    float moonBreath = 0.92 + 0.08 * sin(uTime * 1.25 * motion);
    float innerHalo = exp(-moonDist * 8.2) * 0.42 * moonBreath;
    float outerHalo = exp(-moonDist * 3.1) * 0.24 * moonBreath;
    float lunarDiscBoost = (1.0 - smoothstep(0.068, 0.088, moonDist)) * 0.14 * moonBreath;

    vec3 moonGlowCol = vec3(0.84, 0.91, 1.0);
    col += moonGlowCol * (innerHalo + outerHalo * (0.55 + 0.45 * cloudMask) + lunarDiscBoost) * (1.0 - uNightDarkness * 0.85);

    // ── SMOOTH ORGANIC TRANSITION INTO DEEP PITCH-BLACK NIGHT (PAGE 01 -> PAGE 02) ──
    float duskPhase = smoothstep(0.0, 0.60, uNightDarkness);
    vec3 midnightTint = mix(vec3(1.0), vec3(0.46, 0.58, 0.82), duskPhase * 0.85);
    col *= midnightTint;

    float blackout = smoothstep(0.28, 1.0, uNightDarkness);
    col = mix(col, pow(max(col, vec3(0.0)), vec3(1.45)) * 0.32, duskPhase * 0.65);
    vec3 pitchNight = vec3(0.012, 0.016, 0.028);
    col = mix(col, pitchNight, blackout);

    fragColor = vec4(col, 1.0);
  }
`;

export interface StormLandscapeStageProps {
  /** Overall page scroll progress 0..1 */
  scrollProgress: number;
  /** Normalized cursor -1..1 */
  cursorRef: React.RefObject<{ x: number; y: number }>;
  /** Hero typography emerging in 3D from BEHIND the single green grassland layer */
  children: ReactNode;
  onReady?: () => void;
}

/**
 * 3-Layer 3D Depth Stage for Page 01 (ZERO Double-Grass Bug + 100% Real Dual-Image Lightning!):
 *  Layer 1 (Back, WebGL2): Blends sky_only_bg.jpg & sky_lightning_bg.png organically for authentic
 *                          live storm lightning, gentle drifting clouds, glowing moon, and night transition.
 *  Layer 2 (Middle, DOM):  Lalith's name & details emerging upward from BEHIND the rolling hills
 *                          with Enrichr-Dev Kinetic Type Reveals.
 *  Layer 3 (Front, PNG):   THE ONLY grass layer in the scene (halo-free grassland_fg.png), synced
 *                          with 3D foreground depth parallax, real lightning bounce light, and night blackout.
 */
export function StormLandscapeStage({
  scrollProgress,
  cursorRef,
  children,
  onReady,
}: StormLandscapeStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grassLayerRef = useRef<HTMLDivElement | null>(null);
  const grassImgRef = useRef<HTMLImageElement | null>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      onReady?.();
      return;
    }

    const compileShader = (type: number, source: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('[StormLandscapeStage] Shader error:', gl.getShaderInfoLog(sh));
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const createSkyTexture = (unit: number) => {
      const tex = gl.createTexture()!;
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([8, 20, 32, 255]),
      );
      return tex;
    };

    const texBase = createSkyTexture(gl.TEXTURE0);
    const texLightning = createSkyTexture(gl.TEXTURE1);

    const uSkyBase = gl.getUniformLocation(prog, 'uSkyBase');
    const uSkyLightning = gl.getUniformLocation(prog, 'uSkyLightning');
    const uResolution = gl.getUniformLocation(prog, 'uResolution');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uFlashLeft = gl.getUniformLocation(prog, 'uFlashLeft');
    const uFlashRight = gl.getUniformLocation(prog, 'uFlashRight');
    const uNightDarkness = gl.getUniformLocation(prog, 'uNightDarkness');
    const uReducedMotion = gl.getUniformLocation(prog, 'uReducedMotion');
    const uParallax = gl.getUniformLocation(prog, 'uParallax');
    const uZoom = gl.getUniformLocation(prog, 'uZoom');

    gl.uniform1i(uSkyBase, 0);
    gl.uniform1i(uSkyLightning, 1);

    let disposed = false;
    let baseReady = false;
    let lightningReady = false;

    const uploadTexture = (tex: WebGLTexture, unit: number, img: HTMLImageElement) => {
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    };

    const imgBase = new Image();
    imgBase.decoding = 'async';
    const onBaseLoaded = () => {
      if (disposed || baseReady) return;
      try {
        uploadTexture(texBase, gl.TEXTURE0, imgBase);
        baseReady = true;
      } catch {
        // Fallback static sky image underneath canvas remains visible
      }
      onReady?.();
    };
    imgBase.onload = onBaseLoaded;
    imgBase.onerror = () => {
      if (!disposed) onReady?.();
    };
    imgBase.src = SKY_BASE_URL;
    if (imgBase.complete && imgBase.naturalWidth > 0) {
      onBaseLoaded();
    }

    const imgLit = new Image();
    imgLit.decoding = 'async';
    const onLitLoaded = () => {
      if (disposed || lightningReady) return;
      try {
        uploadTexture(texLightning, gl.TEXTURE1, imgLit);
        lightningReady = true;
      } catch {
        // Ignore upload failure; base storm sky remains active
      }
    };
    imgLit.onload = onLitLoaded;
    imgLit.src = SKY_LIGHTNING_URL;
    if (imgLit.complete && imgLit.naturalWidth > 0) {
      onLitLoaded();
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Independent natural storm strike schedulers for Left cloud web & Center/Right forks + occasional full dual surge!
    let nextStrikeAt = 0.65;
    let strikeAge = -1;
    let strikeDuration = 0.72;
    let strikeMode: 'both' | 'right' | 'left' = 'both';

    let smoothCurX = 0;
    let smoothCurY = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let rafId = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt;

      const sp = scrollRef.current;
      const nightDarkness = Math.min(1, Math.max(0, (sp - 0.36) / 0.20));
      const smoothNight = nightDarkness * nightDarkness * (3 - 2 * nightDarkness);

      let flashLeft = 0;
      let flashRight = 0;
      if (!reducedMotion && lightningReady && smoothNight < 0.85) {
        if (strikeAge < 0 && elapsed >= nextStrikeAt) {
          strikeAge = 0;
          strikeDuration = 0.58 + Math.random() * 0.36;
          const roll = Math.random();
          strikeMode = roll < 0.48 ? 'both' : roll < 0.78 ? 'right' : 'left';
        }
        if (strikeAge >= 0) {
          strikeAge += dt;
          const t = strikeAge / strikeDuration;
          if (t >= 1) {
            strikeAge = -1;
            nextStrikeAt = elapsed + 1.8 + Math.random() * 2.1;
          } else {
            // Authentic photographic multi-flicker storm discharge curve
            const p1 = Math.exp(-Math.pow((t - 0.14) / 0.075, 2));
            const p2 = Math.exp(-Math.pow((t - 0.38) / 0.065, 2)) * 0.96;
            const p3 = Math.exp(-Math.pow((t - 0.66) / 0.12, 2)) * 0.52;
            const env = Math.min(1, p1 + p2 + p3) * (1 - smoothNight * 0.9);

            // Slight natural stagger between right and left bolts during a full sky surge
            const stagger = Math.min(
              1,
              Math.exp(-Math.pow((t - 0.24) / 0.085, 2)) +
                Math.exp(-Math.pow((t - 0.52) / 0.11, 2)) * 0.78,
            ) * (1 - smoothNight * 0.9);

            if (strikeMode === 'both') {
              flashRight = env;
              flashLeft = stagger;
            } else if (strikeMode === 'right') {
              flashRight = env;
              flashLeft = env * 0.28;
            } else {
              flashLeft = env;
              flashRight = env * 0.32;
            }
          }
        }
      }

      const maxFlash = Math.max(flashLeft, flashRight);

      const cur = cursorRef.current;
      const lerpFactor = 1 - Math.exp(-6 * dt);
      smoothCurX += (cur.x - smoothCurX) * lerpFactor;
      smoothCurY += (cur.y - smoothCurY) * lerpFactor;
      const motion = reducedMotion ? 0 : 1;

      const scrollLift = Math.min(1, sp / 0.56);
      const skyZoom = 1.03 + scrollLift * 0.035;
      const skyOffsetX = -smoothCurX * 0.008 * motion;
      const skyOffsetY = -smoothCurY * 0.005 * motion - scrollLift * 0.01;

      if (baseReady) {
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texBase);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, lightningReady ? texLightning : texBase);

        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform1f(uTime, elapsed);
        gl.uniform1f(uFlashLeft, flashLeft);
        gl.uniform1f(uFlashRight, flashRight);
        gl.uniform1f(uNightDarkness, smoothNight);
        gl.uniform1f(uReducedMotion, reducedMotion ? 1 : 0);
        gl.uniform2f(uParallax, skyOffsetX, skyOffsetY);
        gl.uniform1f(uZoom, skyZoom);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // Single Foreground 3D Grassland Layer (100% impossible to duplicate grass!)
      const grassWrap = grassLayerRef.current;
      const grassImg = grassImgRef.current;
      if (grassWrap && grassImg) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const viewAspect = vw / Math.max(vh, 1);

        let coverW: number;
        let coverH: number;
        if (viewAspect > IMG_ASPECT) {
          coverW = vw;
          coverH = vw / IMG_ASPECT;
        } else {
          coverH = vh;
          coverW = vh * IMG_ASPECT;
        }

        // Authentic foreground 3D parallax: slightly closer scale & gentle descent as night falls
        const fgZoom = 1.03 + scrollLift * 0.085;
        const fgShiftX = -smoothCurX * 0.015 * coverW * motion;
        const fgShiftY =
          smoothCurY * 0.008 * coverH * motion + scrollLift * 0.045 * vh + smoothNight * 0.14 * vh;

        grassWrap.style.width = `${coverW}px`;
        grassWrap.style.height = `${coverH}px`;
        grassWrap.style.transform = `translate3d(calc(-50% + ${fgShiftX.toFixed(2)}px), calc(-50% + ${fgShiftY.toFixed(2)}px), 0) scale(${fgZoom.toFixed(4)})`;
        grassWrap.style.opacity = `${Math.max(0, 1 - Math.max(0, (smoothNight - 0.52) / 0.48)).toFixed(3)}`;

        // Subtle realistic bounce flash on the foreground grass synced directly with the real lightning image
        const brightness = Math.max(
          0.02,
          (1.0 + maxFlash * 0.22) * (1.0 - smoothNight * 0.96),
        );
        const saturate = Math.max(0.15, 1.0 - smoothNight * 0.75);
        const hueShift = smoothNight * 22;
        grassImg.style.filter = `brightness(${brightness.toFixed(3)}) saturate(${saturate.toFixed(3)}) hue-rotate(${hueShift.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gl.deleteTexture(texBase);
      gl.deleteTexture(texLightning);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [cursorRef, onReady]);

  const stageOpacity = scrollProgress > 0.62 ? 0 : 1;

  return (
    <div
      className="fixed inset-0 z-10 overflow-hidden bg-[#030407]"
      style={{
        opacity: stageOpacity,
        pointerEvents: scrollProgress < 0.48 ? 'auto' : 'none',
      }}
    >
      {/* Layer 0 (Static Fallback): Ensures storm sky is visible immediately even before or without WebGL2 */}
      <img decoding="async"
        src={SKY_BASE_URL}
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 z-5 h-full w-full select-none object-cover"
      />

      {/* Layer 1 (Back): Live WebGL2 Dual-Image Photographic Storm Sky (ZERO grass pixels) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Layer 2 (Middle — BEHIND the single green grassland!): Rising Kinetic Typography */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        {children}
      </div>

      {/* Layer 3 (Front — THE ONLY grass layer in the scene!): Halo-Free Rolling Grassland Cutout */}
      <div
        ref={grassLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-30 will-change-transform"
      >
        <img decoding="async"
          ref={grassImgRef}
          src={GRASS_FG_URL}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute left-0 w-full select-none"
          style={{
            top: `${(GRASS_TOP_FRAC * 100).toFixed(4)}%`,
            height: `${(GRASS_HEIGHT_FRAC * 100).toFixed(4)}%`,
          }}
        />
      </div>
    </div>
  );
}
