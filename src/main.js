import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { AudioController } from './audio.js';
import { TvController } from './tv.js';
import { buildArchitecture } from './architecture.js';
import { buildFurniture } from './furniture.js';
import { createUI } from './ui.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
RectAreaLightUniformsLib.init();

function computeDpr(w, h) {
  return Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / Math.max(1, w * h)));
}

function updateRendererSize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setPixelRatio(computeDpr(w, h));
  renderer.setSize(w, h, false);
}
updateRendererSize();

const scene = new THREE.Scene();
scene.background = new THREE.Color('#211d26');
const dayFog = new THREE.FogExp2('#efe5d8', 0.004);
const eveningFog = new THREE.FogExp2('#1f1c2e', 0.0085);
scene.fog = dayFog;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.36;

// Cameras
const EYE_HEIGHT = 1.62;
const WALK_FOV = 60;
const walkCamera = new THREE.PerspectiveCamera(WALK_FOV, window.innerWidth / window.innerHeight, 0.08, 140);
walkCamera.rotation.order = 'YXZ';

const orthoCamera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 100);
let activeCamera = walkCamera;

// Lighting Rig (Strictly <= 8 PointLights total across entire app + physically-based window RectAreaLights)
const hemiLight = new THREE.HemisphereLight('#fff2e0', '#3d3042', 0.56);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffe0b5', 2.25);
sunLight.position.set(-2.5, 8.5, -12.0);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.radius = 3.5;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 36;
sunLight.shadow.camera.left = -13;
sunLight.shadow.camera.right = 13;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -12;
sunLight.shadow.bias = -0.0002;
sunLight.shadow.normalBias = 0.022;
scene.add(sunLight);

const living20Fill = new THREE.PointLight('#ffecd4', 1.05, 11, 1.8);
living20Fill.position.set(4.8, 2.68, -1.5);
living20Fill.castShadow = true;
living20Fill.shadow.mapSize.set(512, 512);
living20Fill.shadow.camera.near = 0.25;
living20Fill.shadow.camera.far = 12;
living20Fill.shadow.normalBias = 0.035;
living20Fill.shadow.radius = 4;

const bedrooms20Fill = new THREE.PointLight('#ffe6ec', 0.85, 9, 1.8);
bedrooms20Fill.position.set(9.6, 2.65, -1.6);
const hallwayFill = new THREE.PointLight('#ffe2c0', 0.8, 8.5, 1.8);
hallwayFill.position.set(0.0, 2.65, -0.8);

const living19Fill = new THREE.PointLight('#ffebd0', 1.05, 11, 1.8);
living19Fill.position.set(-5.2, 2.68, 0.5);
living19Fill.castShadow = true;
living19Fill.shadow.mapSize.set(512, 512);
living19Fill.shadow.camera.near = 0.25;
living19Fill.shadow.camera.far = 12;
living19Fill.shadow.normalBias = 0.035;
living19Fill.shadow.radius = 4;

const bedrooms19Fill = new THREE.PointLight('#e4eeff', 0.85, 9, 1.8);
bedrooms19Fill.position.set(-10.0, 2.65, 1.8);
scene.add(living20Fill, bedrooms20Fill, hallwayFill, living19Fill, bedrooms19Fill);

const roomLights = [
  { light: living20Fill, day: 1.05, evening: 1.45 },
  { light: bedrooms20Fill, day: 0.85, evening: 1.2 },
  { light: hallwayFill, day: 0.8, evening: 1.05 },
  { light: living19Fill, day: 1.05, evening: 1.45 },
  { light: bedrooms19Fill, day: 0.85, evening: 1.2 },
];

// Physically-based RectAreaLight window portals for soft interior bounce & hardwood reflections
const areaLoft20 = new THREE.RectAreaLight('#fff3e0', 2.4, 2.1, 2.0);
areaLoft20.position.set(6.45, 1.58, -5.42);
areaLoft20.lookAt(6.45, 1.1, -1.5);
const areaKitchen20 = new THREE.RectAreaLight('#fff2de', 1.8, 0.85, 1.15);
areaKitchen20.position.set(1.62, 1.75, -2.98);
areaKitchen20.lookAt(3.2, 1.1, -1.4);
const areaNorth19 = new THREE.RectAreaLight('#fff2de', 2.2, 2.1, 1.4);
areaNorth19.position.set(-6.65, 1.58, -2.26);
areaNorth19.lookAt(-6.65, 1.0, 1.0);
scene.add(areaLoft20, areaKitchen20, areaNorth19);

const windowAreaLights = [
  { light: areaLoft20, day: 2.4, evening: 0.45, dayCol: '#fff3e0', eveCol: '#5e79b8' },
  { light: areaKitchen20, day: 1.8, evening: 0.35, dayCol: '#fff2de', eveCol: '#5e79b8' },
  { light: areaNorth19, day: 2.2, evening: 0.4, dayCol: '#fff2de', eveCol: '#5e79b8' },
];

// Half-Float MSAA EffectComposer + Real-Time GTAO + Bloom + OutputPass
let ultraGraphics = true;
const initW = window.innerWidth;
const initH = window.innerHeight;
const msaaTarget = new THREE.WebGLRenderTarget(initW, initH, {
  type: THREE.HalfFloatType,
  samples: 2,
});
const composer = new EffectComposer(renderer, msaaTarget);
composer.setPixelRatio(computeDpr(initW, initH));
composer.setSize(initW, initH);

const renderPass = new RenderPass(scene, activeCamera);
composer.addPass(renderPass);

const gtaoPass = new GTAOPass(scene, walkCamera, initW, initH);
gtaoPass.output = GTAOPass.OUTPUT.Default;
gtaoPass.blendIntensity = 0.65;
gtaoPass.updateGtaoMaterial({
  radius: 0.42,
  distanceExponent: 1.8,
  thickness: 0.9,
  scale: 1.05,
  samples: 8,
});
gtaoPass.updatePdMaterial({
  lumaPhi: 10,
  depthPhi: 2,
  normalPhi: 3,
  radius: 4,
  radiusExponent: 1,
  rings: 2,
  samples: 8,
});
composer.addPass(gtaoPass);

const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.16, 0.42, 0.92);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// Async Sunlit Apartment HDRI ('lebombo') from Poly Haven (gracefully falls back to RoomEnvironment)
(async function loadApartmentHDRI() {
  try {
    const res = await fetch('https://api.polyhaven.com/files/lebombo', { mode: 'cors' });
    if (!res.ok) return;
    const json = await res.json();
    const hdrUrl = json?.hdri?.['1k']?.hdr?.url;
    if (!hdrUrl) return;
    const rgbe = new RGBELoader();
    rgbe.setCrossOrigin('anonymous');
    rgbe.load(hdrUrl, (hdrTex) => {
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const envRT = pmrem.fromEquirectangular(hdrTex);
      const oldEnv = scene.environment;
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.52;
      hdrTex.dispose();
      oldEnv?.dispose?.();
      needsRender = true;
    });
  } catch {
    // Graceful fallback: RoomEnvironment remains active
  }
})();

// Core Controllers & Scene Assembly
const audio = new AudioController();
const tv20 = new TvController({ defaultLabel: 'APT 20', channelOffset: 0 });
const tv19 = new TvController({ defaultLabel: 'APT 19', channelOffset: 2 });
let needsRender = true;
let shadowDirty = true;
let lastShadowBake = 0;
let wasFurnitureMoving = false;
function markShadowsDirty() {
  shadowDirty = true;
}
const onTextureLoaded = () => {
  needsRender = true;
};
const arch = buildArchitecture({ onTextureLoaded });
scene.add(arch.group);

// 3D Floor Hover Ring & Click Destination Beacon
const floorHoverRing = new THREE.Group();
const hoverOuter = new THREE.Mesh(
  new THREE.RingGeometry(0.16, 0.21, 28),
  new THREE.MeshBasicMaterial({ color: '#f0c46c', transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
);
hoverOuter.rotation.x = -Math.PI / 2;
const hoverInner = new THREE.Mesh(
  new THREE.CircleGeometry(0.155, 24),
  new THREE.MeshBasicMaterial({ color: '#f0c46c', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
);
hoverInner.rotation.x = -Math.PI / 2;
floorHoverRing.add(hoverOuter, hoverInner);
floorHoverRing.position.y = 0.016;
floorHoverRing.renderOrder = 5;
floorHoverRing.visible = false;
scene.add(floorHoverRing);

const floorDestBeacon = new THREE.Group();
const destOuterMat = new THREE.MeshBasicMaterial({ color: '#ffd984', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false });
const destOuter = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.25, 28), destOuterMat);
destOuter.rotation.x = -Math.PI / 2;
const destDot = new THREE.Mesh(
  new THREE.CircleGeometry(0.08, 18),
  new THREE.MeshBasicMaterial({ color: '#ffd984', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
);
destDot.rotation.x = -Math.PI / 2;
floorDestBeacon.add(destOuter, destDot);
floorDestBeacon.position.y = 0.018;
floorDestBeacon.renderOrder = 6;
floorDestBeacon.visible = false;
scene.add(floorDestBeacon);

let isEvening = false;
let welcomeActive = true;
let ui = null;

const playerState = {
  pos: new THREE.Vector3(0.0, EYE_HEIGHT, 2.25),
  yaw: 0.0,
  targetYaw: 0.0,
  pitch: -0.09,
  targetPitch: -0.09,
  zoom: 1.0,
  targetZoom: 1.0,
  velX: 0,
  velZ: 0,
  seated: false,
  preSitPos: null,
  transition: null,
};

const overheadState = {
  active: false,
  target: new THREE.Vector3(0.0, 0.4, -1.2),
  targetFocus: new THREE.Vector3(0.0, 0.4, -1.2),
  yaw: 0.0,
  targetYaw: 0.0,
  pitch: 0.95,
  targetPitch: 0.95,
  dist: 22,
  zoom: 0.92,
  targetZoom: 0.92,
};

function computeYawPitch(from, lookAt) {
  const dir = lookAt.clone().sub(from).normalize();
  return {
    yaw: Math.atan2(-dir.x, -dir.z),
    pitch: Math.asin(THREE.MathUtils.clamp(dir.y, -0.94, 0.94)),
  };
}

function shortestAngleDiff(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function startCameraTransition(pos, lookAt, { seated = false, dur = 0.65, onArrive = null } = {}) {
  const { yaw, pitch } = computeYawPitch(pos, lookAt);
  playerState.velX = 0;
  playerState.velZ = 0;
  playerState.transition = {
    fromPos: playerState.pos.clone(),
    toPos: pos.clone(),
    fromYaw: playerState.yaw,
    toYaw: yaw,
    fromPitch: playerState.pitch,
    toPitch: pitch,
    t: 0,
    dur,
    seatedAfter: seated,
    onArrive,
  };
  playerState.targetYaw = yaw;
  playerState.targetPitch = pitch;
  needsRender = true;
}

function walkToPoint(rawDest, lookAtVec = null, { onArrive = null } = {}) {
  const dest = new THREE.Vector3(rawDest.x, EYE_HEIGHT, rawDest.z);
  resolveCollisions(dest);
  const dist = Math.hypot(dest.x - playerState.pos.x, dest.z - playerState.pos.z);

  let look = lookAtVec;
  if (!look) {
    if (dist > 0.6) {
      const dirX = (dest.x - playerState.pos.x) / dist;
      const dirZ = (dest.z - playerState.pos.z) / dist;
      look = new THREE.Vector3(dest.x + dirX * 2.5, EYE_HEIGHT - 0.16, dest.z + dirZ * 2.5);
    } else {
      look = new THREE.Vector3(
        dest.x - Math.sin(playerState.yaw) * 2.5,
        EYE_HEIGHT + Math.tan(playerState.pitch) * 2.5,
        dest.z - Math.cos(playerState.yaw) * 2.5
      );
    }
  }

  floorDestBeacon.position.set(dest.x, 0.018, dest.z);
  floorDestBeacon.visible = true;
  const dur = THREE.MathUtils.clamp(dist / 3.4, 0.35, 0.95);
  startCameraTransition(dest, look, {
    seated: false,
    dur,
    onArrive: () => {
      floorDestBeacon.visible = false;
      onArrive?.();
    },
  });
}

function getDoorEnterTarget(doorMeta) {
  const stepDist = doorMeta.id === 'secret-closet' ? 0.55 : 0.95;
  if (doorMeta.axis === 'z') {
    const side = playerState.pos.x - doorMeta.centerX >= 0 ? -1 : 1;
    return {
      enterPos: new THREE.Vector3(doorMeta.centerX + side * stepDist, EYE_HEIGHT, doorMeta.centerZ),
      enterLook: new THREE.Vector3(doorMeta.centerX + side * 2.8, EYE_HEIGHT - 0.1, doorMeta.centerZ),
    };
  }
  const side = playerState.pos.z - doorMeta.centerZ >= 0 ? -1 : 1;
  return {
    enterPos: new THREE.Vector3(doorMeta.centerX, EYE_HEIGHT, doorMeta.centerZ + side * stepDist),
    enterLook: new THREE.Vector3(doorMeta.centerX, EYE_HEIGHT - 0.1, doorMeta.centerZ + side * 2.8),
  };
}

function getStandSpotNearTarget(focusPoint, dist = 1.15) {
  let dx = playerState.pos.x - focusPoint.x;
  let dz = playerState.pos.z - focusPoint.z;
  const len = Math.hypot(dx, dz) || 1;
  dx /= len;
  dz /= len;
  const dest = new THREE.Vector3(focusPoint.x + dx * dist, EYE_HEIGHT, focusPoint.z + dz * dist);
  resolveCollisions(dest);
  return dest;
}

const furniture = buildFurniture({
  tv20,
  tv19,
  audio,
  arch,
  onTextureLoaded,
  onSit: ({ pos, lookAt, caption }) => {
    if (overheadState.active) {
      setOverheadMode(false);
      ui?.setActiveView(0, false);
    }
    if (!playerState.seated) {
      playerState.preSitPos = playerState.pos.clone();
    }
    startCameraTransition(pos, lookAt, { seated: true, dur: 0.6 });
    ui?.showCaption(caption);
  },
  onCaption: (msg) => {
    ui?.showCaption(msg);
  },
  onBinoculars: () => {
    if (overheadState.active) {
      setOverheadMode(false);
      ui?.setActiveView(2, false);
    }
    startCameraTransition(
      new THREE.Vector3(6.85, 1.56, -7.15),
      new THREE.Vector3(5.0, 2.2, -16.0),
      { seated: false, dur: 0.65 }
    );
    playerState.targetZoom = 1.95;
    ui?.showCaption('Peering across Greenwich Village through the balcony telescope!');
  },
});
scene.add(furniture.group);

const allStaticColliders = [...arch.colliders, ...furniture.colliders];

// 14 Curated Preset Views (Hotkeys 1–9, 0 + dropdown; View 1 = Shared Hallway starting point)
const PRESET_VIEWS = [
  {
    key: '1',
    label: 'Shared Hallway · Doors 19 & 20',
    pos: new THREE.Vector3(0.0, EYE_HEIGHT, 2.25),
    lookAt: new THREE.Vector3(0.0, 1.25, -1.6),
  },
  {
    key: '2',
    label: 'Apt 20 · Living room',
    pos: new THREE.Vector3(6.2, EYE_HEIGHT, 0.72),
    lookAt: new THREE.Vector3(3.6, 1.25, -1.8),
  },
  {
    key: '3',
    label: 'Apt 20 · Kitchen & dining',
    pos: new THREE.Vector3(4.2, EYE_HEIGHT, -0.45),
    lookAt: new THREE.Vector3(1.85, 1.15, -2.35),
  },
  {
    key: '4',
    label: 'Apt 20 · Window & balcony',
    pos: new THREE.Vector3(5.85, EYE_HEIGHT, -2.65),
    lookAt: new THREE.Vector3(6.45, 1.35, -6.5),
  },
  {
    key: '5',
    label: 'Apt 20 · Secret closet & bath',
    pos: new THREE.Vector3(4.45, EYE_HEIGHT, -4.65),
    lookAt: new THREE.Vector3(4.25, 1.25, -7.2),
  },
  {
    key: '6',
    label: 'Both Apartments · Dollhouse',
    overhead: true,
  },
  {
    key: '7',
    label: 'Apt 19 · Living room & recliners',
    pos: new THREE.Vector3(-4.95, EYE_HEIGHT, -0.65),
    lookAt: new THREE.Vector3(-7.45, 1.05, 1.15),
  },
  {
    key: '8',
    label: 'Apt 19 · Foosball & kitchenette',
    pos: new THREE.Vector3(-2.45, EYE_HEIGHT, 0.05),
    lookAt: new THREE.Vector3(-2.45, 1.05, 1.75),
  },
  {
    key: '9',
    label: "Apt 19 · Chandler's bedroom",
    pos: new THREE.Vector3(-8.95, EYE_HEIGHT, 0.15),
    lookAt: new THREE.Vector3(-10.5, 1.05, 0.45),
  },
  {
    key: '0',
    label: "Apt 19 · Joey's bedroom",
    pos: new THREE.Vector3(-8.85, EYE_HEIGHT, 3.25),
    lookAt: new THREE.Vector3(-10.6, 1.05, 4.15),
  },
  {
    key: '',
    label: "Apt 20 · Monica's bedroom",
    pos: new THREE.Vector3(8.35, EYE_HEIGHT, -3.75),
    lookAt: new THREE.Vector3(10.0, 1.05, -4.45),
  },
  {
    key: '',
    label: "Apt 20 · Rachel's bedroom",
    pos: new THREE.Vector3(8.35, EYE_HEIGHT, 0.25),
    lookAt: new THREE.Vector3(10.35, 1.05, 0.05),
  },
  {
    key: '',
    label: 'Apt 20 · From the sofa',
    pos: new THREE.Vector3(5.26, 1.15, -1.35),
    lookAt: new THREE.Vector3(7.48, 1.15, -1.65),
    seated: true,
  },
  {
    key: '',
    label: 'Apt 19 · Bathroom',
    pos: new THREE.Vector3(-4.55, EYE_HEIGHT, -3.25),
    lookAt: new THREE.Vector3(-3.6, 1.15, -4.55),
  },
];

function setOverheadMode(enabled) {
  overheadState.active = enabled;
  for (const m of arch.ceilingMeshes) m.visible = !enabled;
  for (const m of arch.southCutawayMeshes) m.visible = !enabled;
  for (const m of arch.sunbeamMeshes) m.visible = !enabled && !isEvening;

  if (enabled) {
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock?.();
    }
    floorHoverRing.visible = false;
    scene.background = new THREE.Color('#211d26');
    scene.fog = null;
    arch.exteriorGroup.visible = false;
    activeCamera = orthoCamera;
    updateOrthoCamera();
  } else {
    arch.exteriorGroup.visible = true;
    scene.fog = isEvening ? eveningFog : dayFog;
    activeCamera = walkCamera;
  }
  renderPass.camera = activeCamera;
  gtaoPass.enabled = ultraGraphics && !enabled;
  markShadowsDirty();
  needsRender = true;
}

function setQualityMode(ultra) {
  ultraGraphics = ultra;
  gtaoPass.enabled = ultra && !overheadState.active;
  bloomPass.enabled = ultra;
  living20Fill.castShadow = ultra;
  living19Fill.castShadow = ultra;
  ui?.setQualityMode(ultra);
  markShadowsDirty();
  needsRender = true;
}

function updateOrthoCamera() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const halfH = 8.4 / overheadState.zoom;
  const halfW = halfH * aspect;
  orthoCamera.left = -halfW;
  orthoCamera.right = halfW;
  orthoCamera.top = halfH;
  orthoCamera.bottom = -halfH;
  orthoCamera.updateProjectionMatrix();

  const r = overheadState.dist;
  const cosP = Math.cos(overheadState.pitch);
  orthoCamera.position.set(
    overheadState.target.x + Math.sin(overheadState.yaw) * cosP * r,
    overheadState.target.y + Math.sin(overheadState.pitch) * r,
    overheadState.target.z + Math.cos(overheadState.yaw) * cosP * r
  );
  orthoCamera.lookAt(overheadState.target);
}

function detectLocationZone(pos) {
  if (overheadState.active) return 'dollhouse';
  if (pos.x >= -1.0 && pos.x <= 1.0) return 'hallway';
  if (pos.x < -1.0) return 'apt19';
  return 'apt20';
}

let lastZone = '';
function syncZoneBadge() {
  const z = detectLocationZone(playerState.pos);
  if (z !== lastZone) {
    lastZone = z;
    ui?.setLocationZone(z);
  }
}

function dismissPopoverAndBeacon() {
  ui?.hideActionPopover();
  if (!playerState.transition) floorDestBeacon.visible = false;
}

function selectView(idx, { immediate = false } = {}) {
  const preset = PRESET_VIEWS[idx];
  if (!preset) return;
  dismissPopoverAndBeacon();
  floorDestBeacon.visible = false;
  if (preset.overhead) {
    setOverheadMode(true);
    ui.setActiveView(idx, true);
    syncZoneBadge();
    return;
  }
  setOverheadMode(false);
  playerState.targetZoom = 1.0;
  playerState.velX = 0;
  playerState.velZ = 0;
  playerState.preSitPos = null;
  if (immediate) {
    const { yaw, pitch } = computeYawPitch(preset.pos, preset.lookAt);
    playerState.pos.copy(preset.pos);
    playerState.yaw = yaw;
    playerState.targetYaw = yaw;
    playerState.pitch = pitch;
    playerState.targetPitch = pitch;
    playerState.zoom = 1.0;
    playerState.seated = Boolean(preset.seated);
    playerState.transition = null;
    needsRender = true;
  } else {
    startCameraTransition(preset.pos, preset.lookAt, {
      seated: Boolean(preset.seated),
      dur: 0.55,
    });
  }
  ui.setActiveView(idx, false);
  syncZoneBadge();
}

function applyLightingMode(evening) {
  isEvening = evening;
  arch.updateSkyCanvas(evening);
  scene.fog = overheadState.active ? null : evening ? eveningFog : dayFog;
  for (const m of arch.sunbeamMeshes) m.visible = !evening && !overheadState.active;
  if (evening) {
    hemiLight.color.set('#a8a4cf');
    hemiLight.groundColor.set('#261c2e');
    hemiLight.intensity = 0.28;
    sunLight.color.set('#6d89d6');
    sunLight.intensity = 0.44;
    for (const mat of arch.exteriorWindowLights) mat.emissiveIntensity = 1.45;
    for (const rl of roomLights) rl.light.intensity = rl.evening;
    for (const wa of windowAreaLights) {
      wa.light.intensity = wa.evening;
      wa.light.color.set(wa.eveCol);
    }
  } else {
    hemiLight.color.set('#fff2e0');
    hemiLight.groundColor.set('#3d3042');
    hemiLight.intensity = 0.56;
    sunLight.color.set('#ffe0b5');
    sunLight.intensity = 2.25;
    for (const mat of arch.exteriorWindowLights) mat.emissiveIntensity = 0.45;
    for (const rl of roomLights) rl.light.intensity = rl.day;
    for (const wa of windowAreaLights) {
      wa.light.intensity = wa.day;
      wa.light.color.set(wa.dayCol);
    }
  }
  ui.setLightingMode(evening);
  markShadowsDirty();
  needsRender = true;
}

function toggleFpsLook() {
  if (welcomeActive || overheadState.active) return;
  if (document.pointerLockElement === canvas) {
    document.exitPointerLock?.();
  } else {
    canvas.requestPointerLock?.();
  }
}

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  ui?.setFpsLookActive(locked);
  if (locked) {
    dragMode = null;
    canvas.classList.remove('is-dragging');
    ui?.showCaption('Free Look active — move mouse to look, press Esc to release cursor.');
    hoverDirty = true;
    aimDirty = true;
  }
  needsRender = true;
});

ui = createUI({
  views: PRESET_VIEWS,
  onSelectView: (idx) => selectView(idx),
  onEnterFromWelcome: () => {
    welcomeActive = false;
    ui.dismissWelcome();
    audio.unlock();
    audio.playWelcomeStrum();
    selectView(0, { immediate: true });
    ui.showCaption('Welcome to the 5th floor! Click Door 19 (left) or Door 20 (right) to head inside.');
  },
  onToggleLighting: () => {
    applyLightingMode(!isEvening);
    audio.playSwitch();
    ui.showCaption(isEvening ? 'Cozy Greenwich Village evening lighting.' : 'Warm golden afternoon daylight.');
  },
  onToggleFpsLook: () => toggleFpsLook(),
  onToggleQuality: () => {
    setQualityMode(!ultraGraphics);
    audio.playSwitch();
    ui.showCaption(ultraGraphics ? 'Ultra PBR + GTAO + Bloom lighting enabled.' : 'Fast lighting mode enabled.');
  },
  onUploadTvMedia: (files) => {
    const c1 = tv20.loadMediaFiles(files);
    const c2 = tv19.loadMediaFiles(files);
    if (c1 > 0 || c2 > 0) {
      furniture.syncTvGlow();
      audio.playTvClick();
      ui.showCaption(`Loaded custom media onto both Apartment 19 & 20 TVs!`);
      needsRender = true;
    }
  },
  onToggleAudio: () => {
    audio.unlock();
    ui.setMuted(audio.toggleMute());
  },
  onResetView: () => selectView(0),
  onInteractCrosshair: () => triggerInteractable(aimTarget),
  onReturnWalkthrough: () => selectView(0),
});

// Initialize default Hallway pose
setQualityMode(true);
selectView(0, { immediate: true });

// ==================== INTERACTION & HOVER RAYCASTING ====================
const raycaster = new THREE.Raycaster();
const allHitMeshes = furniture.interactables.flatMap((it) => it.hitMeshes).filter(Boolean);
const rayTargets = [...allHitMeshes, ...arch.occluderMeshes];
const walkableFloorSet = new Set(arch.walkableFloorMeshes);
const floorRayTargets = [...arch.walkableFloorMeshes, ...arch.occluderMeshes];
let hoveredTarget = null;
let aimTarget = null;
const pointerNdc = new THREE.Vector2(-99, -99);
let pointerClientX = 0;
let pointerClientY = 0;
let pointerOnCanvas = false;
let hoverDirty = false;
let aimDirty = true;
let lastHoverCheck = 0;

function getZoneDisplayName(pt) {
  if (pt.x >= -1.0 && pt.x <= 1.0) return 'Shared Hallway';
  if (pt.x < -1.0) {
    if (pt.x < -8.4) return pt.z < 2.2 ? "Chandler's Bedroom" : "Joey's Bedroom";
    if (pt.z < -2.7 && pt.x > -5.5) return 'Apt 19 Bathroom';
    return "Chandler & Joey's (Apt 19)";
  }
  if (pt.x > 7.8) return pt.z < -1.6 ? "Monica's Bedroom" : "Rachel's Bedroom";
  if (pt.z < -5.6 && pt.x > 5.0) return 'Apt 20 Balcony';
  if (pt.z < -3.6 && pt.x < 3.85) return 'Apt 20 Bathroom';
  return "Monica & Rachel's (Apt 20)";
}

function raycastWalkableFloor(ndc) {
  raycaster.setFromCamera(ndc, activeCamera);
  const targets = overheadState.active ? arch.walkableFloorMeshes : floorRayTargets;
  const hits = raycaster.intersectObjects(targets, false);
  const maxD = overheadState.active ? 55 : 16;
  for (const hit of hits) {
    if (!hit.object?.visible) continue;
    if (hit.distance > maxD) break;
    if (walkableFloorSet.has(hit.object)) return hit;
    return null; // Solid wall occluder blocked the ray before reaching any floor
  }
  return null;
}

function setHighlight(target, on) {
  if (!target) return;
  for (const m of target.highlightMeshes) {
    if (!m?.material?.emissive) continue;
    if (on) {
      if (m.userData._origEmissive === undefined) {
        m.userData._origEmissive = m.material.emissive.getHex();
        m.userData._origEmissiveInt = m.material.emissiveIntensity ?? 1;
      }
      m.material.emissive.setHex(0x6b5324);
      m.material.emissiveIntensity = Math.max(m.userData._origEmissiveInt, 0.44);
    } else if (m.userData._origEmissive !== undefined) {
      m.material.emissive.setHex(m.userData._origEmissive);
      m.material.emissiveIntensity = m.userData._origEmissiveInt;
    }
  }
}

function findInteractableFromHits(hits, maxDist = Infinity) {
  for (const hit of hits) {
    if (!hit.object?.visible) continue;
    if (hit.distance > maxDist) break;
    const obj = hit.object?.userData?.interactable;
    if (obj) return obj;
    // Solid wall occluder blocked the ray before reaching any interactable
    return null;
  }
  return null;
}

function updateHoverRaycast() {
  if (welcomeActive || !pointerOnCanvas || dragMode !== null || document.pointerLockElement === canvas) {
    if (floorHoverRing.visible) {
      floorHoverRing.visible = false;
      needsRender = true;
    }
    if (hoveredTarget) {
      setHighlight(hoveredTarget, false);
      hoveredTarget = null;
      canvas.style.cursor = dragMode !== null ? 'grabbing' : 'grab';
      ui.setHoverTarget(null);
      needsRender = true;
    } else if (dragMode !== null) {
      ui.setHoverTarget(null);
    }
    return;
  }

  raycaster.setFromCamera(pointerNdc, activeCamera);
  const hits = raycaster.intersectObjects(overheadState.active ? allHitMeshes : rayTargets, false);
  const maxD = overheadState.active ? 55 : 6.5;
  const hitTarget = findInteractableFromHits(hits, maxD);

  if (hitTarget !== hoveredTarget) {
    setHighlight(hoveredTarget, false);
    hoveredTarget = hitTarget;
    setHighlight(hoveredTarget, true);
    needsRender = true;
  }

  if (hoveredTarget) {
    if (floorHoverRing.visible) {
      floorHoverRing.visible = false;
      needsRender = true;
    }
    canvas.style.cursor = 'pointer';
    ui.setHoverTarget(hoveredTarget, pointerClientX, pointerClientY);
  } else {
    ui.setHoverTarget(null);
    const floorHit = raycastWalkableFloor(pointerNdc);
    if (floorHit) {
      floorHoverRing.position.set(floorHit.point.x, 0.016, floorHit.point.z);
      floorHoverRing.visible = true;
      canvas.style.cursor = 'pointer';
      needsRender = true;
    } else {
      if (floorHoverRing.visible) {
        floorHoverRing.visible = false;
        needsRender = true;
      }
      canvas.style.cursor = 'grab';
    }
  }
}

function updateAimRaycast() {
  if (welcomeActive || overheadState.active) {
    if (aimTarget) {
      aimTarget = null;
      ui.setAimTarget(null);
    }
    return;
  }
  raycaster.setFromCamera(new THREE.Vector2(0, 0), walkCamera);
  const hits = raycaster.intersectObjects(rayTargets, false);
  const hitTarget = findInteractableFromHits(hits, 3.6);
  if (hitTarget !== aimTarget) {
    aimTarget = hitTarget;
    ui.setAimTarget(aimTarget);
  }
}

function triggerInteractable(target) {
  if (!target) return;
  audio.unlock();
  target.onInteract();
  needsRender = true;
  hoverDirty = true;
  aimDirty = true;
}

// ==================== INPUT HANDLING (LAYOUT-INDEPENDENT e.code + SMOOTH DAMPING) ====================
const heldCodes = new Set();
let dragMode = null; // 'look' | 'orbit' | 'pan' | null
let lastX = 0;
let lastY = 0;
let dragTravel = 0;

function clearTransientInput() {
  heldCodes.clear();
  dragMode = null;
  canvas.classList.remove('is-dragging');
}

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  if (welcomeActive) return;
  audio.unlock();
  ui.closeViewsMenu();

  if (document.pointerLockElement === canvas && e.button === 0) {
    if (aimTarget) triggerInteractable(aimTarget);
    return;
  }

  if (overheadState.active) {
    if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) dragMode = 'pan';
    else if (e.button === 0) dragMode = 'orbit';
    else return;
  } else if (e.button === 0 || e.button === 2 || e.button === 1) {
    dragMode = 'look';
  } else {
    return;
  }

  lastX = e.clientX;
  lastY = e.clientY;
  dragTravel = 0;
  canvas.setPointerCapture?.(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (welcomeActive) return;
  pointerOnCanvas = true;
  pointerClientX = e.clientX;
  pointerClientY = e.clientY;
  pointerNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);

  if (document.pointerLockElement === canvas && !overheadState.active) {
    playerState.transition = null;
    playerState.targetYaw -= e.movementX * 0.0022;
    playerState.targetPitch = THREE.MathUtils.clamp(playerState.targetPitch - e.movementY * 0.0022, -1.22, 1.22);
    needsRender = true;
    return;
  }

  if (dragMode !== null) {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    dragTravel += Math.hypot(dx, dy);
    lastX = e.clientX;
    lastY = e.clientY;

    if (dragTravel >= 4) {
      dismissPopoverAndBeacon();
      canvas.classList.add('is-dragging');
      playerState.transition = null;
      if (hoveredTarget) {
        setHighlight(hoveredTarget, false);
        hoveredTarget = null;
      }
      if (floorHoverRing.visible) floorHoverRing.visible = false;
      ui.setHoverTarget(null);
    }

    if (dragMode === 'orbit') {
      overheadState.targetYaw -= dx * 0.0065;
      overheadState.targetPitch = THREE.MathUtils.clamp(overheadState.targetPitch + dy * 0.006, 0.25, 1.48);
    } else if (dragMode === 'pan') {
      const panScale = 0.018 / Math.max(0.55, overheadState.zoom);
      const cosY = Math.cos(overheadState.yaw);
      const sinY = Math.sin(overheadState.yaw);
      overheadState.targetFocus.x = THREE.MathUtils.clamp(
        overheadState.targetFocus.x - (dx * cosY + dy * sinY) * panScale,
        -12.0,
        12.0
      );
      overheadState.targetFocus.z = THREE.MathUtils.clamp(
        overheadState.targetFocus.z + (dx * sinY - dy * cosY) * panScale,
        -8.0,
        6.0
      );
    } else {
      // Natural FPS-consistent drag look
      playerState.targetYaw -= dx * 0.0034;
      playerState.targetPitch = THREE.MathUtils.clamp(playerState.targetPitch - dy * 0.0028, -1.18, 1.18);
    }
    needsRender = true;
    return;
  }

  hoverDirty = true;
});

function showContextPopoverForTarget(target, clientX, clientY) {
  const actions = [];
  if (target.doorMeta) {
    const dm = target.doorMeta;
    const isOpen = dm.isOpen();
    const { enterPos, enterLook } = getDoorEnterTarget(dm);
    if (!isOpen) {
      actions.push({
        label: 'Open & Enter',
        primary: true,
        onSelect: () => {
          audio.unlock();
          dm.setOpen(true);
          if (overheadState.active) {
            setOverheadMode(false);
            ui.setActiveView(0, false);
            playerState.pos.copy(enterPos);
            const { yaw, pitch } = computeYawPitch(enterPos, enterLook);
            playerState.yaw = yaw;
            playerState.targetYaw = yaw;
            playerState.pitch = pitch;
            playerState.targetPitch = pitch;
            syncZoneBadge();
          } else {
            walkToPoint(enterPos, enterLook);
          }
        },
      });
      actions.push({
        label: 'Open door',
        onSelect: () => {
          audio.unlock();
          dm.setOpen(true);
          needsRender = true;
        },
      });
    } else {
      actions.push({
        label: 'Enter through door',
        primary: true,
        onSelect: () => {
          if (overheadState.active) {
            setOverheadMode(false);
            ui.setActiveView(0, false);
            playerState.pos.copy(enterPos);
            const { yaw, pitch } = computeYawPitch(enterPos, enterLook);
            playerState.yaw = yaw;
            playerState.targetYaw = yaw;
            playerState.pitch = pitch;
            playerState.targetPitch = pitch;
            syncZoneBadge();
          } else {
            walkToPoint(enterPos, enterLook);
          }
        },
      });
      actions.push({
        label: 'Close door',
        onSelect: () => {
          audio.unlock();
          dm.setOpen(false);
          needsRender = true;
        },
      });
    }
    ui.showActionPopover({
      title: target.name,
      subtitle: isOpen ? 'Door is open' : 'Door is closed',
      x: clientX,
      y: clientY,
      actions,
    });
    return;
  }

  const dist = playerState.pos.distanceTo(target.focusPoint);
  const actLabel = target.getActionLabel();
  if (overheadState.active) {
    actions.push({
      label: actLabel,
      primary: true,
      onSelect: () => triggerInteractable(target),
    });
    actions.push({
      label: 'Walk here in 3D',
      onSelect: () => {
        const spot = getStandSpotNearTarget(target.focusPoint, 1.25);
        setOverheadMode(false);
        ui.setActiveView(0, false);
        playerState.pos.copy(spot);
        const { yaw, pitch } = computeYawPitch(spot, target.focusPoint);
        playerState.yaw = yaw;
        playerState.targetYaw = yaw;
        playerState.pitch = pitch;
        playerState.targetPitch = pitch;
        syncZoneBadge();
        needsRender = true;
      },
    });
  } else if (!target.isSeat && dist > 2.5) {
    actions.push({
      label: `Walk closer & ${actLabel}`,
      primary: true,
      onSelect: () => {
        const spot = getStandSpotNearTarget(target.focusPoint, 1.15);
        walkToPoint(spot, target.focusPoint, {
          onArrive: () => triggerInteractable(target),
        });
      },
    });
    actions.push({
      label: `${actLabel} from here`,
      onSelect: () => triggerInteractable(target),
    });
    actions.push({
      label: 'Just walk closer',
      onSelect: () => {
        const spot = getStandSpotNearTarget(target.focusPoint, 1.15);
        walkToPoint(spot, target.focusPoint);
      },
    });
  } else {
    actions.push({
      label: actLabel,
      primary: true,
      onSelect: () => triggerInteractable(target),
    });
  }

  ui.showActionPopover({
    title: target.name,
    subtitle: overheadState.active ? 'Dollhouse view' : `${dist.toFixed(1)}m away`,
    x: clientX,
    y: clientY,
    actions,
  });
}

function handlePointerEnd(e) {
  if (dragMode === null) return;
  const wasPanOrLookClick = e.type === 'pointerup' && e.button === 0 && dragTravel < 8;
  dragMode = null;
  canvas.classList.remove('is-dragging');
  if (canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);

  if (wasPanOrLookClick) {
    pointerNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, activeCamera);
    const hits = raycaster.intersectObjects(overheadState.active ? allHitMeshes : rayTargets, false);
    const maxD = overheadState.active ? 55 : 6.5;
    const target = findInteractableFromHits(hits, maxD);
    if (target) {
      floorDestBeacon.visible = false;
      showContextPopoverForTarget(target, e.clientX, e.clientY);
    } else {
      const fHit = raycastWalkableFloor(pointerNdc);
      if (fHit) {
        const pt = fHit.point;
        const zoneName = getZoneDisplayName(pt);
        floorDestBeacon.position.set(pt.x, 0.018, pt.z);
        floorDestBeacon.visible = true;
        needsRender = true;

        if (overheadState.active) {
          ui.showActionPopover({
            title: zoneName,
            subtitle: 'Click to step inside',
            x: e.clientX,
            y: e.clientY,
            actions: [
              {
                label: 'Enter here',
                primary: true,
                onSelect: () => {
                  const dest = new THREE.Vector3(pt.x, EYE_HEIGHT, pt.z);
                  resolveCollisions(dest);
                  setOverheadMode(false);
                  ui.setActiveView(0, false);
                  playerState.pos.copy(dest);
                  playerState.pitch = -0.06;
                  playerState.targetPitch = -0.06;
                  floorDestBeacon.visible = false;
                  syncZoneBadge();
                  needsRender = true;
                },
              },
            ],
          });
        } else {
          const dist = Math.hypot(pt.x - playerState.pos.x, pt.z - playerState.pos.z);
          ui.showActionPopover({
            title: zoneName,
            subtitle: `Floor · ${dist.toFixed(1)}m away`,
            x: e.clientX,
            y: e.clientY,
            actions: [
              {
                label: 'Go here',
                primary: true,
                onSelect: () => walkToPoint(pt),
              },
            ],
          });
        }
      } else {
        dismissPopoverAndBeacon();
      }
    }
  }
  hoverDirty = true;
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);

canvas.addEventListener('pointerleave', () => {
  pointerOnCanvas = false;
  hoverDirty = true;
});

canvas.addEventListener('dblclick', (e) => {
  if (welcomeActive || overheadState.active || document.pointerLockElement === canvas) return;
  pointerNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, activeCamera);
  const hits = raycaster.intersectObjects(rayTargets, false);
  if (findInteractableFromHits(hits, 6.5)) return;

  const fHit = raycastWalkableFloor(pointerNdc);
  if (fHit) {
    dismissPopoverAndBeacon();
    walkToPoint(fHit.point);
  }
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (welcomeActive) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? -0.11 : 0.11;
    if (overheadState.active) {
      overheadState.targetZoom = THREE.MathUtils.clamp(overheadState.targetZoom + factor, 0.55, 3.2);
    } else {
      playerState.targetZoom = THREE.MathUtils.clamp(playerState.targetZoom + factor, 0.85, 2.4);
    }
    needsRender = true;
  },
  { passive: false }
);

const NAV_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Space',
  'ShiftLeft',
  'ShiftRight',
]);

window.addEventListener('keydown', (e) => {
  if (welcomeActive) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const code = e.code;

  if (code === 'KeyE') {
    const target = document.pointerLockElement === canvas ? aimTarget : hoveredTarget || aimTarget;
    if (target) triggerInteractable(target);
    return;
  }
  if (code === 'KeyL') {
    toggleFpsLook();
    return;
  }
  if (code === 'KeyU') {
    setQualityMode(!ultraGraphics);
    audio.playSwitch();
    ui.showCaption(ultraGraphics ? 'Ultra PBR + GTAO + Bloom lighting enabled.' : 'Fast lighting mode enabled.');
    return;
  }
  if (code === 'KeyT') {
    applyLightingMode(!isEvening);
    audio.playSwitch();
    return;
  }
  if (code === 'KeyM') {
    audio.unlock();
    ui.setMuted(audio.toggleMute());
    return;
  }
  if (code === 'KeyG') {
    document.getElementById('tv-file-input')?.click();
    return;
  }
  if (code === 'KeyR' || code === 'Home') {
    selectView(0);
    return;
  }
  if (code === 'KeyH') {
    ui.setHudHidden(!ui.isHudHidden());
    return;
  }
  if (code === 'Escape') {
    if (ui.isPopoverOpen()) {
      dismissPopoverAndBeacon();
      needsRender = true;
      return;
    }
    if (ui.isHudHidden()) {
      ui.setHudHidden(false);
      return;
    }
  }
  if (code === 'KeyF') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
    return;
  }

  if (code.startsWith('Digit')) {
    const digit = code.slice(5);
    const presetIdx = PRESET_VIEWS.findIndex((v) => v.key && v.key === digit);
    if (presetIdx !== -1) {
      selectView(presetIdx);
      return;
    }
  }

  if (NAV_CODES.has(code)) {
    dismissPopoverAndBeacon();
    if (code.startsWith('Arrow') || code === 'PageUp' || code === 'PageDown' || code === 'Space') {
      e.preventDefault();
    }
    heldCodes.add(code);
  }
});

window.addEventListener('keyup', (e) => heldCodes.delete(e.code));
window.addEventListener('blur', clearTransientInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTransientInput();
});

window.addEventListener('resize', () => {
  updateRendererSize();
  const w = window.innerWidth;
  const h = Math.max(1, window.innerHeight);
  walkCamera.aspect = w / h;
  walkCamera.updateProjectionMatrix();
  composer.setPixelRatio(computeDpr(w, h));
  composer.setSize(w, h);
  if (overheadState.active) updateOrthoCamera();
  needsRender = true;
});

// ==================== WALKING & COLLISION ====================
const PLAYER_RADIUS = 0.17;

function resolveCollisions(pos) {
  pos.x = THREE.MathUtils.clamp(pos.x, -11.55, 11.35);
  pos.z = THREE.MathUtils.clamp(pos.z, -8.25, 5.45);

  for (const b of allStaticColliders) pushOutBox(pos, b);
  for (const dc of furniture.dynamicColliders) {
    if (dc.active) pushOutBox(pos, dc.box);
  }
}

function pushOutBox(pos, b) {
  const closestX = THREE.MathUtils.clamp(pos.x, b.minX, b.maxX);
  const closestZ = THREE.MathUtils.clamp(pos.z, b.minZ, b.maxZ);
  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
    if (distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const push = PLAYER_RADIUS - dist;
      pos.x += (dx / dist) * push;
      pos.z += (dz / dist) * push;
    } else {
      const left = Math.abs(pos.x - b.minX);
      const right = Math.abs(b.maxX - pos.x);
      const top = Math.abs(pos.z - b.minZ);
      const bot = Math.abs(b.maxZ - pos.z);
      const minPen = Math.min(left, right, top, bot);
      if (minPen === left) pos.x = b.minX - PLAYER_RADIUS;
      else if (minPen === right) pos.x = b.maxX + PLAYER_RADIUS;
      else if (minPen === top) pos.z = b.minZ - PLAYER_RADIUS;
      else pos.z = b.maxZ + PLAYER_RADIUS;
    }
  }
}

function stepWalk(dt, elapsed) {
  if (welcomeActive) {
    // Gentle hallway sway looking toward Door 19, Door 20, and the stairwell
    walkCamera.position.set(Math.sin(elapsed * 0.26) * 0.08, EYE_HEIGHT, 2.25);
    walkCamera.rotation.set(-0.09, Math.sin(elapsed * 0.2) * 0.04, 0, 'YXZ');
    return true;
  }
  if (overheadState.active) return false;

  let moved = false;

  if (playerState.transition) {
    const tr = playerState.transition;
    tr.t = Math.min(1, tr.t + dt / tr.dur);
    const ease = 1 - Math.pow(1 - tr.t, 3);
    playerState.pos.lerpVectors(tr.fromPos, tr.toPos, ease);
    playerState.yaw = tr.fromYaw + shortestAngleDiff(tr.fromYaw, tr.toYaw) * ease;
    playerState.pitch = THREE.MathUtils.lerp(tr.fromPitch, tr.toPitch, ease);
    playerState.targetYaw = playerState.yaw;
    playerState.targetPitch = playerState.pitch;
    if (tr.t >= 1) {
      playerState.seated = tr.seatedAfter;
      const arriveCb = tr.onArrive;
      playerState.transition = null;
      arriveCb?.();
    }
    moved = true;
  }

  const lookSpeed = 1.9;
  if (heldCodes.has('ArrowLeft')) {
    playerState.transition = null;
    playerState.targetYaw += lookSpeed * dt;
  }
  if (heldCodes.has('ArrowRight')) {
    playerState.transition = null;
    playerState.targetYaw -= lookSpeed * dt;
  }
  if (heldCodes.has('PageUp')) {
    playerState.transition = null;
    playerState.targetPitch = THREE.MathUtils.clamp(playerState.targetPitch + lookSpeed * 0.7 * dt, -1.18, 1.18);
  }
  if (heldCodes.has('PageDown')) {
    playerState.transition = null;
    playerState.targetPitch = THREE.MathUtils.clamp(playerState.targetPitch - lookSpeed * 0.7 * dt, -1.18, 1.18);
  }

  // Smooth exponential look damping
  if (!playerState.transition) {
    const lookAlpha = 1 - Math.exp(-24 * dt);
    const yawDiff = shortestAngleDiff(playerState.yaw, playerState.targetYaw);
    const pitchDiff = playerState.targetPitch - playerState.pitch;
    if (Math.abs(yawDiff) > 1e-4) {
      playerState.yaw += yawDiff * lookAlpha;
      moved = true;
    } else if (yawDiff !== 0) {
      playerState.yaw = playerState.targetYaw;
    }
    if (Math.abs(pitchDiff) > 1e-4) {
      playerState.pitch += pitchDiff * lookAlpha;
      moved = true;
    } else if (pitchDiff !== 0) {
      playerState.pitch = playerState.targetPitch;
    }
  }

  let fwdInput = 0;
  let rightInput = 0;
  if (heldCodes.has('KeyW') || heldCodes.has('ArrowUp')) fwdInput += 1;
  if (heldCodes.has('KeyS') || heldCodes.has('ArrowDown')) fwdInput -= 1;
  if (heldCodes.has('KeyD')) rightInput += 1;
  if (heldCodes.has('KeyA')) rightInput -= 1;

  if (Math.abs(ui.stickInput.x) > 0.08 || Math.abs(ui.stickInput.y) > 0.08) {
    rightInput += ui.stickInput.x;
    fwdInput -= ui.stickInput.y;
  }

  const fwdX = -Math.sin(playerState.yaw);
  const fwdZ = -Math.cos(playerState.yaw);
  const rightX = Math.cos(playerState.yaw);
  const rightZ = -Math.sin(playerState.yaw);

  let desVX = 0;
  let desVZ = 0;
  if (Math.abs(fwdInput) > 0.01 || Math.abs(rightInput) > 0.01) {
    playerState.transition = null;
    if (playerState.seated) {
      playerState.seated = false;
      if (playerState.preSitPos && playerState.preSitPos.distanceTo(playerState.pos) <= 2.2) {
        playerState.pos.x = playerState.preSitPos.x;
        playerState.pos.z = playerState.preSitPos.z;
      } else {
        playerState.pos.x += fwdX * 0.45;
        playerState.pos.z += fwdZ * 0.45;
      }
      playerState.preSitPos = null;
      playerState.pos.y = EYE_HEIGHT;
      resolveCollisions(playerState.pos);
    }

    const len = Math.hypot(fwdInput, rightInput);
    const nf = fwdInput / Math.max(1, len);
    const nr = rightInput / Math.max(1, len);
    const speed = heldCodes.has('ShiftLeft') || heldCodes.has('ShiftRight') ? 3.5 : 2.15;
    desVX = (fwdX * nf + rightX * nr) * speed;
    desVZ = (fwdZ * nf + rightZ * nr) * speed;
  }

  const accelAlpha = 1 - Math.exp(-15 * dt);
  playerState.velX += (desVX - playerState.velX) * accelAlpha;
  playerState.velZ += (desVZ - playerState.velZ) * accelAlpha;

  if (Math.hypot(playerState.velX, playerState.velZ) > 0.006) {
    const stepX = playerState.velX * dt;
    const stepZ = playerState.velZ * dt;
    for (let s = 0; s < 4; s++) {
      playerState.pos.x += stepX / 4;
      playerState.pos.z += stepZ / 4;
      resolveCollisions(playerState.pos);
    }
    moved = true;
  } else {
    playerState.velX = 0;
    playerState.velZ = 0;
  }

  if (!playerState.transition && !playerState.seated) {
    playerState.pos.y = EYE_HEIGHT;
  }

  walkCamera.position.copy(playerState.pos);
  walkCamera.rotation.set(playerState.pitch, playerState.yaw, 0, 'YXZ');

  if (Math.abs(playerState.zoom - playerState.targetZoom) > 0.002) {
    playerState.zoom = THREE.MathUtils.lerp(playerState.zoom, playerState.targetZoom, Math.min(1, dt * 12));
    moved = true;
  }
  const targetFov = WALK_FOV / playerState.zoom;
  if (Math.abs(walkCamera.fov - targetFov) > 0.03) {
    walkCamera.fov = targetFov;
    walkCamera.updateProjectionMatrix();
    moved = true;
  }

  if (moved) syncZoneBadge();
  return moved;
}

function stepOverhead(dt) {
  if (!overheadState.active) return false;
  let moved = false;

  let panRight = 0;
  let panFwd = 0;
  if (heldCodes.has('KeyD') || heldCodes.has('ArrowRight')) panRight += 1;
  if (heldCodes.has('KeyA') || heldCodes.has('ArrowLeft')) panRight -= 1;
  if (heldCodes.has('KeyW') || heldCodes.has('ArrowUp')) panFwd += 1;
  if (heldCodes.has('KeyS') || heldCodes.has('ArrowDown')) panFwd -= 1;

  if (panRight !== 0 || panFwd !== 0) {
    const panSpeed = (7.5 / Math.max(0.6, overheadState.zoom)) * dt;
    const cosY = Math.cos(overheadState.yaw);
    const sinY = Math.sin(overheadState.yaw);
    const rightX = cosY;
    const rightZ = -sinY;
    const fwdX = -sinY;
    const fwdZ = -cosY;
    overheadState.targetFocus.x = THREE.MathUtils.clamp(
      overheadState.targetFocus.x + (rightX * panRight + fwdX * panFwd) * panSpeed,
      -12.0,
      12.0
    );
    overheadState.targetFocus.z = THREE.MathUtils.clamp(
      overheadState.targetFocus.z + (rightZ * panRight + fwdZ * panFwd) * panSpeed,
      -8.0,
      6.0
    );
  }

  const damp = 1 - Math.exp(-16 * dt);
  if (
    Math.abs(overheadState.yaw - overheadState.targetYaw) > 1e-4 ||
    Math.abs(overheadState.pitch - overheadState.targetPitch) > 1e-4 ||
    Math.abs(overheadState.zoom - overheadState.targetZoom) > 1e-4 ||
    overheadState.target.distanceTo(overheadState.targetFocus) > 1e-3
  ) {
    overheadState.yaw += (overheadState.targetYaw - overheadState.yaw) * damp;
    overheadState.pitch += (overheadState.targetPitch - overheadState.pitch) * damp;
    overheadState.zoom += (overheadState.targetZoom - overheadState.zoom) * damp;
    overheadState.target.lerp(overheadState.targetFocus, damp);
    updateOrthoCamera();
    moved = true;
  }
  return moved;
}

// ==================== MAIN RENDER LOOP ====================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) * 0.001);
  lastTime = now;
  const elapsed = now * 0.001;

  const walkMoved = stepWalk(dt, elapsed);
  const overheadMoved = stepOverhead(dt);
  if (walkMoved || overheadMoved) {
    needsRender = true;
    aimDirty = true;
    hoverDirty = true;
  }
  if (tv20.update(dt, elapsed)) needsRender = true;
  if (tv19.update(dt, elapsed)) needsRender = true;

  let anyFurnitureMoved = false;
  for (const fn of furniture.updaters) {
    if (fn(dt, elapsed)) {
      anyFurnitureMoved = true;
      needsRender = true;
    }
  }
  if (anyFurnitureMoved) {
    markShadowsDirty();
  } else if (wasFurnitureMoving) {
    markShadowsDirty();
    needsRender = true;
  }
  wasFurnitureMoving = anyFurnitureMoved;

  // Proximity-gated Reflector mirrors for both bathrooms
  const p = playerState.pos;
  if (furniture.bathMirrors.apt20) {
    furniture.bathMirrors.apt20.visible =
      !overheadState.active && p.x > 1.5 && p.x < 4.8 && p.z < -3.0 && p.z > -6.5;
  }
  if (furniture.bathMirrors.apt19) {
    furniture.bathMirrors.apt19.visible =
      !overheadState.active && p.x < -2.4 && p.x > -5.8 && p.z < -2.0 && p.z > -5.6;
  }

  if (!playerState.transition && !ui?.isPopoverOpen() && floorDestBeacon.visible) {
    floorDestBeacon.visible = false;
    needsRender = true;
  }

  if (floorDestBeacon.visible) {
    if (playerState.transition) {
      const pulse = 1 + Math.sin(elapsed * 5.0) * 0.14;
      floorDestBeacon.scale.set(pulse, 1, pulse);
      needsRender = true;
    } else if (floorDestBeacon.scale.x !== 1 || floorDestBeacon.scale.z !== 1) {
      floorDestBeacon.scale.set(1, 1, 1);
      needsRender = true;
    }
  }

  if (hoverDirty && (now - lastHoverCheck >= 32 || walkMoved || overheadMoved)) {
    updateHoverRaycast();
    hoverDirty = false;
    lastHoverCheck = now;
  }

  if (needsRender) {
    if (aimDirty) {
      updateAimRaycast();
      aimDirty = false;
    }
    if (shadowDirty && (!anyFurnitureMoved || now - lastShadowBake >= 120)) {
      renderer.shadowMap.needsUpdate = true;
      shadowDirty = false;
      lastShadowBake = now;
    }
    if (ultraGraphics) composer.render();
    else renderer.render(scene, activeCamera);
    needsRender = false;
  }
}

composer.render();
requestAnimationFrame(animate);
