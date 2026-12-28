import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface IntroSplashProps {
  onFinish: () => void;
}

const LOGO_SRC = '/assets/aistudio/Dr_Saleem_Tabani_Medical_Emblem_6d8848eb.png';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOutQuart = (x: number) => 1 - Math.pow(1 - x, 4);

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(175, 232, 255, 0.88)');
  grad.addColorStop(0.6, 'rgba(78, 184, 255, 0.25)');
  grad.addColorStop(1, 'rgba(78, 184, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [heroScale, setHeroScale] = useState(0.58);
  const [titleVisible, setTitleVisible] = useState(false);
  const [subtitleVisible, setSubtitleVisible] = useState(false);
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
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onFinishRef.current();
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onFinishRef.current();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const computeCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect < 1.0) {
        return Math.max(7.2, 7.2 / Math.max(0.38, aspect));
      }
      return aspect < 1.35 ? 6.6 : 6.2;
    };

    const camera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.1, 60);
    camera.position.set(0, 0, computeCameraZ(width, height));

    const glowSpriteMap = createGlowSpriteTexture();

    // Soft Volumetric 3D Atmospheric Halo & Orbital Rings framing the Centered Logo
    const haloGroup = new THREE.Group();
    scene.add(haloGroup);

    const auraGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const auraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColorInner: { value: new THREE.Color(0x9be7ff) },
        uColorOuter: { value: new THREE.Color(0x2a9df4) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorInner;
        uniform vec3 uColorOuter;
        varying vec2 vUv;
        void main() {
          vec2 d = vUv - vec2(0.5);
          float r = length(d) * 2.0;
          float angle = atan(d.y, d.x);
          float rays = 0.88 + 0.12 * sin(angle * 6.0 + uTime * 1.4);
          float innerGlow = exp(-pow(max(0.0, r - 0.34) * 3.4, 2.0)) * 0.65;
          float outerGlow = smoothstep(0.98, 0.28, r) * 0.36;
          float alpha = clamp((innerGlow + outerGlow) * rays * smoothstep(1.0, 0.48, r), 0.0, 1.0);
          vec3 col = mix(uColorOuter, uColorInner, smoothstep(0.85, 0.25, r));
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    auraMesh.position.z = -0.25;
    haloGroup.add(auraMesh);

    // Subtle 3D Tilted Orbital Ring with Revolving Star Pinpoints around the Clinic Logo
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.z = THREE.MathUtils.degToRad(-16);
    orbitPivot.rotation.x = THREE.MathUtils.degToRad(68);
    haloGroup.add(orbitPivot);

    const orbitRingGeo = new THREE.RingGeometry(1.56, 1.59, 96);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0xa6ebff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitPivot.add(orbitRing);

    // Secondary delicate outer orbital arc
    const outerOrbitGeo = new THREE.RingGeometry(1.74, 1.76, 96);
    const outerOrbitMat = new THREE.MeshBasicMaterial({
      color: 0x6dd5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outerOrbit = new THREE.Mesh(outerOrbitGeo, outerOrbitMat);
    outerOrbit.rotation.y = THREE.MathUtils.degToRad(26);
    orbitPivot.add(outerOrbit);

    // Instanced Glowing Star Nodes orbiting on the rings
    const orbitNodeCount = 10;
    const nodeGeo = new THREE.SphereGeometry(0.028, 10, 10);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      toneMapped: false,
    });
    const orbitNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, orbitNodeCount);
    orbitNodes.frustumCulled = false;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < orbitNodeCount; i++) {
      const ang = (i / orbitNodeCount) * Math.PI * 2;
      const rad = i % 2 === 0 ? 1.575 : 1.75;
      dummy.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0);
      dummy.scale.setScalar(i % 2 === 0 ? 1.0 : 0.72);
      dummy.updateMatrix();
      orbitNodes.setMatrixAt(i, dummy.matrix);
    }
    orbitNodes.instanceMatrix.needsUpdate = true;
    orbitNodes.computeBoundingSphere();
    orbitPivot.add(orbitNodes);

    // Ambient Floating Bokeh / Orbital Dust Field
    const particleCount = 72;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 7.2;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.2 - 0.8;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.095,
      map: glowSpriteMap,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xbfe9ff,
    });
    const particleField = new THREE.Points(particleGeo, particleMat);
    scene.add(particleField);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth || window.innerWidth;
      const h = mountRef.current.clientHeight || window.innerHeight;
      camera.position.z = computeCameraZ(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let titleGate = false;
    let subtitleGate = false;
    let settledZoom = false;
    let startTime: number | null = null;
    const TOTAL_MS = 4200;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      let polls = 0;
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 40) {
          polls += 1;
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (finishedRef.current) return;
      const now = performance.now();
      if (startTime === null) {
        startTime = now;
      }
      const elapsedMs = now - startTime;
      const elapsedSec = elapsedMs / 1000;

      if (elapsedSec > 0.2 && !titleGate) {
        titleGate = true;
        setTitleVisible(true);
      }
      if (elapsedSec > 0.65 && !subtitleGate) {
        subtitleGate = true;
        setSubtitleVisible(true);
      }
      if (elapsedMs >= TOTAL_MS) {
        finishIntro();
        return;
      }

      const zoomProgress = easeOutQuart(clamp01(elapsedSec / 0.85));
      const nextScale = 0.58 + 0.42 * zoomProgress;
      haloGroup.scale.setScalar(nextScale);
      if (!settledZoom) {
        setHeroScale(nextScale);
        if (zoomProgress >= 0.999) {
          settledZoom = true;
        }
      }

      auraMat.uniforms.uTime.value = elapsedSec;
      orbitPivot.rotation.y = elapsedSec * 0.65;
      orbitRing.rotation.z = elapsedSec * 0.22;
      outerOrbit.rotation.z = -elapsedSec * 0.18;

      particleField.rotation.y = elapsedSec * 0.025;
      particleField.position.y = Math.sin(elapsedSec * 0.6) * 0.06;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick();
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      auraGeo.dispose();
      auraMat.dispose();
      orbitRingGeo.dispose();
      orbitRingMat.dispose();
      outerOrbitGeo.dispose();
      outerOrbitMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      glowSpriteMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-[100] overflow-hidden transition-opacity duration-500 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 48%, #2E90EB 0%, #1567BE 44%, #09356D 82%, #051D40 100%)',
      }}
    >
      {/* Top-Left Clinic Brand Header */}
      <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-5 sm:px-9 py-4 sm:py-5">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white p-1 shadow-[0_6px_18px_rgba(3,18,45,0.35)] flex items-center justify-center overflow-hidden">
            <img
              src={LOGO_SRC}
              alt="Dr. Saleem Tabani Clinic"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="leading-tight">
            <p className="text-[13px] sm:text-[14px] font-bold tracking-[0.14em] uppercase text-white">
              TabaniCare
            </p>
            <p className="text-[10.5px] sm:text-[11px] font-medium text-[#CBE4FF]/85 tracking-wide">
              Dr. Saleem Tabani
            </p>
          </div>
        </div>
      </header>

      {/* 3D WebGL Floating Particles, Soft Atmospheric Aura & Orbital Rings */}
      <div ref={mountRef} className="absolute inset-0 z-10 pointer-events-none" />

      {/* Centered Logo Medallion inside W [Logo] RLD Composition */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-3 select-none">
        <div
          data-intro-title="true"
          className={`w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 md:gap-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            titleVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          {/* Left Letter "W" right-aligned beside centered clinic logo */}
          <div className="flex justify-end">
            <div className="relative inline-flex flex-col items-start">
              <span className="absolute -top-4 sm:-top-6 left-0.5 text-[9px] sm:text-[13px] font-semibold tracking-[0.2em] sm:tracking-[0.26em] uppercase text-[#DCEEFF]/95 whitespace-nowrap">
                Trusted Care
              </span>
              <span
                aria-hidden="true"
                className="text-[clamp(2.9rem,11.5vw,10.5rem)] leading-[0.84] font-black text-white/95 uppercase drop-shadow-[0_14px_45px_rgba(4,24,62,0.35)]"
              >
                W
              </span>
            </div>
          </div>

          {/* Dead-Center Circular Clinic Logo Medallion */}
          <div
            className="relative flex items-center justify-center shrink-0"
            style={{
              transform: `scale(${heroScale})`,
              transition: 'transform 120ms ease-out',
            }}
          >
            <span
              aria-hidden="true"
              className="absolute -inset-3 sm:-inset-5 rounded-full bg-gradient-to-tr from-[#5CC9FF]/45 via-[#D9F4FF]/35 to-[#2D9CFF]/45 blur-md"
            />
            <div className="relative w-32 h-32 sm:w-52 sm:h-52 md:w-64 md:h-64 lg:w-72 lg:h-72 rounded-full bg-white p-3.5 sm:p-5 md:p-6 shadow-[0_0_65px_rgba(128,216,255,0.68),0_22px_50px_rgba(3,20,54,0.55)] ring-4 ring-[#8CE0FF]/75 flex items-center justify-center overflow-hidden">
              <img
                src={LOGO_SRC}
                alt="Dr. Saleem Tabani Medical Emblem"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 intro-logo-sheen"
              />
            </div>
          </div>

          {/* Right Letters "RLD" left-aligned beside centered clinic logo */}
          <div className="flex justify-start">
            <span
              aria-hidden="true"
              className="text-[clamp(2.9rem,11.5vw,10.5rem)] leading-[0.84] font-black tracking-[0.04em] sm:tracking-[0.06em] text-white/95 uppercase drop-shadow-[0_14px_45px_rgba(4,24,62,0.35)]"
            >
              RLD
            </span>
          </div>
        </div>
        <h1 className="sr-only">Trusted Care World — Dr. Saleem Tabani</h1>
      </div>

      {/* Bottom Clinic Sub-Caption */}
      <div
        className={`pointer-events-none absolute bottom-16 sm:bottom-12 left-0 right-0 z-30 flex flex-col items-center text-center px-6 transition-all duration-700 ease-out ${
          subtitleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        <p className="text-[12px] sm:text-[13.5px] font-semibold tracking-[0.22em] uppercase text-[#DCEEFF]/95">
          Dr. Saleem Tabani · General Physician
        </p>
        <p className="text-[11.5px] sm:text-[12.5px] text-[#B8DBFF]/80 mt-1">
          Accessible, Compassionate Healthcare for Every Home
        </p>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-5 right-5 sm:bottom-6 sm:right-6 z-30 px-4 py-2 rounded-full bg-[#07264D]/80 hover:bg-[#0B3568] border border-white/25 text-[12.5px] font-semibold text-white transition-colors cursor-pointer"
      >
        Skip Intro
      </button>
    </div>
  );
}
