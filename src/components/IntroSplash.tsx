import { useEffect, useRef, useState } from 'react';

interface IntroSplashProps {
  onFinish: () => void;
}

const LOGO_SRC = '/assets/aistudio/Dr_Saleem_Tabani_Medical_Emblem_6d8848eb.png';

interface Particle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
  drift: number;
}

interface CircuitSegment {
  face: 0 | 1 | 2;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  delay: number;
  dur: number;
}

// Smooth easing helpers
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'rays' | 'cube' | 'logo' | 'exit'>('rays');
  const [logoVisible, setLogoVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onFinishRef.current();
    }, 520);
  };

  useEffect(() => {
    // Respect reduced motion preferences
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onFinishRef.current();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2));
    let height = (canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2));
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.width = window.innerWidth * dpr;
      height = canvas.height = window.innerHeight * dpr;
    };
    window.addEventListener('resize', handleResize);

    // Pre-generate luminous floating particles
    const particles: Particle[] = Array.from({ length: 64 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.08 + Math.random() * 0.52,
      speed: 0.015 + Math.random() * 0.04,
      size: 1.1 + Math.random() * 2.4,
      alpha: 0.25 + Math.random() * 0.65,
      drift: (Math.random() - 0.5) * 0.14,
    }));

    // Pre-generate glowing isometric circuit/cube wireframe traces across 3 faces
    const segments: CircuitSegment[] = [];
    for (let f = 0; f < 3; f++) {
      const face = f as 0 | 1 | 2;
      for (let i = 0; i < 24; i++) {
        const horiz = i % 2 === 0;
        const u0 = Math.random() * 0.92;
        const v0 = Math.random() * 0.92;
        const len = 0.1 + Math.random() * 0.32;
        segments.push({
          face,
          u0,
          v0,
          u1: horiz ? Math.min(1, u0 + len) : u0,
          v1: horiz ? v0 : Math.min(1, v0 + len),
          delay: 0.68 + Math.random() * 0.72,
          dur: 0.38 + Math.random() * 0.32,
        });
      }
      // Subtle grid outer frame edges
      segments.push(
        { face, u0: 0, v0: 0, u1: 1, v1: 0, delay: 0.72 + f * 0.06, dur: 0.5 },
        { face, u0: 0, v0: 0, u1: 0, v1: 1, delay: 0.72 + f * 0.06, dur: 0.5 },
        { face, u0: 1, v0: 0, u1: 1, v1: 1, delay: 1.05 + f * 0.06, dur: 0.48 },
        { face, u0: 0, v0: 1, u1: 1, v1: 1, delay: 1.05 + f * 0.06, dur: 0.48 }
      );
    }

    const startTime = performance.now();
    const TOTAL_MS = 3550;

    // 3D Isometric Cube Face Basis Vectors (matching the 3-ray vertex in the video)
    const projectVertex = (
      x: number,
      y: number,
      z: number,
      rotY: number,
      rotX: number,
      scale: number,
      cx: number,
      cy: number
    ) => {
      // Rotate Y
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      // Mild perspective
      const persp = 4.6 / (4.6 - z2 * 0.9);
      return {
        x: cx + x1 * scale * persp,
        y: cy + y2 * scale * persp,
      };
    };

    const drawFacePoint = (
      face: 0 | 1 | 2,
      u: number,
      v: number,
      rotY: number,
      rotX: number,
      scale: number,
      cx: number,
      cy: number
    ) => {
      // Center cube around (0,0,0) with side 1.0 spanning [-0.5, 0.5]
      const a = u - 0.5;
      const b = v - 0.5;
      if (face === 0) return projectVertex(a, b, 0.5, rotY, rotX, scale, cx, cy);
      if (face === 1) return projectVertex(0.5, b, 0.5 - u, rotY, rotX, scale, cx, cy);
      return projectVertex(a, 0.5, 0.5 - v, rotY, rotX, scale, cx, cy);
    };

    let stageShown = 0;

    const render = (now: number) => {
      if (finishedRef.current) return;
      const elapsedSec = (now - startTime) / 1000;
      const cx = width / 2;
      const cy = height / 2;
      const minDim = Math.min(width, height);

      // Update React UI phase gates sparingly
      if (elapsedSec > 0.7 && stageShown < 1) {
        stageShown = 1;
        setPhase('cube');
      }
      if (elapsedSec > 1.85 && stageShown < 2) {
        stageShown = 2;
        setPhase('logo');
        setLogoVisible(true);
      }
      if (elapsedSec > 3.15 && stageShown < 3) {
        stageShown = 3;
        setPhase('exit');
        finishIntro();
        return;
      }

      // Rich obsidian-emerald atmospheric backdrop
      ctx.clearRect(0, 0, width, height);
      const bgGrad = ctx.createRadialGradient(cx, cy, minDim * 0.02, cx, cy, minDim * 0.82);
      bgGrad.addColorStop(0, '#1C3F2C');
      bgGrad.addColorStop(0.38, '#0D2116');
      bgGrad.addColorStop(1, '#050C08');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Phase 1: 3 Luminous Volumetric Beams meeting at the center (0.0s – 1.7s)
      const rayGrow = easeOutCubic(clamp01(elapsedSec / 0.65));
      const rayFadeOut = 1 - easeInOutCubic(clamp01((elapsedSec - 1.55) / 0.85));
      const rayAlpha = rayGrow * rayFadeOut;

      if (rayAlpha > 0.01) {
        const beamLen = minDim * 0.44 * rayGrow;
        const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Center bright starburst core
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * 0.24 * rayGrow);
        coreGrad.addColorStop(0, `rgba(255, 255, 245, ${0.95 * rayAlpha})`);
        coreGrad.addColorStop(0.18, `rgba(182, 224, 194, ${0.55 * rayAlpha})`);
        coreGrad.addColorStop(0.5, `rgba(74, 134, 96, ${0.22 * rayAlpha})`);
        coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, minDim * 0.24 * rayGrow, 0, Math.PI * 2);
        ctx.fill();

        // 3 symmetric luminous rays + soft flare cones
        angles.forEach((ang) => {
          const ex = cx + Math.cos(ang) * beamLen;
          const ey = cy + Math.sin(ang) * beamLen;

          // Wide soft volumetric beam
          const wideGrad = ctx.createLinearGradient(cx, cy, ex, ey);
          wideGrad.addColorStop(0, `rgba(244, 252, 246, ${0.62 * rayAlpha})`);
          wideGrad.addColorStop(0.35, `rgba(143, 196, 158, ${0.34 * rayAlpha})`);
          wideGrad.addColorStop(1, 'rgba(143, 196, 158, 0)');
          ctx.strokeStyle = wideGrad;
          ctx.lineWidth = minDim * 0.028;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // Sharp white-gold luminous core line
          const sharpGrad = ctx.createLinearGradient(cx, cy, ex, ey);
          sharpGrad.addColorStop(0, `rgba(255, 255, 255, ${0.98 * rayAlpha})`);
          sharpGrad.addColorStop(0.55, `rgba(218, 242, 224, ${0.72 * rayAlpha})`);
          sharpGrad.addColorStop(1, 'rgba(218, 242, 224, 0)');
          ctx.strokeStyle = sharpGrad;
          ctx.lineWidth = Math.max(2, 3.2 * dpr);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        });

        ctx.restore();
      }

      // Phase 2: Rotating 3D Glowing Circuit Wireframe Cube (0.68s – 2.55s)
      const cubeAlpha =
        clamp01((elapsedSec - 0.65) / 0.25) *
        (1 - easeInOutCubic(clamp01((elapsedSec - 1.95) / 0.6)));

      if (cubeAlpha > 0.01) {
        const cubeExpand = 0.86 + easeOutCubic(clamp01((elapsedSec - 1.8) / 0.75)) * 0.52;
        const rotY = -0.68 + easeInOutCubic(clamp01((elapsedSec - 0.65) / 1.8)) * 0.72;
        const rotX = 0.42 - easeInOutCubic(clamp01((elapsedSec - 0.65) / 1.8)) * 0.14;
        const scale = minDim * 0.34 * cubeExpand;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';

        segments.forEach((seg) => {
          const p = easeOutCubic(clamp01((elapsedSec - seg.delay) / seg.dur));
          if (p <= 0.005) return;

          const curU = seg.u0 + (seg.u1 - seg.u0) * p;
          const curV = seg.v0 + (seg.v1 - seg.v0) * p;

          const a = drawFacePoint(seg.face, seg.u0, seg.v0, rotY, rotX, scale, cx, cy);
          const b = drawFacePoint(seg.face, curU, curV, rotY, rotX, scale, cx, cy);

          // Soft emerald glow stroke
          ctx.strokeStyle = `rgba(143, 200, 160, ${0.42 * cubeAlpha})`;
          ctx.lineWidth = Math.max(2, 4.2 * dpr);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Sharp crisp inner luminous line
          ctx.strokeStyle = `rgba(245, 255, 248, ${0.88 * cubeAlpha})`;
          ctx.lineWidth = Math.max(1, 1.5 * dpr);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Tiny spark dot at leading tip while drawing
          if (p < 0.98) {
            ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * cubeAlpha})`;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 2.2 * dpr, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        ctx.restore();
      }

      // Phase 3: Radiant Logo Back-RaysBurst (1.75s – end)
      const burstP = easeOutCubic(clamp01((elapsedSec - 1.75) / 0.85));
      if (burstP > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const haloR = minDim * (0.28 + burstP * 0.24);
        const halo = ctx.createRadialGradient(cx, cy, minDim * 0.04, cx, cy, haloR);
        halo.addColorStop(0, `rgba(255, 255, 250, ${0.48 * burstP})`);
        halo.addColorStop(0.4, `rgba(143, 198, 159, ${0.26 * burstP})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle rotating god-rays behind emblem
        const rayCount = 12;
        for (let i = 0; i < rayCount; i++) {
          const ang = (i / rayCount) * Math.PI * 2 + elapsedSec * 0.14;
          const len = minDim * (0.34 + (i % 2) * 0.14) * burstP;
          const rx = cx + Math.cos(ang) * len;
          const ry = cy + Math.sin(ang) * len;
          const rg = ctx.createLinearGradient(cx, cy, rx, ry);
          rg.addColorStop(0, `rgba(225, 245, 232, ${0.18 * burstP})`);
          rg.addColorStop(1, 'rgba(225, 245, 232, 0)');
          ctx.strokeStyle = rg;
          ctx.lineWidth = minDim * 0.04;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(rx, ry);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating Ambient Luminous Particles across entire animation
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach((pt) => {
        const curDist = pt.dist + elapsedSec * pt.speed;
        const curAng = pt.angle + elapsedSec * pt.drift;
        const px = cx + Math.cos(curAng) * minDim * curDist;
        const py = cy + Math.sin(curAng) * minDim * curDist;
        const twinkle = 0.55 + 0.45 * Math.sin(elapsedSec * 5 + pt.angle * 7);
        const fade = clamp01(elapsedSec / 0.35);
        ctx.fillStyle = `rgba(224, 246, 230, ${pt.alpha * twinkle * fade * 0.85})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.size * dpr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      if (now - startTime < TOTAL_MS) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050C08] transition-opacity duration-500 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 60fps Volumetric Light-Rays + 3D Circuit Cube Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Revealed Clinic Logo Centerpiece */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center px-6 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          logoVisible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-75 translate-y-3 pointer-events-none'
        }`}
      >
        <div className="relative flex items-center justify-center mb-5">
          {/* Glowing Outer Corona Ring */}
          <span
            aria-hidden="true"
            className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#8FA897]/35 via-white/30 to-[#2D5940]/35 blur-md splash-ring-pulse"
          />
          {/* Crisp White Circular Emblem Frame */}
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white p-3 shadow-[0_0_65px_rgba(195,232,206,0.52),0_22px_50px_rgba(0,0,0,0.5)] flex items-center justify-center overflow-hidden ring-2 ring-[#CFE4D5]/80">
            <img
              src={LOGO_SRC}
              alt="Dr. Saleem Tabani Medical Emblem"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
            {/* Diagonal Light Sheen Sweep */}
            {phase === 'logo' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 intro-logo-sheen"
              />
            )}
          </div>
        </div>

        <h1 className="text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold tracking-[-0.025em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.55)]">
          Dr. Saleem Tabani
        </h1>
        <p className="text-[12px] sm:text-[13px] font-semibold tracking-[0.26em] uppercase text-[#C7DFCE] mt-1.5">
          General Physician · Your Health, Our Priority
        </p>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-6 right-6 z-20 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[12.5px] font-medium text-white/85 hover:text-white backdrop-blur-sm transition-colors cursor-pointer"
      >
        Skip Intro
      </button>
    </div>
  );
}
