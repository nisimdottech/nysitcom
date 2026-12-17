import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

// ==================== POLY HAVEN CC0 PBR TEXTURE LOADER ====================
const _pbrLoader = new THREE.TextureLoader();
_pbrLoader.setCrossOrigin('anonymous');
const _pbrCache = new Map();

function configureLoadedTex(tex, repeatX, repeatY, srgb) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function loadTexAsync(url) {
  return new Promise((resolve, reject) => {
    _pbrLoader.load(url, resolve, undefined, reject);
  });
}

/**
 * Fetches CC0 1K PBR maps (Diffuse, nor_gl, Rough) from Poly Haven's official CORS API
 * and applies them to target materials. Gracefully falls back to procedural maps on any error.
 */
export async function loadPolyHavenPBR(
  slug,
  materials,
  {
    repeatX = 2,
    repeatY = 2,
    applyDiffuse = true,
    applyNormal = true,
    applyRoughness = true,
    normalScale = 0.7,
    diffuseTint = '#ffffff',
    onLoaded = null,
  } = {}
) {
  try {
    let urls = _pbrCache.get(slug);
    if (!urls) {
      const res = await fetch(`https://api.polyhaven.com/files/${slug}`, { mode: 'cors' });
      if (!res.ok) return;
      const json = await res.json();
      const diffUrl = json?.Diffuse?.['1k']?.jpg?.url || json?.Diffuse?.['1k']?.png?.url;
      const norUrl = json?.nor_gl?.['1k']?.jpg?.url || json?.nor_gl?.['1k']?.png?.url;
      const roughUrl = json?.Rough?.['1k']?.jpg?.url || json?.Rough?.['1k']?.png?.url;
      urls = { diffUrl, norUrl, roughUrl };
      _pbrCache.set(slug, urls);
    }

    const tasks = [];
    let diffTex = null;
    let norTex = null;
    let roughTex = null;

    if (applyDiffuse && urls.diffUrl) {
      tasks.push(
        loadTexAsync(urls.diffUrl).then((t) => {
          diffTex = configureLoadedTex(t, repeatX, repeatY, true);
        })
      );
    }
    if (applyNormal && urls.norUrl) {
      tasks.push(
        loadTexAsync(urls.norUrl).then((t) => {
          norTex = configureLoadedTex(t, repeatX, repeatY, false);
        })
      );
    }
    if (applyRoughness && urls.roughUrl) {
      tasks.push(
        loadTexAsync(urls.roughUrl).then((t) => {
          roughTex = configureLoadedTex(t, repeatX, repeatY, false);
        })
      );
    }

    await Promise.allSettled(tasks);

    let changed = false;
    for (const mat of materials) {
      if (!mat) continue;
      if (diffTex) {
        mat.map = diffTex;
        mat.color.set(diffuseTint);
        changed = true;
      }
      if (norTex) {
        mat.normalMap = norTex;
        mat.normalScale = new THREE.Vector2(normalScale, normalScale);
        changed = true;
      }
      if (roughTex) {
        mat.roughnessMap = roughTex;
        mat.roughness = 1.0;
        changed = true;
      }
      if (changed) mat.needsUpdate = true;
    }

    if (changed && onLoaded) onLoaded();
  } catch {
    // Graceful fallback: procedural textures remain intact
  }
}

// ==================== HIGH-CRAFT PROCEDURAL TEXTURES ====================
export function createWoodFloorTextures({ repeatX = 3, repeatY = 3, warmBias = 0 } = {}) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = makeCanvas(size, size);
  const rng = mulberry32(20495 + warmBias);

  ctx.fillStyle = '#a47244';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  const rows = 14;
  const plankH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * plankH;
    const offset = Math.floor(rng() * 260);
    const cols = 3;
    const plankW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * plankW + offset;
      const tone = (rng() - 0.5) * 28 + warmBias;
      const rr = Math.min(255, Math.max(0, 170 + tone));
      const gg = Math.min(255, Math.max(0, 120 + tone * 0.78));
      const bb = Math.min(255, Math.max(0, 72 + tone * 0.52));

      ctx.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
      ctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      const bumpBase = (135 + (rng() - 0.5) * 25) | 0;
      bCtx.fillStyle = `rgb(${bumpBase},${bumpBase},${bumpBase})`;
      bCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      for (let g = 0; g < 16; g++) {
        const gy = y + 3 + rng() * (plankH - 6);
        const alpha = 0.05 + rng() * 0.08;
        ctx.strokeStyle = rng() > 0.5 ? `rgba(65,36,14,${alpha})` : `rgba(232,190,136,${alpha * 0.6})`;
        ctx.lineWidth = 0.8 + rng() * 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 2, gy);
        ctx.bezierCurveTo(
          x + plankW * 0.33,
          gy + (rng() - 0.5) * 5,
          x + plankW * 0.66,
          gy + (rng() - 0.5) * 5,
          x + plankW - 2,
          gy + (rng() - 0.5) * 2
        );
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(38,20,8,0.52)';
      ctx.fillRect(x, y, plankW, 2);
      ctx.fillRect(x, y, 2, plankH);

      bCtx.fillStyle = '#222222';
      bCtx.fillRect(x, y, plankW, 2);
      bCtx.fillRect(x, y, 2, plankH);
    }
  }

  return {
    map: toTexture(canvas, { repeatX, repeatY, srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX, repeatY, srgb: false }),
  };
}

export function createPlasterWallTexture(
  baseHex = '#735b94',
  aoBottom = 0.24,
  aoTop = 0.16,
  seed = 1994
) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = makeCanvas(size, size);
  const rng = mulberry32(seed);
  const [br, bg, bb] = hexToRgb(baseHex);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 1 + rng() * 6;
    const delta = (rng() - 0.5) * 20;
    ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, br + delta)) | 0},${Math.min(
      255,
      Math.max(0, bg + delta)
    ) | 0},${Math.min(255, Math.max(0, bb + delta)) | 0},0.15)`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const bVal = (128 + delta * 1.35) | 0;
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, rad * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  // 4-edge subtle radiosity AO darkening (ceiling, floor, and side corners)
  const vGrad = ctx.createLinearGradient(0, 0, 0, size);
  vGrad.addColorStop(0, `rgba(16,10,24,${aoTop})`);
  vGrad.addColorStop(0.16, 'rgba(16,10,24,0)');
  vGrad.addColorStop(0.84, 'rgba(16,10,24,0)');
  vGrad.addColorStop(1, `rgba(16,10,24,${aoBottom})`);
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, size, size);

  const hGrad = ctx.createLinearGradient(0, 0, size, 0);
  hGrad.addColorStop(0, 'rgba(16,10,24,0.11)');
  hGrad.addColorStop(0.09, 'rgba(16,10,24,0)');
  hGrad.addColorStop(0.91, 'rgba(16,10,24,0)');
  hGrad.addColorStop(1, 'rgba(16,10,24,0.11)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, size, size);

  return {
    map: toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
  };
}

export function createWainscotTexture(baseHex = '#573723') {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = mulberry32(4141);
  const [r, g, b] = hexToRgb(baseHex);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Fine vertical wood grain
  for (let i = 0; i < 400; i++) {
    const x = rng() * size;
    const d = (rng() - 0.5) * 20;
    ctx.strokeStyle = `rgba(${Math.max(0, r + d) | 0},${Math.max(0, g + d) | 0},${Math.max(0, b + d) | 0},0.28)`;
    ctx.lineWidth = 1 + rng() * 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  // Two recessed architectural wainscot panels per tile
  const cols = 2;
  const pw = size / cols;
  for (let i = 0; i < cols; i++) {
    const px = i * pw + 26;
    const py = 46;
    const w = pw - 52;
    const h = size - 96;

    // Outer recessed bevel shadow
    ctx.strokeStyle = 'rgba(18, 8, 4, 0.65)';
    ctx.lineWidth = 8;
    ctx.strokeRect(px, py, w, h);

    // Highlight lip
    ctx.strokeStyle = 'rgba(185, 132, 92, 0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 8, py + 8, w - 16, h - 16);

    // Raised inner bevel
    ctx.fillStyle = 'rgba(28, 14, 6, 0.16)';
    ctx.fillRect(px + 12, py + 12, w - 24, h - 24);
  }

  return toTexture(canvas, { repeatX: 2, repeatY: 1, srgb: true });
}

export function createDoorPanelTexture(baseHex = '#6d4c96') {
  const w = 512;
  const h = 1024;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = mulberry32(baseHex.length * 709);
  const [r, g, b] = hexToRgb(baseHex);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle painted wood grain
  for (let i = 0; i < 420; i++) {
    const x = rng() * w;
    const d = (rng() - 0.5) * 14;
    ctx.strokeStyle = `rgba(${Math.min(255, Math.max(0, r + d)) | 0},${Math.min(
      255,
      Math.max(0, g + d)
    ) | 0},${Math.min(255, Math.max(0, b + d)) | 0},0.22)`;
    ctx.lineWidth = 1 + rng() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // 6 classic pre-war molded door panels
  const panels = [
    [68, 72, 168, 250],
    [276, 72, 168, 250],
    [68, 376, 168, 260],
    [276, 376, 168, 260],
    [68, 692, 168, 250],
    [276, 692, 168, 250],
  ];
  for (const [px, py, pw, ph] of panels) {
    ctx.strokeStyle = 'rgba(15, 8, 20, 0.45)';
    ctx.lineWidth = 8;
    ctx.strokeRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 6, py + 6, pw - 12, ph - 12);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.fillRect(px + 10, py + 10, pw - 20, ph - 20);
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createHallwayRunnerTexture() {
  const w = 512;
  const h = 1024;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = mulberry32(8020);

  // Rich aged burgundy field
  ctx.fillStyle = '#6e2629';
  ctx.fillRect(0, 0, w, h);

  // Ornate woven border bands
  ctx.strokeStyle = '#c89e58';
  ctx.lineWidth = 18;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.strokeStyle = '#1f2d42';
  ctx.lineWidth = 22;
  ctx.strokeRect(52, 52, w - 104, h - 104);
  ctx.strokeStyle = '#e5cf9e';
  ctx.lineWidth = 5;
  ctx.strokeRect(76, 76, w - 152, h - 152);

  // Repeating geometric Persian medallions down corridor
  for (let cy = 175; cy <= h - 175; cy += 225) {
    const cx = w / 2;
    ctx.fillStyle = '#203247';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 82);
    ctx.lineTo(cx + 115, cy);
    ctx.lineTo(cx, cy + 82);
    ctx.lineTo(cx - 115, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c59750';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 52);
    ctx.lineTo(cx + 74, cy);
    ctx.lineTo(cx, cy + 52);
    ctx.lineTo(cx - 74, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#73282b';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Woven fiber grain
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,244,220,0.06)' : 'rgba(18,8,8,0.08)';
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createWelcomeMatTexture() {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = mulberry32(3137);

  ctx.fillStyle = '#8b633c';
  ctx.fillRect(0, 0, w, h);

  // Coir fiber bristle texture (clean natural mat, no invented text)
  for (let i = 0; i < 14000; i++) {
    const shade = rng() > 0.5 ? 'rgba(225,188,136,0.16)' : 'rgba(46,28,12,0.18)';
    ctx.fillStyle = shade;
    ctx.fillRect(rng() * w, rng() * h, 4, 2);
  }

  ctx.strokeStyle = '#332215';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = 'rgba(225, 190, 140, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createLeafTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  // Botanical blade silhouette (pointed tip at top, petiole at bottom)
  const grad = ctx.createLinearGradient(0, 240, 0, 16);
  grad.addColorStop(0, '#2a522b');
  grad.addColorStop(0.55, '#3b6f38');
  grad.addColorStop(1, '#558e49');
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(128, 246);
  ctx.bezierCurveTo(36, 198, 28, 86, 128, 12);
  ctx.bezierCurveTo(228, 86, 220, 198, 128, 246);
  ctx.closePath();
  ctx.fill();

  // Central midrib & delicate lateral veins
  ctx.strokeStyle = 'rgba(175, 214, 142, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 244);
  ctx.lineTo(128, 22);
  ctx.stroke();

  ctx.lineWidth = 2;
  for (let y = 55; y <= 205; y += 26) {
    const span = Math.sin(((y - 12) / 234) * Math.PI) * 62;
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(128 - span * 0.55, y - 8, 128 - span, y - 22);
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(128 + span * 0.55, y - 8, 128 + span, y - 22);
    ctx.stroke();
  }

  const tex = toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createBrickTextures({ repeatX = 2.5, repeatY = 2.2, seed = 495 } = {}) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = makeCanvas(size, size);
  const rng = mulberry32(seed);

  ctx.fillStyle = '#a89989';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, size, size);

  const rows = 14;
  const cols = 6;
  const rowH = size / rows;
  const colW = size / cols;
  const gap = 4;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    const y = r * rowH;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const v = (rng() - 0.5) * 34;
      const red = Math.min(255, Math.max(80, 152 + v));
      const green = Math.min(255, Math.max(40, 70 + v * 0.55));
      const blue = Math.min(255, Math.max(30, 54 + v * 0.45));

      ctx.fillStyle = `rgb(${red | 0},${green | 0},${blue | 0})`;
      ctx.fillRect(x + gap, y + gap, colW - gap * 2, rowH - gap * 2);

      const bShade = (180 + (rng() - 0.5) * 32) | 0;
      bCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
      bCtx.fillRect(x + gap, y + gap, colW - gap * 2, rowH - gap * 2);
    }
  }

  return {
    map: toTexture(canvas, { repeatX, repeatY, srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX, repeatY, srgb: false }),
  };
}

export function createCheckeredBathTileTexture({ repeatX = 4, repeatY = 4 } = {}) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = makeCanvas(size, size);

  const cells = 4;
  const cell = size / cells;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const dark = (r + c) % 2 === 0;
      ctx.fillStyle = dark ? '#313038' : '#eae6df';
      ctx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
      bCtx.fillStyle = '#d4d4d4';
      bCtx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
    }
  }
  ctx.strokeStyle = '#928d99';
  ctx.lineWidth = 3;
  for (let i = 0; i <= cells; i++) {
    const p = i * cell;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  return {
    map: toTexture(canvas, { repeatX, repeatY, srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX, repeatY, srgb: false }),
  };
}

export function createGridTileTexture({
  baseHex = '#dde0e5',
  groutHex = '#9fa6b0',
  repeatX = 5,
  repeatY = 5,
} = {}) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = makeCanvas(size, size);

  ctx.fillStyle = groutHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#4a4a4a';
  bCtx.fillRect(0, 0, size, size);

  const cells = 4;
  const cell = size / cells;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      ctx.fillStyle = baseHex;
      ctx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
      bCtx.fillStyle = '#dadada';
      bCtx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
    }
  }

  return {
    map: toTexture(canvas, { repeatX, repeatY, srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX, repeatY, srgb: false }),
  };
}

export function createTurquoiseWoodTexture(baseHex = '#489a9c') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = mulberry32(31415);
  const [r, g, b] = hexToRgb(baseHex);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = rng() * size;
    const d = (rng() - 0.5) * 18;
    ctx.strokeStyle = `rgba(${Math.min(255, Math.max(0, r + d)) | 0},${Math.min(
      255,
      Math.max(0, g + d)
    ) | 0},${Math.min(255, Math.max(0, b + d)) | 0},0.24)`;
    ctx.lineWidth = 1 + rng() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createLeatherTexture(baseHex = '#a85a3d') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = mulberry32(619);
  const [r, g, b] = hexToRgb(baseHex);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2800; i++) {
    const d = (rng() - 0.5) * 28;
    ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, r + d)) | 0},${Math.min(
      255,
      Math.max(0, g + d * 0.7)
    ) | 0},${Math.min(255, Math.max(0, b + d * 0.6)) | 0},0.17)`;
    ctx.beginPath();
    ctx.arc(rng() * size, rng() * size, 1 + rng() * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createFoosballPitchTexture() {
  const w = 256;
  const h = 512;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#296e40';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 0; y < h; y += 64) {
    ctx.fillRect(0, y, w, 32);
  }

  ctx.strokeStyle = '#f2f5ef';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.beginPath();
  ctx.moveTo(14, h / 2);
  ctx.lineTo(w - 14, h / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeRect(w / 2 - 58, 14, 116, 68);
  ctx.strokeRect(w / 2 - 58, h - 82, 116, 68);

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createMagnaDoodleTexture(pageIndex = 0) {
  const w = 384;
  const h = 288;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#b9362e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#dfe2de';
  ctx.fillRect(26, 26, w - 52, h - 56);
  ctx.strokeStyle = '#8b2a24';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, w - 52, h - 56);

  ctx.fillStyle = '#2d3138';
  ctx.strokeStyle = '#2d3138';
  ctx.textAlign = 'center';

  const slide = pageIndex % 5;
  if (slide === 0) {
    ctx.font = 'bold 26px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('WELCOME TO', w / 2, 92);
    ctx.font = 'bold 34px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('APT 19!', w / 2, 138);
    ctx.font = '18px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('(NO RULES. PIZZA INSIDE)', w / 2, 184);
    ctx.lineWidth = 3;
    ctx.strokeRect(168, 200, 44, 30);
    ctx.beginPath();
    ctx.arc(212, 215, 8, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (slide === 1) {
    ctx.font = 'bold 22px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('SCOREBOARD:', w / 2, 82);
    ctx.font = '24px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('JOEY: 14', w / 2, 130);
    ctx.fillText('CHANDLER: 14', w / 2, 168);
    ctx.font = 'italic 17px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('NEXT GOAL WINS!', w / 2, 212);
  } else if (slide === 2) {
    ctx.font = 'bold 24px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('COULD THIS DOOR', w / 2, 108);
    ctx.fillText('BE ANY MORE OPEN?', w / 2, 146);
    ctx.font = '18px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('— CHANDLER', w / 2, 198);
  } else if (slide === 3) {
    ctx.font = 'bold 24px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText("JOEY DOESN'T", w / 2, 108);
    ctx.fillText('SHARE FOOD!!', w / 2, 148);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(192, 174);
    ctx.lineTo(164, 224);
    ctx.lineTo(220, 224);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.font = 'bold 22px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('KNICKS GAME @ 8', w / 2, 98);
    ctx.font = '19px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('RECLINERS RESERVED', w / 2, 142);
    ctx.fillText("DON'T TOUCH ROSITA", w / 2, 186);
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createWenusPcTexture(on = true) {
  const w = 384;
  const h = 288;
  const { canvas, ctx } = makeCanvas(w, h);

  if (!on) {
    ctx.fillStyle = '#181c20';
    ctx.fillRect(0, 0, w, h);
    return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
  }

  ctx.fillStyle = '#0d2b2b';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#198b88';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#ecfff9';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('W.E.N.U.S. · Q4 PROJECTION', 16, 22);

  ctx.strokeStyle = '#3ad4c6';
  ctx.lineWidth = 1.5;
  for (let y = 52; y < 245; y += 28) ctx.strokeRect(20, y, w - 40, 22);
  ctx.fillStyle = '#8ef5e8';
  ctx.font = '14px monospace';
  ctx.fillText('WEEKLY ESTIMATED NET USAGE', 28, 68);
  ctx.fillText('JAN   $14,200   +4.2%   OK', 28, 96);
  ctx.fillText('FEB   $16,890   +8.1%   OK', 28, 124);
  ctx.fillText('MAR   $19,410   +9.7%   OK', 28, 152);
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('STATUS: DO NOT FORGET COVER', 28, 226);

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createPlaqueTexture(title) {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = makeCanvas(w, h);

  const brassGrad = ctx.createLinearGradient(0, 0, w, h);
  brassGrad.addColorStop(0, '#cfa248');
  brassGrad.addColorStop(0.5, '#b88934');
  brassGrad.addColorStop(1, '#9e7328');
  ctx.fillStyle = brassGrad;
  ctx.fillRect(0, 0, w, h);

  // Double engraved dark-bronze border with generous padding
  ctx.strokeStyle = '#4e330e';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = 'rgba(248, 224, 160, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Tiny corner brass screw heads
  for (const [sx, sy] of [[38, 38], [w - 38, 38], [38, h - 38], [w - 38, h - 38]]) {
    ctx.fillStyle = '#5c3d12';
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Auto-fit font strictly inside w - 120 so letters never touch the frame
  const maxWidth = w - 120;
  let fontSize = 132;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  while (fontSize > 32) {
    ctx.font = `bold ${fontSize}px Georgia, serif`;
    if (ctx.measureText(title).width <= maxWidth) break;
    fontSize -= 6;
  }
  ctx.fillStyle = '#221507';
  ctx.fillText(title, w / 2, h / 2 + 4, maxWidth);

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createRugTexture(variant = 'apt20') {
  const w = 1024;
  const h = 768;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = mulberry32(variant === 'apt20' ? 777 : 1919);

  if (variant === 'apt19') {
    ctx.fillStyle = '#c9b79a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#844b37';
    ctx.lineWidth = 28;
    ctx.strokeRect(32, 32, w - 64, h - 64);
    ctx.strokeStyle = '#425e64';
    ctx.lineWidth = 14;
    ctx.strokeRect(72, 72, w - 144, h - 144);
    ctx.fillStyle = '#b49e7f';
    ctx.fillRect(108, 108, w - 216, h - 216);

    ctx.strokeStyle = 'rgba(104,60,42,0.45)';
    ctx.lineWidth = 8;
    for (let x = 160; x < w - 160; x += 140) {
      for (let y = 160; y < h - 160; y += 120) {
        ctx.strokeRect(x, y, 80, 64);
      }
    }
  } else {
    ctx.fillStyle = '#d6ccb9';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#4f697c';
    ctx.lineWidth = 26;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = '#924855';
    ctx.lineWidth = 14;
    ctx.strokeRect(66, 66, w - 132, h - 132);
    ctx.fillStyle = '#dfd6c6';
    ctx.fillRect(98, 98, w - 196, h - 196);

    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#536d80';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 185, 125, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5707d';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 115, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d6ba7b';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,250,240,0.06)' : 'rgba(25,15,15,0.07)';
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }
  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createFabricTexture(style = 'sofa') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = mulberry32(style.length * 911);

  if (style === 'sofa') {
    ctx.fillStyle = '#ded4c6';
    ctx.fillRect(0, 0, size, size);
    for (let y = 16; y < size; y += 32) {
      for (let x = 16; x < size; x += 32) {
        ctx.fillStyle = 'rgba(148,110,132,0.2)';
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (style === 'yellowSofa') {
    ctx.fillStyle = '#d6aa46';
    ctx.fillRect(0, 0, size, size);
  } else if (style === 'monicaFloral') {
    ctx.fillStyle = '#eadfe3';
    ctx.fillRect(0, 0, size, size);
    for (let y = 24; y < size; y += 48) {
      for (let x = 24; x < size; x += 48) {
        ctx.fillStyle = '#c45f7b';
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#739976';
        ctx.beginPath();
        ctx.ellipse(x + 12, y + 7, 7, 3.5, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (style === 'rachelSage') {
    ctx.fillStyle = '#dce1d4';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#90a687';
    ctx.lineWidth = 8;
    for (let i = 0; i < size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  } else if (style === 'chandlerBlue') {
    ctx.fillStyle = '#d2dee8';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#7198b6';
    ctx.fillRect(0, 0, size, 48);
    ctx.fillRect(0, 128, size, 24);
  } else if (style === 'joeyGold') {
    ctx.fillStyle = '#d4b25a';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#a87b2d';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, size - 24, size - 24);
  } else {
    ctx.fillStyle = '#67734d';
    ctx.fillRect(0, 0, size, size);
  }

  // Woven linen thread cross-hatch
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(rng() * size, rng() * size, 3, 1);
  }

  return toTexture(canvas, { repeatX: 2, repeatY: 2, srgb: true });
}

export function createJouetsPosterTexture() {
  const w = 512;
  const h = 680;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#ebe0c6';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#a83e2f';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.strokeStyle = '#325245';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = '#d9ae54';
  ctx.beginPath();
  ctx.arc(w / 2, 345, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#a83e2f';
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('JOUETS', w / 2, 128);
  ctx.fillStyle = '#325245';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Aux Enfants Sages · Paris', w / 2, 166);

  ctx.save();
  ctx.translate(w / 2, 365);
  ctx.strokeStyle = '#5c311b';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -18, 165, 0.24 * Math.PI, 0.76 * Math.PI);
  ctx.stroke();
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#9c5b34';
  ctx.beginPath();
  ctx.moveTo(-62, 20);
  ctx.lineTo(-96, 118);
  ctx.moveTo(64, 20);
  ctx.lineTo(94, 118);
  ctx.stroke();
  ctx.fillStyle = '#c8804a';
  ctx.beginPath();
  ctx.ellipse(0, -2, 82, 40, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a83e2f';
  ctx.beginPath();
  ctx.ellipse(-6, -24, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8804a';
  ctx.beginPath();
  ctx.moveTo(46, -12);
  ctx.lineTo(86, -104);
  ctx.lineTo(132, -88);
  ctx.lineTo(118, -56);
  ctx.lineTo(82, -62);
  ctx.lineTo(68, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c311b';
  ctx.beginPath();
  ctx.moveTo(42, -16);
  ctx.lineTo(76, -106);
  ctx.lineTo(92, -102);
  ctx.lineTo(60, -16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-76, -10);
  ctx.quadraticCurveTo(-132, -16, -126, 48);
  ctx.quadraticCurveTo(-96, 20, -76, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#2d2824';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('POUPÉES · TRAINS · CHEVAUX', w / 2, 594, w - 104);

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createFramedArtTexture(variant = 'botanical') {
  const w = 360;
  const h = 460;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#f0e6d2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#c2b59e';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  if (variant === 'botanical') {
    ctx.strokeStyle = '#3b6448';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2, 390);
    ctx.quadraticCurveTo(w / 2 - 14, 230, w / 2 + 8, 95);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const y = 120 + i * 28;
      const side = i % 2 === 0 ? 1 : -1;
      ctx.fillStyle = i % 3 === 0 ? '#55825e' : '#3a6646';
      ctx.beginPath();
      ctx.ellipse(w / 2 + side * 42, y, 36, 14, side * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2f4635';
    ctx.textAlign = 'center';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('Ficus Elastica · No. 20', w / 2, 422);
  } else if (variant === 'knicks') {
    ctx.fillStyle = '#1d3c78';
    ctx.fillRect(40, 40, w - 80, h - 105);
    ctx.fillStyle = '#e5681f';
    ctx.beginPath();
    ctx.arc(w / 2, 225, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1808';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w / 2 - 76, 225);
    ctx.lineTo(w / 2 + 76, 225);
    ctx.moveTo(w / 2, 225 - 76);
    ctx.lineTo(w / 2, 225 + 76);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('NEW YORK', w / 2, 108, w - 110);
  } else if (variant === 'cuisine') {
    ctx.fillStyle = '#468f91';
    ctx.fillRect(42, 42, w - 84, h - 110);
    ctx.fillStyle = '#f6ecd7';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('LA CUISINE', w / 2, 130);
    ctx.fillStyle = '#ddb659';
    ctx.beginPath();
    ctx.arc(w / 2, 245, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ad4232';
    ctx.fillRect(w / 2 - 8, 195, 16, 100);
  } else if (variant === 'olympic') {
    ctx.fillStyle = '#f5efe0';
    ctx.fillRect(36, 36, w - 72, h - 72);
    ctx.fillStyle = '#1b355e';
    ctx.fillRect(48, 48, w - 96, 255);
    // 5 interlocking Olympic rings
    const ringColors = ['#2e77bc', '#f0b829', '#111111', '#289948', '#d93232'];
    const ringPos = [
      [w / 2 - 58, 152],
      [w / 2, 152],
      [w / 2 + 58, 152],
      [w / 2 - 29, 184],
      [w / 2 + 29, 184],
    ];
    ctx.lineWidth = 6;
    ringPos.forEach(([rx, ry], idx) => {
      ctx.strokeStyle = idx === 2 ? '#eef2f7' : ringColors[idx];
      ctx.beginPath();
      ctx.arc(rx, ry, 24, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = '#1b355e';
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('OLYMPIC GAMES', w / 2, 344);
    ctx.fillStyle = '#a8362c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('PARIS · ARCHIVE', w / 2, 376);
  } else if (variant === 'scarface') {
    ctx.fillStyle = '#f2f0ea';
    ctx.fillRect(32, 32, w - 64, h - 64);
    // Iconic 1983 black/white diagonal split (graphic minimalism, zero face)
    ctx.fillStyle = '#161618';
    ctx.beginPath();
    ctx.moveTo(w / 2, 44);
    ctx.lineTo(w - 44, 44);
    ctx.lineTo(w - 44, h - 108);
    ctx.lineTo(w / 2, h - 108);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b91e1a';
    ctx.fillRect(44, h - 102, w - 88, 52);
    ctx.fillStyle = '#fff8f0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('SCARFACE', w / 2, h - 65);
    ctx.fillStyle = '#8b1e1a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('1983 · COLLECTOR PRINT', w / 2, 68);
  } else if (variant === 'guinness') {
    ctx.fillStyle = '#161412';
    ctx.fillRect(34, 34, w - 68, h - 68);
    ctx.strokeStyle = '#d4a644';
    ctx.lineWidth = 5;
    ctx.strokeRect(46, 46, w - 92, h - 92);
    ctx.fillStyle = '#f6efe0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('GUINNESS', w / 2, 118);
    // Stylized golden Irish harp crest
    ctx.strokeStyle = '#d4a644';
    ctx.fillStyle = '#d4a644';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 42, 165);
    ctx.quadraticCurveTo(w / 2 - 12, 238, w / 2 - 22, 315);
    ctx.lineTo(w / 2 + 26, 315);
    ctx.quadraticCurveTo(w / 2 + 48, 225, w / 2 - 42, 165);
    ctx.stroke();
    for (let s = -16; s <= 16; s += 8) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + s, 195);
      ctx.lineTo(w / 2 + s * 0.65, 312);
      ctx.stroke();
    }
    ctx.fillStyle = '#d4a644';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('ST. JAMES · DUBLIN', w / 2, 368);
  } else if (variant === 'frenchFashion') {
    ctx.fillStyle = '#f7eaec';
    ctx.fillRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = '#c898a2';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    // Stylized Parisian boutique dress-form silhouette
    ctx.fillStyle = '#7e4858';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 18, 155);
    ctx.lineTo(w / 2 + 18, 155);
    ctx.lineTo(w / 2 + 12, 212);
    ctx.lineTo(w / 2 + 52, 328);
    ctx.lineTo(w / 2 - 52, 328);
    ctx.lineTo(w / 2 - 12, 212);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5e3844';
    ctx.textAlign = 'center';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Maison de Mode', w / 2, 108);
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('PARIS · HAUTE COUTURE', w / 2, 376);
  } else if (variant === 'bathBotanical') {
    ctx.fillStyle = '#f2edf6';
    ctx.fillRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = '#8b75a3';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    // Pressed lavender botanical stems
    for (const dx of [-34, 0, 34]) {
      ctx.strokeStyle = '#5a7a5c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w / 2 + dx * 0.4, 345);
      ctx.quadraticCurveTo(w / 2 + dx, 240, w / 2 + dx * 1.15, 132);
      ctx.stroke();
      for (let b = 0; b < 6; b++) {
        ctx.fillStyle = b % 2 === 0 ? '#78579c' : '#9677b8';
        ctx.beginPath();
        ctx.ellipse(w / 2 + dx * 1.1 + (b % 2 === 0 ? -7 : 7), 132 + b * 17, 7, 10, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#4e3c62';
    ctx.textAlign = 'center';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('Lavandula · Herbier', w / 2, 392);
  } else if (variant === 'nycMap') {
    ctx.fillStyle = '#e7d9bc';
    ctx.fillRect(34, 34, w - 68, h - 68);
    // Hudson River strip along west edge
    ctx.fillStyle = '#9bb2bd';
    ctx.fillRect(34, 34, 72, h - 68);
    // Manhattan street grid + angled Broadway
    ctx.strokeStyle = 'rgba(110, 86, 56, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 114; x < w - 42; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x, h - 90);
      ctx.stroke();
    }
    for (let y = 52; y < h - 96; y += 22) {
      ctx.beginPath();
      ctx.moveTo(106, y);
      ctx.lineTo(w - 42, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#9e3e2f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(160, 44);
    ctx.lineTo(255, h - 96);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('MANHATTAN · GREENWICH', w / 2, h - 54);
  } else if (variant === 'frenchWine') {
    ctx.fillStyle = '#f2e4c9';
    ctx.fillRect(36, 36, w - 72, h - 68);
    ctx.fillStyle = '#7a1f24';
    ctx.fillRect(46, 46, w - 92, 68);
    ctx.fillStyle = '#f8ecd4';
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('LES BONS VINS', w / 2, 90);
    // Stylized Bordeaux bottle & goblet (zero face)
    ctx.fillStyle = '#294028';
    ctx.fillRect(w / 2 - 42, 195, 44, 138);
    ctx.fillRect(w / 2 - 28, 152, 16, 48);
    ctx.fillStyle = '#d6b45c';
    ctx.fillRect(w / 2 - 38, 226, 36, 46);
    ctx.fillStyle = '#8b2429';
    ctx.beginPath();
    ctx.arc(w / 2 + 42, 248, 24, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(w / 2 + 39, 272, 6, 52);
    ctx.fillRect(w / 2 + 24, 324, 36, 6);
    ctx.fillStyle = '#4e1f1f';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('BORDEAUX · FRANCE', w / 2, 378);
  } else if (variant === 'clockFace') {
    ctx.fillStyle = '#f6eedc';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = '#3a2d22';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 155, 0, Math.PI * 2);
    ctx.stroke();
    const nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.fillStyle = '#2a2018';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px Georgia, serif';
    nums.forEach((n, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(n, cx + Math.cos(a) * 122, cy + Math.sin(a) * 122);
    });
    // Hands fixed at 10:10
    ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 64, cy - 38);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 84, cy - 58);
    ctx.stroke();
  } else if (variant === 'decorativePlate') {
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = '#2f5894';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 156, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = '#3b6cb5';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72, 26, 12, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#274c85';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#cc704d';
    ctx.beginPath();
    ctx.arc(140, 185, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#488186';
    ctx.fillRect(145, 190, 120, 140);
    ctx.fillStyle = '#d6af54';
    ctx.beginPath();
    ctx.moveTo(90, 345);
    ctx.lineTo(195, 130);
    ctx.lineTo(270, 345);
    ctx.closePath();
    ctx.fill();
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createFridgeFrontTexture(variant = 'apt20') {
  const w = 384;
  const h = 768;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = variant === 'apt20' ? '#e5e2d9' : '#dfe1e4';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#b4afa5';
  ctx.fillRect(0, 238, w, 6);

  if (variant === 'apt20') {
    ctx.fillStyle = '#f2e082';
    ctx.fillRect(54, 72, 74, 84);
    ctx.fillStyle = '#555';
    ctx.fillRect(66, 92, 50, 3);
    ctx.fillRect(66, 104, 42, 3);
    ctx.fillRect(66, 116, 48, 3);
    ctx.fillStyle = '#c84b3c';
    ctx.beginPath();
    ctx.arc(91, 76, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(182, 290, 120, 152);
    ctx.strokeStyle = '#d3cdc2';
    ctx.lineWidth = 2;
    ctx.strokeRect(182, 290, 120, 152);
    ctx.fillStyle = '#426b8c';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('GROCERIES', 198, 314);
    ctx.fillStyle = '#666';
    for (let i = 0; i < 6; i++) ctx.fillRect(198, 330 + i * 17, 76 - (i % 3) * 14, 3);
  } else {
    ctx.fillStyle = '#e56536';
    ctx.fillRect(72, 292, 130, 150);
    ctx.fillStyle = '#fff5e0';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('PIZZA MENU', 86, 324);
    ctx.font = '13px sans-serif';
    ctx.fillText('2 LARGE PEP.', 86, 354);
    ctx.fillText('GARLIC KNOTS', 86, 378);
    ctx.fillText('555-0199', 86, 412);
  }

  const magnets = [
    [74, 112, '#e25845'],
    [104, 134, '#4aa3a6'],
    [244, 112, '#7d60a8'],
    [276, 134, '#59a16d'],
  ];
  for (const [mx, my, col] of magnets) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(mx, my, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createBookSpinesTexture() {
  const w = 512;
  const h = 128;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = mulberry32(5521);
  const colors = ['#8f3734', '#396560', '#ba8f3e', '#554473', '#39506e', '#ad613d', '#506e4a', '#c9baa0'];

  ctx.fillStyle = '#2d2118';
  ctx.fillRect(0, 0, w, h);

  let x = 2;
  while (x < w - 10) {
    const bw = 12 + Math.floor(rng() * 18);
    const bh = 84 + Math.floor(rng() * 38);
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.fillRect(x, h - bh, bw - 2, bh);
    ctx.fillStyle = 'rgba(235,205,130,0.6)';
    ctx.fillRect(x + 2, h - bh + 12, bw - 6, 4);
    x += bw;
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createPizzaTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#d1984a'; // baked crust
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#b93622'; // tomato sauce ring
  ctx.beginPath();
  ctx.arc(cx, cy, 106, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f2d06b'; // melted mozzarella
  ctx.beginPath();
  ctx.arc(cx, cy, 100, 0, Math.PI * 2);
  ctx.fill();

  // Pepperoni slices
  const peps = [
    [0, 0],
    [-46, -24],
    [48, -32],
    [-34, 52],
    [44, 46],
    [6, -64],
    [-68, 14],
    [72, 10],
    [4, 68],
  ];
  for (const [px, py] of peps) {
    ctx.fillStyle = '#9e261b';
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c44638';
    ctx.beginPath();
    ctx.arc(cx + px - 2, cy + py - 2, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slice cut lines
  ctx.strokeStyle = 'rgba(130, 74, 24, 0.55)';
  ctx.lineWidth = 2;
  for (let a = 0; a < 4; a++) {
    const ang = (a * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(ang) * 116, cy - Math.sin(ang) * 116);
    ctx.lineTo(cx + Math.cos(ang) * 116, cy + Math.sin(ang) * 116);
    ctx.stroke();
  }

  return toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createContactShadowTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(18,12,24,0.48)');
  grad.addColorStop(0.65, 'rgba(18,12,24,0.22)');
  grad.addColorStop(1, 'rgba(18,12,24,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = toTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function clampTex(canvas, srgb = true) {
  const tex = toTexture(canvas, { repeatX: 1, repeatY: 1, srgb });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createMicrowavePanelTexture(timerText = '12:00', heating = false) {
  const w = 256;
  const h = 512;
  const { canvas, ctx } = makeCanvas(w, h);

  // Dark charcoal matte faceplate + brushed outer bezel
  ctx.fillStyle = '#25272b';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3c4047';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.strokeStyle = '#141518';
  ctx.lineWidth = 2;
  ctx.strokeRect(9, 9, w - 18, h - 18);

  // Top recessed 7-segment VFD/LED readout box
  ctx.fillStyle = '#15181c';
  ctx.fillRect(18, 20, w - 36, 94);
  ctx.fillStyle = '#0e1b16';
  ctx.fillRect(24, 26, w - 48, 82);
  ctx.strokeStyle = '#353a40';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 26, w - 48, 82);

  // Tiny COOK / TIME indicator badges
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = heating ? '#ffbe4a' : '#264438';
  ctx.fillText('COOK', 34, 42);
  ctx.textAlign = 'right';
  ctx.fillStyle = heating ? '#4effb8' : '#3ea379';
  ctx.fillText('TIME', w - 34, 42);

  // Glowing 7-segment style digits
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 46px monospace';
  ctx.shadowColor = heating ? 'rgba(78,255,184,0.85)' : 'rgba(78,255,184,0.45)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#4effb8';
  ctx.fillText(timerText, w / 2, 76);
  ctx.shadowBlur = 0;

  // 4 quick-cook preset membrane keys (2x2 grid)
  const presets = [
    ['POPCORN', 22, 132],
    ['PIZZA', 132, 132],
    ['REHEAT', 22, 182],
    ['DEFROST', 132, 182],
  ];
  ctx.font = 'bold 13px sans-serif';
  for (const [label, px, py] of presets) {
    ctx.fillStyle = '#32363d';
    ctx.fillRect(px, py, 102, 40);
    ctx.strokeStyle = '#4c525c';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, 102, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(px + 2, py + 2, 98, 4);
    ctx.fillStyle = '#e5e9ef';
    ctx.fillText(label, px + 51, py + 21);
  }

  // Divider strip
  ctx.fillStyle = '#17191d';
  ctx.fillRect(18, 232, w - 36, 3);

  // 3x4 numeric membrane keypad
  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['CLOCK', '0', 'TIMER'],
  ];
  const kw = 64;
  const kh = 38;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = 22 + c * 74;
      const ky = 246 + r * 46;
      const lbl = keys[r][c];
      ctx.fillStyle = '#2d3138';
      ctx.fillRect(kx, ky, kw, kh);
      ctx.strokeStyle = '#454b54';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(kx, ky, kw, kh);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(kx + 2, ky + 2, kw - 4, 3);
      ctx.fillStyle = '#eef2f6';
      ctx.font = lbl.length > 1 ? 'bold 11px sans-serif' : 'bold 18px sans-serif';
      ctx.fillText(lbl, kx + kw / 2, ky + kh / 2 + 1);
    }
  }

  // Bottom STOP / CLEAR & START / +30s buttons
  ctx.fillStyle = '#4d2729';
  ctx.fillRect(22, 438, 100, 38);
  ctx.strokeStyle = '#a84448';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 438, 100, 38);
  ctx.fillStyle = '#ffdcdc';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('STOP / CLEAR', 72, 458);

  ctx.fillStyle = '#234a34';
  ctx.fillRect(134, 438, 100, 38);
  ctx.strokeStyle = '#459e6a';
  ctx.lineWidth = 2;
  ctx.strokeRect(134, 438, 100, 38);
  ctx.fillStyle = '#dcffea';
  ctx.fillText('START / +30s', 184, 458);

  // Subtle recessed divider above physical door-release area
  ctx.fillStyle = '#121316';
  ctx.fillRect(16, 488, w - 32, 4);

  return clampTex(canvas, true);
}

export function createMicrowaveMeshTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = 'rgba(16, 20, 24, 0.52)';
  ctx.fillRect(0, 0, size, size);

  // Perforated RF-shielding dot grid
  ctx.fillStyle = 'rgba(8, 10, 12, 0.72)';
  for (let y = 6; y < size - 4; y += 8) {
    const offset = ((y / 8) | 0) % 2 === 0 ? 0 : 4;
    for (let x = 6 + offset; x < size - 4; x += 8) {
      ctx.beginPath();
      ctx.arc(x, y, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle diagonal glass specular streak
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, 'rgba(255,255,255,0.16)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.03)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(255,255,255,0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Crisp inner glass frame trim
  ctx.strokeStyle = 'rgba(24, 28, 32, 0.9)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  return clampTex(canvas, true);
}

export function createStoveBackguardTexture(variant = 'apt19') {
  const w = 512;
  const h = 128;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = variant === 'apt19' ? '#ddd8ce' : '#e8e5de';
  ctx.fillRect(0, 0, w, h);

  // Chrome horizontal accent bands
  ctx.fillStyle = '#aeb5bc';
  ctx.fillRect(0, 8, w, 8);
  ctx.fillRect(0, h - 14, w, 6);
  ctx.fillStyle = '#eef2f5';
  ctx.fillRect(0, 10, w, 3);

  // Burner position diagrams on left & right sides
  const burnerSets = [66, 138, 374, 446];
  burnerSets.forEach((bx, idx) => {
    ctx.strokeStyle = '#383a3e';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 16, 44, 32, 42);
    const activeCorner = [
      [bx - 7, 55],
      [bx - 7, 74],
      [bx + 7, 55],
      [bx + 7, 74],
    ][idx];
    for (const [cx, cy] of [
      [bx - 7, 55],
      [bx - 7, 74],
      [bx + 7, 55],
      [bx + 7, 74],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      if (cx === activeCorner[0] && cy === activeCorner[1]) {
        ctx.fillStyle = '#222428';
        ctx.fill();
      } else {
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#2b2d32';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFF · LO · HI', bx, 102);
  });

  // Central retro oven clock + BAKE / BROIL / TIMER labels
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(198, 28, 116, 64);
  ctx.strokeStyle = '#8b9299';
  ctx.lineWidth = 3;
  ctx.strokeRect(198, 28, 116, 64);

  ctx.fillStyle = '#48e6a8';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('4:15', 256, 56);

  ctx.fillStyle = '#cfd5dc';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('BAKE · BROIL · TIMER', 256, 80);

  return clampTex(canvas, true);
}

export function createKeyboardTexture() {
  const w = 512;
  const h = 192;
  const { canvas, ctx } = makeCanvas(w, h);

  // 1990s beige plastic shell & recessed key well
  ctx.fillStyle = '#d8d1c2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#aba290';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  ctx.fillStyle = '#b4ab98';
  ctx.fillRect(14, 24, w - 28, h - 38);

  const drawKey = (x, y, kw, kh, tint = '#e8e2d4') => {
    ctx.fillStyle = '#756e60';
    ctx.fillRect(x, y, kw, kh);
    ctx.fillStyle = tint;
    ctx.fillRect(x + 1, y + 1, kw - 3, kh - 4);
  };

  // F1-F12 row
  for (let i = 0; i < 12; i++) {
    const gap = Math.floor(i / 4) * 10;
    drawKey(20 + i * 24 + gap, 28, 20, 16);
  }
  // LEDs top-right
  ctx.fillStyle = '#404448';
  ctx.fillRect(422, 28, 72, 16);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i === 0 ? '#55f07b' : '#295736';
    ctx.beginPath();
    ctx.arc(436 + i * 20, 36, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main QWERTY rows
  for (let r = 0; r < 4; r++) {
    const y = 52 + r * 24;
    const cols = r === 3 ? 11 : 13;
    for (let c = 0; c < cols; c++) {
      const kw = r === 3 && (c === 0 || c === cols - 1) ? 42 : 21;
      const xOff = r === 3 && c > 0 ? 21 : 0;
      drawKey(20 + c * 24 + xOff, y, kw, 20);
    }
  }
  // Spacebar row
  drawKey(20, 148, 32, 20, '#d8d0c0');
  drawKey(56, 148, 32, 20, '#d8d0c0');
  drawKey(92, 148, 154, 20);
  drawKey(250, 148, 34, 20, '#d8d0c0');
  drawKey(288, 148, 42, 20, '#d8d0c0');

  // Arrow keys
  drawKey(366, 124, 20, 20, '#dcd5c6');
  for (let c = 0; c < 3; c++) drawKey(344 + c * 22, 148, 20, 20, '#dcd5c6');

  // Numeric keypad
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      drawKey(418 + c * 19, 52 + r * 24, 17, 20, '#dcd5c6');
    }
  }
  drawKey(418, 148, 36, 20, '#dcd5c6');
  drawKey(456, 148, 36, 20, '#dcd5c6');

  return clampTex(canvas, true);
}

export function createRadioDialTexture() {
  const w = 512;
  const h = 160;
  const { canvas, ctx } = makeCanvas(w, h);

  // Upper backlit warm amber dial band
  const dialGrad = ctx.createLinearGradient(0, 0, 0, 74);
  dialGrad.addColorStop(0, '#4a3214');
  dialGrad.addColorStop(0.5, '#d99e45');
  dialGrad.addColorStop(1, '#614118');
  ctx.fillStyle = dialGrad;
  ctx.fillRect(0, 0, w, 74);

  ctx.strokeStyle = '#fff3d2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, 36);
  ctx.lineTo(w - 26, 36);
  ctx.stroke();

  const freqs = ['88', '92', '96', '100', '104', '108'];
  ctx.fillStyle = '#fff8e8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  freqs.forEach((f, i) => {
    const fx = 52 + i * 82;
    ctx.fillRect(fx - 1, 24, 2, 16);
    ctx.fillText(f, fx, 58);
  });
  for (let x = 36; x <= w - 36; x += 14) {
    ctx.fillStyle = 'rgba(255,244,214,0.65)';
    ctx.fillRect(x, 30, 1.5, 9);
  }
  // Red tuning needle near 98.5
  ctx.fillStyle = '#d92820';
  ctx.fillRect(240, 10, 4, 54);

  // Lower woven vintage tweed speaker grille
  ctx.fillStyle = '#b9a789';
  ctx.fillRect(0, 74, w, h - 74);
  for (let y = 78; y < h; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(92,66,40,0.34)' : 'rgba(255,246,230,0.22)';
    ctx.fillRect(0, y, w, 2);
  }
  for (let x = 0; x < w; x += 8) {
    ctx.fillStyle = 'rgba(72,48,28,0.22)';
    ctx.fillRect(x, 74, 2, h - 74);
  }

  return clampTex(canvas, true);
}

export function createPhoneKeypadTexture() {
  const w = 256;
  const h = 384;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#363940';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Speaker grille perforations top
  ctx.fillStyle = '#0c0d10';
  for (let y = 26; y <= 90; y += 12) {
    for (let x = 32; x <= w - 32; x += 14) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Red 7-segment answering machine message counter
  ctx.fillStyle = '#0b0d0e';
  ctx.fillRect(46, 114, 164, 54);
  ctx.strokeStyle = '#40444c';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 114, 164, 54);
  ctx.fillStyle = '#ff3b30';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('03', 102, 142);
  ctx.fillStyle = '#9aa0a8';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('MSG', 168, 142);

  // Answering machine buttons
  const btns = [
    ['PLAY', 32, 196],
    ['STOP', 134, 196],
    ['MEMO', 32, 256],
    ['ERASE', 134, 256],
  ];
  ctx.font = 'bold 13px sans-serif';
  for (const [lbl, bx, by] of btns) {
    ctx.fillStyle = lbl === 'PLAY' ? '#2e4a38' : '#2d3036';
    ctx.fillRect(bx, by, 90, 42);
    ctx.strokeStyle = '#535862';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 90, 42);
    ctx.fillStyle = '#e7ebf0';
    ctx.fillText(lbl, bx + 45, by + 22);
  }

  return clampTex(canvas, true);
}

export function createPizzaBoxLidTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.fillStyle = '#f3ede2';
  ctx.fillRect(0, 0, size, size);

  // Classic red & green NYC checkered outer trim (no human figures or faces)
  const sq = 32;
  for (let i = 0; i < size / sq; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b62d26' : '#2c683d';
    ctx.fillRect(i * sq, 0, sq, 18);
    ctx.fillRect(i * sq, size - 18, sq, 18);
    ctx.fillRect(0, i * sq, 18, sq);
    ctx.fillRect(size - 18, i * sq, 18, sq);
  }

  ctx.strokeStyle = '#b62d26';
  ctx.lineWidth = 5;
  ctx.strokeRect(30, 30, size - 60, size - 60);
  ctx.strokeStyle = '#2c683d';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, size - 80, size - 80);

  // Center pizza slice emblem (pure geometric triangles & circles)
  ctx.save();
  ctx.translate(size / 2, 230);
  ctx.fillStyle = '#d19242';
  ctx.beginPath();
  ctx.arc(0, 0, 74, -0.35, 0.35);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.rotate(-Math.PI / 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#f2cc5c';
  ctx.beginPath();
  ctx.moveTo(size / 2, 290);
  ctx.lineTo(size / 2 - 48, 174);
  ctx.lineTo(size / 2 + 48, 174);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d19242';
  ctx.fillRect(size / 2 - 52, 162, 104, 14);
  for (const [px, py] of [
    [-16, 198],
    [16, 206],
    [0, 234],
  ]) {
    ctx.fillStyle = '#b62d26';
    ctx.beginPath();
    ctx.arc(size / 2 + px, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b62d26';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('GREENWICH VILLAGE', size / 2, 98, size - 110);
  ctx.fillStyle = '#2c683d';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('PIZZERIA', size / 2, 140);

  ctx.fillStyle = '#2d2926';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('HOT & FRESH · NEW YORK STYLE', size / 2, 354, size - 104);

  // Geometric olive/wheat sprigs bottom
  ctx.strokeStyle = '#2c683d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 414);
  ctx.lineTo(362, 414);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2c683d' : '#b62d26';
    ctx.beginPath();
    ctx.arc(176 + i * 40, 414, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  return clampTex(canvas, true);
}

export function createCerealBoxTexture() {
  const w = 256;
  const h = 384;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#e8b339';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#c43a2b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Retro banner + bold title (no faces or characters)
  ctx.fillStyle = '#c43a2b';
  ctx.fillRect(22, 34, w - 44, 72);
  ctx.fillStyle = '#fff5db';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText("CRUNCH O's", w / 2, 74, w - 60);
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#2d2418';
  ctx.fillText('TOASTED OAT CEREAL', w / 2, 128);

  // Geometric red cereal bowl with golden oat rings
  ctx.fillStyle = '#c43a2b';
  ctx.beginPath();
  ctx.arc(w / 2, 245, 76, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e8d2';
  ctx.beginPath();
  ctx.ellipse(w / 2, 245, 76, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d99a32';
  ctx.lineWidth = 5;
  for (const [ox, oy] of [
    [-34, 240],
    [-8, 236],
    [18, 242],
    [40, 238],
    [-20, 248],
    [8, 250],
  ]) {
    ctx.beginPath();
    ctx.arc(w / 2 + ox, oy, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#2d2418';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('NET WT 15 OZ (425g)', w / 2, 352);

  return clampTex(canvas, true);
}

export function createUtensilCrockTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.fillStyle = '#f1eadc';
  ctx.fillRect(0, 0, size, size);

  // Cobalt-blue stoneware glaze bands
  ctx.fillStyle = '#2f5597';
  ctx.fillRect(0, 32, size, 10);
  ctx.fillRect(0, 48, size, 4);
  ctx.fillRect(0, size - 40, size, 10);

  ctx.fillStyle = '#244175';
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('PICKLES', size / 2, 128);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('1¢', size / 2, 162);

  return clampTex(canvas, true);
}

export function createSodaCanTexture(variant = 'red') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const bg = variant === 'red' ? '#c42a24' : '#2562ab';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Metallic diagonal silver ribbon + geometric crest
  ctx.fillStyle = '#e5eaef';
  ctx.beginPath();
  ctx.moveTo(0, 148);
  ctx.lineTo(size, 76);
  ctx.lineTo(size, 114);
  ctx.lineTo(0, 186);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 18, 0, Math.PI * 2);
  ctx.fill();

  return clampTex(canvas, true);
}

export function createThrowPillowTexture(variant = 'berry') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const palette = {
    berry: ['#b54979', '#8e325c', '#d4709c'],
    plum: ['#7a599c', '#593b78', '#9c7dbe'],
    ochre: ['#cca44c', '#a37e2f', '#e3c06e'],
    indigo: ['#3f5e88', '#2a4263', '#6182ad'],
    terracotta: ['#b55539', '#8a3a22', '#cf7458'],
  };
  const [base, dark, light] = palette[variant] || palette.berry;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Woven herringbone & stripe texture
  for (let y = 0; y < size; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? dark : light;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(0, y, size, 4);
    for (let x = 0; x < size; x += 16) {
      ctx.fillRect(x + ((y / 16) % 2) * 8, y, 6, 12);
    }
  }
  ctx.globalAlpha = 1;

  return clampTex(canvas, true);
}

export function createShowerCurtainTexture(variant = 'floral') {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = mulberry32(variant === 'floral' ? 7720 : 7719);

  if (variant === 'floral') {
    ctx.fillStyle = '#f3ece0';
    ctx.fillRect(0, 0, size, size);

    // Subtle woven linen weave
    ctx.strokeStyle = 'rgba(180, 165, 145, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
    }

    // Scattered botanical flower clusters (rose, plum & sage)
    const blooms = ['#b85872', '#7d5694', '#cf7a8e', '#d6a45a'];
    for (let i = 0; i < 42; i++) {
      const fx = 24 + rng() * (size - 48);
      const fy = 24 + rng() * (size - 48);
      const col = blooms[i % blooms.length];

      // Sage leaves
      ctx.fillStyle = '#5c7e5e';
      for (const ang of [-0.6, 0.7, 2.3]) {
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(ang) * 14, fy + Math.sin(ang) * 14, 11, 5, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      // Petals
      ctx.fillStyle = col;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + rng() * 0.3;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f5dfa2';
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#eceef0';
    ctx.fillRect(0, 0, size, size);
    const stripeW = size / 8;
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 1) {
        ctx.fillStyle = '#5e7d9a';
        ctx.fillRect(i * stripeW + 6, 0, stripeW - 18, size);
        ctx.fillStyle = '#9db1c4';
        ctx.fillRect(i * stripeW + stripeW - 9, 0, 5, size);
      }
    }
  }

  return toTexture(canvas, { repeatX: 1.5, repeatY: 1, srgb: true });
}

export function createWickerTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#9b7348';
  ctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const alt = ((x / cell) + (y / cell)) % 2 === 0;
      ctx.fillStyle = alt ? '#be925e' : '#855f39';
      ctx.fillRect(x + 1, y + 2, cell - 2, cell - 4);
      ctx.fillStyle = 'rgba(42, 26, 12, 0.28)';
      ctx.fillRect(x, y + cell - 2, cell, 2);
      ctx.fillRect(x + cell - 2, y, 2, cell);
    }
  }

  return toTexture(canvas, { repeatX: 2, repeatY: 2, srgb: true });
}

export function createBathSubwayTileTexture({
  baseHex = '#f2ede6',
  groutHex = '#9e95a3',
  repeatX = 4,
  repeatY = 2,
} = {}) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bCtx } = makeCanvas(size, size);

  ctx.fillStyle = groutHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(0, 0, size, size);

  const rows = 4;
  const cols = 2;
  const h = size / rows;
  const w = size / cols;
  const [br, bg, bb] = hexToRgb(baseHex);

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : w * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * w + offset;
      const y = r * h;
      const tone = ((r * 7 + c * 11) % 7) - 3;
      ctx.fillStyle = `rgb(${Math.min(255, br + tone)},${Math.min(255, bg + tone)},${Math.min(255, bb + tone)})`;
      ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
      // Soft top glaze highlight
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 4, y + 4, w - 8, 5);

      bCtx.fillStyle = '#dcdcdc';
      bCtx.fillRect(x + 3, y + 3, w - 6, h - 6);
    }
  }

  return {
    map: toTexture(canvas, { repeatX, repeatY, srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX, repeatY, srgb: false }),
  };
}

export function createGinghamTexture(colorHex = '#489a9c') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const [r, g, b] = hexToRgb(colorHex);
  ctx.fillStyle = '#f5f2ec';
  ctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let i = 0; i < size; i += cell * 2) {
    ctx.fillStyle = `rgba(${r},${g},${b},0.35)`;
    ctx.fillRect(i, 0, cell, size);
    ctx.fillRect(0, i, size, cell);
  }
  return toTexture(canvas, { repeatX: 2, repeatY: 1, srgb: true });
}
