import * as THREE from 'three';

type LonLat = [number, number];

// Accurate recognizable continent & major island coastlines in [longitude, latitude]
const LANDMASS_POLYGONS: LonLat[][] = [
  // North & Central America
  [
    [-168, 65], [-161, 70], [-140, 70], [-125, 71], [-110, 73], [-95, 74],
    [-82, 70], [-78, 63], [-64, 60], [-55, 52], [-60, 46], [-67, 45],
    [-70, 42], [-75, 39], [-76, 35], [-81, 31], [-80, 25], [-82, 27],
    [-84, 30], [-90, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 21],
    [-88, 16], [-83, 14], [-83, 10], [-78, 8], [-80, 8], [-85, 11],
    [-92, 15], [-98, 16], [-105, 20], [-110, 24], [-114, 31], [-117, 32],
    [-122, 37], [-124, 42], [-124, 48], [-130, 54], [-137, 58], [-148, 60],
    [-156, 57], [-162, 55], [-166, 60],
  ],
  // Greenland
  [
    [-52, 60], [-43, 60], [-32, 68], [-20, 73], [-18, 79], [-30, 83],
    [-50, 82], [-68, 77], [-56, 72], [-53, 66],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-63, 10], [-53, 5], [-49, 1], [-35, -6],
    [-38, -13], [-41, -22], [-48, -26], [-53, -33], [-58, -38], [-65, -42],
    [-67, -50], [-68, -55], [-74, -53], [-75, -46], [-72, -36], [-71, -26],
    [-70, -18], [-77, -12], [-81, -5], [-79, 2],
  ],
  // Africa
  [
    [-17, 15], [-16, 21], [-12, 28], [-6, 36], [3, 37], [10, 37],
    [12, 33], [20, 32], [25, 31], [32, 31], [34, 27], [38, 20],
    [43, 12], [51, 12], [49, 4], [41, -2], [40, -10], [35, -18],
    [35, -24], [28, -33], [18, -35], [15, -27], [12, -16], [12, -6],
    [9, 4], [3, 6], [-8, 4], [-14, 9],
  ],
  // Madagascar
  [
    [49, -12], [50, -16], [47, -25], [44, -25], [44, -18], [47, -14],
  ],
  // Europe + Eurasia (Western Europe -> Scandinavia -> Siberia -> East Asia -> Southeast Asia -> India -> Arabia -> Levant)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
    [8, 57], [12, 56], [10, 59], [5, 61], [12, 66], [20, 70],
    [30, 71], [42, 67], [55, 68], [68, 71], [85, 73], [104, 77],
    [125, 73], [145, 71], [168, 69], [178, 66], [170, 61], [160, 55],
    [144, 54], [139, 47], [132, 43], [128, 36], [125, 39], [121, 39],
    [122, 32], [118, 24], [109, 20], [108, 12], [104, 8], [100, 13],
    [104, 2], [101, 4], [97, 16], [92, 22], [87, 21], [80, 13],
    [77, 8], [73, 18], [68, 23], [62, 25], [56, 26], [52, 24],
    [59, 22], [55, 16], [44, 13], [39, 20], [35, 29], [36, 36],
    [27, 36], [26, 40], [23, 38], [20, 39], [16, 41], [12, 44],
    [9, 44], [4, 43], [-1, 38], [-5, 36],
  ],
  // Great Britain & Ireland
  [
    [-6, 50], [-5, 55], [-6, 58], [-2, 58], [1, 53], [1, 51],
  ],
  [
    [-10, 52], [-10, 55], [-6, 55], [-6, 52],
  ],
  // Japan
  [
    [130, 32], [136, 34], [140, 36], [141, 41], [145, 44], [140, 42],
    [136, 37], [131, 34],
  ],
  // Indonesia / Borneo / Sumatra / Java / New Guinea
  [
    [95, 5], [105, -2], [104, -6], [96, 1],
  ],
  [
    [106, -6], [114, -8], [114, -7], [106, -6],
  ],
  [
    [109, 2], [117, 5], [118, -3], [111, -3],
  ],
  [
    [131, -2], [141, -3], [148, -9], [141, -8], [135, -5],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [137, -15], [142, -11],
    [146, -18], [153, -26], [151, -34], [147, -38], [139, -36], [133, -32],
    [124, -34], [115, -34], [114, -28],
  ],
  // New Zealand
  [
    [172, -35], [178, -38], [174, -42], [167, -46], [168, -44], [174, -39],
  ],
  // Antarctica rim
  [
    [-180, -72], [-140, -74], [-90, -73], [-60, -64], [-40, -75],
    [0, -70], [45, -68], [90, -67], [140, -67], [172, -72],
    [180, -73], [180, -90], [-180, -90],
  ],
];

// Deterministic hash + value noise for organic coastlines, biomes & clouds
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const n00 = hash2(xi, yi);
  const n10 = hash2(xi + 1, yi);
  const n01 = hash2(xi, yi + 1);
  const n11 = hash2(xi + 1, yi + 1);
  return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v;
}

function fbm(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function traceLandmasses(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  for (const poly of LANDMASS_POLYGONS) {
    for (let i = 0; i < poly.length; i++) {
      const [lon, lat] = poly[i];
      const px = ((lon + 180) / 360) * w;
      const py = ((90 - lat) / 180) * h;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
}

export interface EarthTextureBundle {
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  glowSpriteMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createEarthTextures(maxAnisotropy: number, isLowPower = false): EarthTextureBundle {
  const width = isLowPower ? 768 : 1024;
  const height = isLowPower ? 384 : 512;

  // 1. Landmask offscreen canvas
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const mctx = maskCanvas.getContext('2d')!;
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, width, height);
  mctx.fillStyle = '#ffffff';
  mctx.strokeStyle = '#ffffff';
  mctx.lineJoin = 'round';
  mctx.lineWidth = Math.max(2, width / 420);
  traceLandmasses(mctx, width, height);
  mctx.fill();
  mctx.stroke();

  // Coastal shelf distance blur mask for shallow turquoise reefs
  const shelfCanvas = document.createElement('canvas');
  shelfCanvas.width = width;
  shelfCanvas.height = height;
  const sctx = shelfCanvas.getContext('2d')!;
  sctx.filter = `blur(${Math.max(4, Math.round(width / 120))}px)`;
  sctx.drawImage(maskCanvas, 0, 0);
  sctx.filter = 'none';

  const maskData = mctx.getImageData(0, 0, width, height).data;
  const shelfData = sctx.getImageData(0, 0, width, height).data;

  // 2. Albedo, Roughness, and Bump canvases
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const actx = albedoCanvas.getContext('2d')!;
  const albedoImg = actx.createImageData(width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext('2d')!;
  const roughImg = rctx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d')!;
  const bumpImg = bctx.createImageData(width, height);

  const aBuf = albedoImg.data;
  const rBuf = roughImg.data;
  const bBuf = bumpImg.data;

  for (let y = 0; y < height; y++) {
    const lat = 90 - (y / height) * 180;
    const absLat = Math.abs(lat);
    const vNorm = y / height;

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const uNorm = x / width;
      const lon = uNorm * 360 - 180;

      // Wrap-safe noise coordinate around cylinder edges
      const angle = uNorm * Math.PI * 2;
      const nx = Math.cos(angle) * 2.8 + 4.0;
      const nz = Math.sin(angle) * 2.8 + 4.0;
      const ny = vNorm * 5.6;
      const detail = fbm(nx + ny * 0.35, nz + ny * 0.85, 4);
      const fine = fbm(nx * 2.4 + 11.3, nz * 2.4 + ny * 1.9, 3);

      const landBase = maskData[idx] / 255;
      const shelfGlow = shelfData[idx] / 255;

      // Organic coastline edge perturbation so continents aren't overly geometric
      const coastlineNoise = (detail - 0.5) * 0.42;
      const isLand = landBase > 0.5 && shelfGlow + coastlineNoise > 0.46;

      if (isLand || absLat > 78) {
        // Biomes: Polar ice -> Smooth Desert belt -> Rainforest/Temperate -> Highlands
        const desertBelt = Math.exp(-Math.pow((absLat - 23) / 11, 2));
        const saharaLon = Math.exp(-Math.pow((lon - 20) / 28, 2));
        const saharaLat = Math.exp(-Math.pow((lat - 23) / 9, 2));
        const saharaBoost = 0.48 * saharaLon * saharaLat;
        const ausLon = Math.exp(-Math.pow((lon - 130) / 14, 2));
        const ausLat = Math.exp(-Math.pow((lat + 24) / 7, 2));
        const arabiaAustraliaBoost = 0.38 * ausLon * ausLat;
        const aridity = Math.min(1, desertBelt * 0.62 + saharaBoost + arabiaAustraliaBoost + (fine - 0.48) * 0.45);
        const polarIce = absLat > 68 + (detail - 0.5) * 11;

        let r: number;
        let g: number;
        let b: number;

        if (polarIce) {
          r = 228 + detail * 22;
          g = 238 + detail * 15;
          b = 248 + detail * 7;
        } else {
          // Satellite-textured emerald/olive forests smoothly blended into desert dunes & highlands
          const terrainNoise = fbm(nx * 4.5 + 7.1, nz * 4.5 + ny * 3.8, 3);
          const highland = Math.max(0, fine - 0.58) * 2.4;
          const vegR = 36 + detail * 44 + terrainNoise * 24 + highland * 64;
          const vegG = 94 + detail * 54 + terrainNoise * 22 + highland * 46;
          const vegB = 46 + detail * 26 + highland * 32;

          const desR = 178 + detail * 42 + terrainNoise * 28;
          const desG = 144 + detail * 36 + terrainNoise * 22;
          const desB = 94 + detail * 24 + terrainNoise * 14;

          const noisyAridity = aridity + (terrainNoise - 0.5) * 0.28;
          const u = Math.max(0, Math.min(1, (noisyAridity - 0.44) / 0.34));
          const t = u * u * (3 - 2 * u);
          r = vegR * (1 - t) + desR * t;
          g = vegG * (1 - t) + desG * t;
          b = vegB * (1 - t) + desB * t;
        }

        aBuf[idx] = Math.min(255, Math.max(0, r));
        aBuf[idx + 1] = Math.min(255, Math.max(0, g));
        aBuf[idx + 2] = Math.min(255, Math.max(0, b));
        aBuf[idx + 3] = 255;

        // Land is matte-textured
        const roughVal = polarIce ? 140 : 215 + Math.round((fine - 0.5) * 32);
        rBuf[idx] = roughVal;
        rBuf[idx + 1] = roughVal;
        rBuf[idx + 2] = roughVal;
        rBuf[idx + 3] = 255;

        const elev = Math.min(255, 136 + Math.round(detail * 74 + fine * 44));
        bBuf[idx] = elev;
        bBuf[idx + 1] = elev;
        bBuf[idx + 2] = elev;
        bBuf[idx + 3] = 255;
      } else {
        // Deep sapphire-cobalt ocean with sunlit turquoise coastal shelves
        const coast = Math.min(1, shelfGlow * 1.45);
        const abyssal = fbm(nx * 1.6 + 3.1, nz * 1.6 + ny * 1.1, 3);

        const r = 10 + coast * 34 + abyssal * 12;
        const g = 66 + coast * 82 + abyssal * 26;
        const b = 148 + coast * 68 + abyssal * 36;

        aBuf[idx] = Math.min(255, Math.max(0, r));
        aBuf[idx + 1] = Math.min(255, Math.max(0, g));
        aBuf[idx + 2] = Math.min(255, Math.max(0, b));
        aBuf[idx + 3] = 255;

        // Smooth glistening ocean catching key sunlight highlights
        const oceanRough = 54 + Math.round(abyssal * 36);
        rBuf[idx] = oceanRough;
        rBuf[idx + 1] = oceanRough;
        rBuf[idx + 2] = oceanRough;
        rBuf[idx + 3] = 255;

        bBuf[idx] = 68;
        bBuf[idx + 1] = 68;
        bBuf[idx + 2] = 68;
        bBuf[idx + 3] = 255;
      }
    }
  }

  actx.putImageData(albedoImg, 0, 0);
  rctx.putImageData(roughImg, 0, 0);
  bctx.putImageData(bumpImg, 0, 0);

  // 3. Swirling semi-transparent Cloud Layer Canvas
  const cloudW = isLowPower ? 1024 : 1536;
  const cloudH = isLowPower ? 512 : 768;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = cloudW;
  cloudCanvas.height = cloudH;
  const cctx = cloudCanvas.getContext('2d')!;
  const cloudImg = cctx.createImageData(cloudW, cloudH);
  const cBuf = cloudImg.data;

  for (let y = 0; y < cloudH; y++) {
    const vNorm = y / cloudH;
    // Slight trade-wind shear swirl by latitude
    const swirl = Math.sin(vNorm * Math.PI * 3.0) * 0.16;
    for (let x = 0; x < cloudW; x++) {
      const idx = (y * cloudW + x) * 4;
      const uNorm = (x / cloudW + swirl + 1) % 1;
      const angle = uNorm * Math.PI * 2;
      const cx = Math.cos(angle) * 3.4 + 9.2;
      const cz = Math.sin(angle) * 3.4 + 9.2;
      const cy = vNorm * 6.8;
      const n1 = fbm(cx + cy * 0.4, cz + cy * 0.9, 4);
      const n2 = fbm(cx * 2.3 + n1 * 1.4, cz * 2.3 + cy * 1.4, 3);
      const density = Math.max(0, (n1 * 0.65 + n2 * 0.35 - 0.51) * 2.7);
      const alpha = Math.min(235, Math.round(Math.pow(density, 1.35) * 240));

      cBuf[idx] = 248;
      cBuf[idx + 1] = 252;
      cBuf[idx + 2] = 255;
      cBuf[idx + 3] = alpha;
    }
  }
  cctx.putImageData(cloudImg, 0, 0);

  // 4. Soft circular glowing bokeh / telemetry sprite texture
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gctx = glowCanvas.getContext('2d')!;
  const grad = gctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(175, 232, 255, 0.88)');
  grad.addColorStop(0.6, 'rgba(78, 184, 255, 0.25)');
  grad.addColorStop(1, 'rgba(78, 184, 255, 0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 128, 128);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.wrapS = THREE.RepeatWrapping;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.anisotropy = maxAnisotropy;
  cloudMap.wrapS = THREE.RepeatWrapping;

  const glowSpriteMap = new THREE.CanvasTexture(glowCanvas);
  glowSpriteMap.colorSpace = THREE.SRGBColorSpace;

  return {
    albedoMap,
    roughnessMap,
    bumpMap,
    cloudMap,
    glowSpriteMap,
    dispose: () => {
      albedoMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cloudMap.dispose();
      glowSpriteMap.dispose();
    },
  };
}

// Converts geographic lat/lon to exact Three.js SphereGeometry coordinates
export function latLonToVector3(lat: number, lon: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = ((lon + 180) / 360) * Math.PI * 2;
  const theta = ((90 - lat) / 180) * Math.PI;
  out.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}
