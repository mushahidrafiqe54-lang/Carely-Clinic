import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createEarthTextures, latLonToVector3 } from '../utils/earthTextures';

interface IntroSplashProps {
  onFinish: () => void;
}

const LOGO_SRC = '/assets/aistudio/Dr_Saleem_Tabani_Medical_Emblem_6d8848eb.png';

interface CareNode {
  name: string;
  lat: number;
  lon: number;
  phase: number;
  scale: number;
}

const GLOBAL_CARE_NODES: CareNode[] = [
  { name: 'Karachi', lat: 24.86, lon: 67.0, phase: 0.0, scale: 1.35 },
  { name: 'Dubai', lat: 25.2, lon: 55.27, phase: 0.9, scale: 1.15 },
  { name: 'Riyadh', lat: 24.71, lon: 46.68, phase: 1.7, scale: 1.1 },
  { name: 'Cairo', lat: 30.04, lon: 31.24, phase: 2.3, scale: 1.15 },
  { name: 'Istanbul', lat: 41.01, lon: 28.98, phase: 3.1, scale: 1.05 },
  { name: 'London', lat: 51.51, lon: -0.13, phase: 3.8, scale: 1.15 },
  { name: 'Lagos', lat: 6.52, lon: 3.38, phase: 4.5, scale: 1.0 },
  { name: 'Nairobi', lat: -1.29, lon: 36.82, phase: 5.1, scale: 1.1 },
  { name: 'Johannesburg', lat: -26.2, lon: 28.04, phase: 1.3, scale: 1.05 },
  { name: 'New Delhi', lat: 28.61, lon: 77.21, phase: 2.6, scale: 1.1 },
  { name: 'New York', lat: 40.71, lon: -74.01, phase: 4.0, scale: 1.15 },
  { name: 'Tokyo', lat: 35.68, lon: 139.65, phase: 5.6, scale: 1.1 },
];

const _dummy = new THREE.Object3D();
const _nodePos = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _normalDir = new THREE.Vector3();

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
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

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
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

    // Responsive framing so the 3D Earth sits cleanly over the "O" leaving W and RLD clear
    const computeCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect < 1.0) {
        return Math.max(7.6, 7.6 / Math.max(0.38, aspect));
      }
      return aspect < 1.35 ? 7.0 : 6.6;
    };

    const camera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.1, 60);
    const baseCamZ = { value: computeCameraZ(width, height) };
    camera.position.set(0, 0.04, baseCamZ.value);

    // Mandatory studio environment lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // 3-point warm/cool lighting rig for crisp sunlit ocean glint + rim separation
    const hemiLight = new THREE.HemisphereLight(0x9ed8ff, 0x0c2e59, 0.85);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight(0xfff8ea, 2.35);
    sunKey.position.set(3.8, 2.4, 4.2);
    scene.add(sunKey);

    const rimLight = new THREE.DirectionalLight(0x52c8ff, 1.35);
    rimLight.position.set(-4.5, 1.5, -2.8);
    scene.add(rimLight);

    // Procedural high-detail world textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createEarthTextures(maxAniso, isSoftwareGl);

    // Earth composite group (tilted slightly on axial Z just like a natural globe)
    const earthTilt = new THREE.Group();
    earthTilt.rotation.z = THREE.MathUtils.degToRad(14);
    earthTilt.rotation.x = THREE.MathUtils.degToRad(11);
    scene.add(earthTilt);

    const earthSpinGroup = new THREE.Group();
    // Start facing Africa / Europe / Middle East / Pakistan cleanly like the reference animation
    const START_ROT_Y = -0.6 * Math.PI;
    earthSpinGroup.rotation.y = START_ROT_Y;
    earthTilt.add(earthSpinGroup);

    // Part 1: Planetary Surface Sphere
    const surfaceGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 56 : 72, isSoftwareGl ? 42 : 54);
    const surfaceMat = new THREE.MeshStandardMaterial({
      map: textures.albedoMap,
      roughnessMap: textures.roughnessMap,
      bumpMap: textures.bumpMap,
      bumpScale: 0.022,
      roughness: 0.9,
      metalness: 0.04,
      envMapIntensity: 0.75,
    });
    const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
    earthSpinGroup.add(surfaceMesh);

    // Part 2: Drifting Cloud Shell Sphere
    const cloudGeo = new THREE.SphereGeometry(1.018, isSoftwareGl ? 48 : 64, isSoftwareGl ? 36 : 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: textures.cloudMap,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0.0,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthSpinGroup.add(cloudMesh);

    // Part 3: Front Limb Fresnel Atmosphere Scatter
    const innerAtmoGeo = new THREE.SphereGeometry(1.008, 56, 42);
    const innerAtmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0x5cc9ff) },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - max(0.0, dot(V, vNormalView)), 3.2);
          gl_FragColor = vec4(uColor, fresnel * 0.72);
        }
      `,
    });
    const innerAtmoMesh = new THREE.Mesh(innerAtmoGeo, innerAtmoMat);
    earthTilt.add(innerAtmoMesh);

    // Part 4: Soft Outer Atmospheric Corona Glow Halo (dissolves smoothly to zero well inside boundary)
    const outerAtmoGeo = new THREE.SphereGeometry(1.26, 56, 42);
    const outerAtmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uGlowColor: { value: new THREE.Color(0x9be5ff) },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uGlowColor;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 V = normalize(vViewPos);
          float limb = clamp(-dot(vNormalView, V), 0.0, 1.0);
          float radialFade = smoothstep(0.08, 0.72, limb);
          float glow = pow(radialFade, 2.8) * 0.42;
          gl_FragColor = vec4(uGlowColor * glow, glow);
        }
      `,
    });
    const outerAtmoMesh = new THREE.Mesh(outerAtmoGeo, outerAtmoMat);
    earthTilt.add(outerAtmoMesh);

    // Part 5 & 6: Instanced Delicate Glowing Care Network Pinpoints on Continent Coordinates
    const pinCount = GLOBAL_CARE_NODES.length;
    const pinCoreGeo = new THREE.SphereGeometry(0.011, 10, 10);
    const pinCoreMat = new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      toneMapped: false,
    });
    const pinCoreMesh = new THREE.InstancedMesh(pinCoreGeo, pinCoreMat, pinCount);
    pinCoreMesh.frustumCulled = false;

    const pinHaloGeo = new THREE.RingGeometry(0.014, 0.022, 20);
    pinHaloGeo.rotateX(-Math.PI / 2);
    const pinHaloMat = new THREE.MeshBasicMaterial({
      color: 0x8aeaff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pinHaloMesh = new THREE.InstancedMesh(pinHaloGeo, pinHaloMat, pinCount);
    pinHaloMesh.frustumCulled = false;

    GLOBAL_CARE_NODES.forEach((node, idx) => {
      latLonToVector3(node.lat, node.lon, 1.007, _nodePos);
      _dummy.position.copy(_nodePos);
      _dummy.scale.setScalar(node.scale);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      pinCoreMesh.setMatrixAt(idx, _dummy.matrix);

      latLonToVector3(node.lat, node.lon, 1.012, _nodePos);
      _normalDir.copy(_nodePos).normalize();
      _dummy.position.copy(_nodePos);
      _dummy.quaternion.setFromUnitVectors(_upVec, _normalDir);
      _dummy.scale.setScalar(node.scale);
      _dummy.updateMatrix();
      pinHaloMesh.setMatrixAt(idx, _dummy.matrix);
    });
    pinCoreMesh.instanceMatrix.needsUpdate = true;
    pinHaloMesh.instanceMatrix.needsUpdate = true;
    pinCoreMesh.computeBoundingSphere();
    pinHaloMesh.computeBoundingSphere();
    earthSpinGroup.add(pinCoreMesh);
    earthSpinGroup.add(pinHaloMesh);

    // Ambient Floating Bokeh / Orbital Dust Field
    const particleCount = 72;
    const pPositions = new Float32Array(particleCount * 3);
    const pSeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 6.5;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.2 - 0.8;
      pSeeds[i] = Math.random() * Math.PI * 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.085,
      map: textures.glowSpriteMap,
      transparent: true,
      opacity: 0.55,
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
      baseCamZ.value = computeCameraZ(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let titleGate = false;
    let subtitleGate = false;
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

      // Stagger UI typography reveal behind & beneath the globe
      if (elapsedSec > 0.25 && !titleGate) {
        titleGate = true;
        setTitleVisible(true);
      }
      if (elapsedSec > 0.72 && !subtitleGate) {
        subtitleGate = true;
        setSubtitleVisible(true);
      }
      if (elapsedMs >= TOTAL_MS) {
        finishIntro();
        return;
      }

      // Smooth zoom-in reveal of the 3D Earth globe (0.0s -> 0.85s) matching the video entrance
      const zoomProgress = easeOutQuart(clamp01(elapsedSec / 0.85));
      const settleBreath = 1 + Math.sin(elapsedSec * 1.4) * 0.008;
      const globeScale = (0.58 + 0.42 * zoomProgress) * settleBreath;
      earthTilt.scale.setScalar(globeScale);

      // Gentle camera dolly forward during entrance
      const dollyProgress = easeOutCubic(clamp01(elapsedSec / 0.95));
      camera.position.z = baseCamZ.value + (1 - dollyProgress) * 0.55;

      // Natural West-to-East Earth rotation + faster cloud atmospheric drift
      earthSpinGroup.rotation.y = START_ROT_Y + elapsedSec * 0.25;
      cloudMesh.rotation.y = elapsedSec * 0.075;

      // Subtle floating drift on ambient particles
      particleField.rotation.y = elapsedSec * 0.025;
      particleField.position.y = Math.sin(elapsedSec * 0.6) * 0.06;

      // Animate beacon ring pulses on continent pins
      for (let i = 0; i < pinCount; i++) {
        const node = GLOBAL_CARE_NODES[i];
        const ringWave = 0.72 + 0.62 * (0.5 + 0.5 * Math.sin(elapsedSec * 3.4 + node.phase));
        latLonToVector3(node.lat, node.lon, 1.012, _nodePos);
        _normalDir.copy(_nodePos).normalize();
        _dummy.position.copy(_nodePos);
        _dummy.quaternion.setFromUnitVectors(_upVec, _normalDir);
        _dummy.scale.setScalar(node.scale * ringWave);
        _dummy.updateMatrix();
        pinHaloMesh.setMatrixAt(i, _dummy.matrix);
      }
      pinHaloMesh.instanceMatrix.needsUpdate = true;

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
      surfaceGeo.dispose();
      surfaceMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      innerAtmoGeo.dispose();
      innerAtmoMat.dispose();
      outerAtmoGeo.dispose();
      outerAtmoMat.dispose();
      pinCoreGeo.dispose();
      pinCoreMat.dispose();
      pinHaloGeo.dispose();
      pinHaloMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      textures.dispose();
      envTarget.dispose();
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
      {/* Top-Left Clinic Brand Header (matches clean reference header silhouette) */}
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

      {/* Layer Behind Globe: Giant Display Typography with "O" Centered Behind 3D Earth */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-3 select-none">
        <div
          data-intro-title="true"
          className={`flex flex-col items-center translate-x-[7.5%] sm:translate-x-[9.5%] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            titleVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-95'
          }`}
        >
          <span className="self-start ml-0.5 sm:ml-2 -mb-0.5 sm:-mb-2.5 text-[9.5px] sm:text-[13.5px] font-semibold tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#DCEEFF]/95">
            Trusted Care
          </span>
          <h1
            aria-label="Trusted Care World — Dr. Saleem Tabani"
            className="text-[clamp(3.6rem,15.5vw,13rem)] leading-[0.88] font-black tracking-[0.14em] sm:tracking-[0.17em] text-white/95 uppercase drop-shadow-[0_14px_45px_rgba(4,24,62,0.35)]"
          >
            WORLD
          </h1>
        </div>
      </div>

      {/* Interactive-Free 3D WebGL Earth Mount (z-20 sits in front of the "O" in WORLD) */}
      <div ref={mountRef} className="absolute inset-0 z-20 pointer-events-none" />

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

      {/* Skip Intro Button (solid translucent fill without backdrop-filter over WebGL) */}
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
