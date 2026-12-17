import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createMicrowavePanelTexture,
  createMicrowaveMeshTexture,
  createStoveBackguardTexture,
  createFoosballPitchTexture,
  createUtensilCrockTexture,
  createSodaCanTexture,
} from './textures.js?v=3';

function makeBox(w, h, d, mat, parent, x = 0, y = 0, z = 0, castShadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeRounded(w, h, d, radius, segments, mat, parent, x = 0, y = 0, z = 0, castShadow = true) {
  const r = Math.min(radius, w * 0.42, h * 0.42, d * 0.42);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, segments, r), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// 1. Detailed Countertop Microwave (hollow illuminated cavity, spinning turntable + pizza slice, RF mesh glass, handle, LED keypad)
export function buildDetailedMicrowave({
  group,
  x,
  y,
  z,
  mats,
  updaters,
  registerInteractable,
  audio,
  onCaption,
}) {
  const mwGroup = new THREE.Group();
  mwGroup.position.set(x, y, z);
  group.add(mwGroup);

  const darkCharcoal = new THREE.MeshStandardMaterial({ color: '#1d1f24', roughness: 0.34, metalness: 0.25 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#151618', roughness: 0.88 });
  const cavityMat = new THREE.MeshStandardMaterial({
    color: '#dfe3e6',
    emissive: new THREE.Color('#ffbe66'),
    emissiveIntensity: 0,
    roughness: 0.38,
  });

  // 4 rubber feet lifting chassis onto countertop (y=0..0.012)
  for (const [fx, fz] of [
    [-0.19, -0.12],
    [0.19, -0.12],
    [-0.19, 0.12],
    [0.19, 0.12],
  ]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.012, 10), rubberMat);
    foot.position.set(fx, 0.006, fz);
    mwGroup.add(foot);
  }

  // Outer Chassis (W=0.48 [-0.24..0.24], H=0.268 [0.012..0.28], D=0.31 [-0.155..0.155])
  // True hollow cavity on left 71% (X: -0.22..0.10, Y: 0.032..0.256, Z: -0.135..0.145)
  const botWall = makeBox(0.48, 0.02, 0.31, mats.creamMetal, mwGroup, 0, 0.022, 0);
  const topWall = makeBox(0.48, 0.024, 0.31, mats.creamMetal, mwGroup, 0, 0.268, 0);
  const backWall = makeBox(0.48, 0.24, 0.022, mats.creamMetal, mwGroup, 0, 0.144, -0.144);
  const leftWall = makeBox(0.022, 0.24, 0.31, mats.creamMetal, mwGroup, -0.229, 0.144, 0);
  // Solid right housing for electronics bay (X: 0.10..0.24)
  const rightBay = makeBox(0.14, 0.24, 0.31, mats.creamMetal, mwGroup, 0.17, 0.144, 0);

  // Ventilation louvers along left exterior side & rear exhaust
  for (let i = 0; i < 6; i++) {
    makeBox(0.006, 0.01, 0.14, darkCharcoal, mwGroup, -0.241, 0.075 + i * 0.024, -0.02, false);
    makeBox(0.18, 0.01, 0.006, darkCharcoal, mwGroup, -0.06, 0.075 + i * 0.024, -0.156, false);
  }

  // Hollow interior enamel walls
  makeBox(0.31, 0.008, 0.26, cavityMat, mwGroup, -0.06, 0.036, 0.0, false); // floor
  makeBox(0.31, 0.008, 0.26, cavityMat, mwGroup, -0.06, 0.252, 0.0, false); // ceiling
  makeBox(0.31, 0.214, 0.008, cavityMat, mwGroup, -0.06, 0.144, -0.13, false); // back
  makeBox(0.008, 0.214, 0.26, cavityMat, mwGroup, -0.214, 0.144, 0.0, false); // left
  makeBox(0.008, 0.214, 0.26, cavityMat, mwGroup, 0.096, 0.144, 0.0, false); // right

  // Waveguide cover & overhead emissive light strip
  makeBox(0.006, 0.07, 0.08, new THREE.MeshStandardMaterial({ color: '#b7b2a6', roughness: 0.7 }), mwGroup, 0.092, 0.16, 0.02, false);
  const lampStripMat = new THREE.MeshStandardMaterial({
    color: '#ffe3a6',
    emissive: '#ffae42',
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  makeBox(0.12, 0.006, 0.036, lampStripMat, mwGroup, -0.06, 0.246, 0.02, false);

  // Rotating glass turntable + paper plate + pepperoni pizza slice inside cavity
  const turntable = new THREE.Group();
  turntable.userData.dynamic = true;
  turntable.position.set(-0.06, 0.042, 0.0);
  mwGroup.add(turntable);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.012, 12), darkCharcoal);
  hub.position.y = 0.006;
  const glassPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.102, 0.008, 22),
    new THREE.MeshPhysicalMaterial({ color: '#cde0dc', transparent: true, opacity: 0.62, roughness: 0.12 })
  );
  glassPlate.position.y = 0.016;
  const paperPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.076, 0.006, 20),
    new THREE.MeshStandardMaterial({ color: '#f5f1e8', roughness: 0.75 })
  );
  paperPlate.position.y = 0.022;

  // Triangular pizza slice (crust + melted cheese + 3 pepperoni slices)
  const sliceShape = new THREE.Shape();
  sliceShape.moveTo(0, 0.056);
  sliceShape.lineTo(-0.044, -0.044);
  sliceShape.lineTo(0.044, -0.044);
  sliceShape.closePath();
  const cheeseGeo = new THREE.ExtrudeGeometry(sliceShape, { depth: 0.009, bevelEnabled: false });
  cheeseGeo.rotateX(Math.PI / 2);
  const cheeseSlice = new THREE.Mesh(cheeseGeo, new THREE.MeshStandardMaterial({ color: '#f0c654', roughness: 0.45 }));
  cheeseSlice.position.set(0, 0.036, 0.005);
  const crustRim = makeRounded(0.092, 0.016, 0.018, 0.006, 2, new THREE.MeshStandardMaterial({ color: '#c4833e', roughness: 0.78 }), turntable, 0, 0.034, -0.04, false);
  const pepMat = new THREE.MeshStandardMaterial({ color: '#9c241b', roughness: 0.4 });
  for (const [px, pz] of [
    [-0.014, -0.016],
    [0.016, -0.012],
    [0.0, 0.018],
  ]) {
    const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.004, 10), pepMat);
    pep.position.set(px, 0.037, pz);
    turntable.add(pep);
  }
  turntable.add(hub, glassPlate, paperPlate, cheeseSlice, crustRim);

  // Framed Glass Door (X: -0.236..0.096, front face Z = +0.155..+0.172)
  const doorOuterT = makeBox(0.332, 0.022, 0.018, mats.creamMetal, mwGroup, -0.07, 0.258, 0.16);
  const doorOuterB = makeBox(0.332, 0.022, 0.018, mats.creamMetal, mwGroup, -0.07, 0.026, 0.16);
  const doorOuterL = makeBox(0.024, 0.254, 0.018, mats.creamMetal, mwGroup, -0.224, 0.142, 0.16);
  const doorOuterR = makeBox(0.028, 0.254, 0.018, mats.creamMetal, mwGroup, 0.082, 0.142, 0.16);
  // Subtle dark shadow reveal between door & right control panel
  makeBox(0.006, 0.25, 0.012, darkCharcoal, mwGroup, 0.099, 0.142, 0.158, false);

  // 4 mitered dark charcoal window bezel strips framing real open glass window
  const bezT = makeBox(0.28, 0.016, 0.008, darkCharcoal, mwGroup, -0.072, 0.239, 0.167, false);
  const bezB = makeBox(0.28, 0.016, 0.008, darkCharcoal, mwGroup, -0.072, 0.045, 0.167, false);
  const bezL = makeBox(0.018, 0.21, 0.008, darkCharcoal, mwGroup, -0.203, 0.142, 0.167, false);
  const bezR = makeBox(0.018, 0.21, 0.008, darkCharcoal, mwGroup, 0.059, 0.142, 0.167, false);

  // Transparent perforated RF-shielding glass window so turntable + pizza slice are clearly visible
  const meshGlassMat = new THREE.MeshStandardMaterial({
    map: createMicrowaveMeshTexture(),
    transparent: true,
    roughness: 0.12,
    metalness: 0.15,
    depthWrite: false,
  });
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.244, 0.178), meshGlassMat);
  doorGlass.position.set(-0.072, 0.142, 0.164);
  mwGroup.add(doorGlass);

  // Sculpted matte-black pull handle with chrome standoffs + left hinges
  const handleBar = makeRounded(0.018, 0.17, 0.016, 0.005, 2, darkCharcoal, mwGroup, 0.082, 0.142, 0.194);
  for (const hy of [0.078, 0.206]) {
    makeBox(0.016, 0.016, 0.024, mats.chrome, mwGroup, 0.082, hy, 0.178, false);
    makeBox(0.012, 0.026, 0.012, mats.chrome, mwGroup, -0.236, hy, 0.158, false);
  }

  // Right-Hand Control Panel with pre-cached timer display states (zero leaks!)
  const panelTexIdle = createMicrowavePanelTexture('12:00', false);
  const panelTex30 = createMicrowavePanelTexture('0:30', true);
  const panelTex20 = createMicrowavePanelTexture('0:20', true);
  const panelTex10 = createMicrowavePanelTexture('0:10', true);
  const panelTexEnd = createMicrowavePanelTexture('END', true);

  const panelMat = new THREE.MeshStandardMaterial({
    map: panelTexIdle,
    emissiveMap: panelTexIdle,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.45,
    roughness: 0.34,
  });
  const panelFace = new THREE.Mesh(new THREE.PlaneGeometry(0.124, 0.214), panelMat);
  panelFace.position.set(0.17, 0.162, 0.158);
  mwGroup.add(panelFace);

  // Raised 3D door-release push button bottom-right
  const releaseTrim = makeBox(0.118, 0.03, 0.01, darkCharcoal, mwGroup, 0.17, 0.036, 0.158, false);
  const releaseBtn = makeRounded(0.104, 0.022, 0.014, 0.004, 2, mats.creamMetal, mwGroup, 0.17, 0.036, 0.164);

  const mwState = { timer: 0, lastTex: panelTexIdle };
  const setPanelTex = (tex, emissiveInt) => {
    if (mwState.lastTex === tex && panelMat.emissiveIntensity === emissiveInt) return;
    mwState.lastTex = tex;
    panelMat.map = tex;
    panelMat.emissiveMap = tex;
    panelMat.emissiveIntensity = emissiveInt;
    panelMat.needsUpdate = true;
  };

  updaters.push((dt) => {
    if (mwState.timer > 0) {
      mwState.timer = Math.max(0, mwState.timer - dt);
      turntable.rotation.y += dt * 1.9;
      cavityMat.emissiveIntensity = mwState.timer > 0 ? 0.58 : 0;
      lampStripMat.emissiveIntensity = mwState.timer > 0 ? 1.8 : 0;
      if (mwState.timer > 2.0) setPanelTex(panelTex30, 0.65);
      else if (mwState.timer > 1.2) setPanelTex(panelTex20, 0.65);
      else if (mwState.timer > 0.45) setPanelTex(panelTex10, 0.65);
      else if (mwState.timer > 0) setPanelTex(panelTexEnd, 0.65);
      else {
        cavityMat.emissiveIntensity = 0;
        lampStripMat.emissiveIntensity = 0;
        setPanelTex(panelTexIdle, 0.45);
      }
      return true;
    }
    return false;
  });

  registerInteractable({
    id: 'apt19-microwave',
    name: 'Kitchenette Microwave',
    getActionLabel: () => 'Heat leftover pizza',
    hitMeshes: [
      topWall,
      botWall,
      backWall,
      leftWall,
      rightBay,
      doorOuterT,
      doorOuterB,
      doorOuterL,
      doorOuterR,
      bezT,
      bezB,
      bezL,
      bezR,
      doorGlass,
      handleBar,
      panelFace,
      releaseTrim,
      releaseBtn,
    ],
    focusPoint: new THREE.Vector3(x, y + 0.14, z),
    onInteract: () => {
      mwState.timer = 2.8;
      audio.playMicrowave();
      onCaption('Ding! Reheated a fresh slice of pepperoni pizza.');
    },
  });
}

// 2. Detailed Gas Range / Vintage Stove (4 grates, drip bowls, brass burners, optional center griddle, raised backguard, control dials, oven drawer + oven door)
export function buildDetailedStove({
  group,
  colliders,
  x,
  y,
  z,
  rotY = 0,
  variant = 'apt19',
  mats,
  withOvenDoor = false,
  updaters = null,
  registerInteractable = null,
  audio = null,
  onCaption = null,
}) {
  const sg = new THREE.Group();
  sg.position.set(x, y, z);
  sg.rotation.y = rotY;
  group.add(sg);

  colliders.push({ minX: x - 0.36, maxX: x + 0.36, minZ: z - 0.36, maxZ: z + 0.36 });

  const bodyMat = mats.creamMetal;
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.46, metalness: 0.38 });
  const burnerMat = new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.38, metalness: 0.65 });

  // Main side walls + back + cooktop + recessed front interior
  makeBox(0.05, 0.88, 0.62, bodyMat, sg, -0.325, 0.44, 0);
  makeBox(0.05, 0.88, 0.62, bodyMat, sg, 0.325, 0.44, 0);
  makeBox(0.7, 0.88, 0.06, bodyMat, sg, 0, 0.44, -0.28);
  makeBox(0.6, 0.08, 0.56, darkMetal, sg, 0, 0.04, 0); // plinth & oven floor
  makeBox(0.7, 0.12, 0.62, bodyMat, sg, 0, 0.82, 0); // upper manifold box

  // Cooktop deck
  makeRounded(0.72, 0.036, 0.64, 0.012, 2, darkMetal, sg, 0, 0.898, 0);

  // Raised vintage backguard + printed manifold strip + chrome top rail
  makeRounded(0.7, 0.22, 0.08, 0.012, 2, bodyMat, sg, 0, 1.01, -0.27);
  makeBox(0.708, 0.02, 0.084, mats.chrome, sg, 0, 1.12, -0.27);
  const backFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.16),
    new THREE.MeshStandardMaterial({ map: createStoveBackguardTexture(variant), roughness: 0.32, metalness: 0.18 })
  );
  backFace.position.set(0, 1.015, -0.228);
  sg.add(backFace);

  // 4 Burners + drip bowls + spider grates
  const bxOffsets = variant === 'apt19' ? [-0.21, 0.21] : [-0.17, 0.17];
  const bzOffsets = [-0.14, 0.14];
  for (const bx of bxOffsets) {
    for (const bz of bzOffsets) {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.008, 16), mats.chrome);
      bowl.position.set(bx, 0.917, bz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.016, 14), burnerMat);
      cap.position.set(bx, 0.922, bz);
      sg.add(bowl, cap);
      // Spider grate frame + crossbars
      makeBox(0.21, 0.012, 0.016, darkMetal, sg, bx, 0.93, bz - 0.098, false);
      makeBox(0.21, 0.012, 0.016, darkMetal, sg, bx, 0.93, bz + 0.098, false);
      makeBox(0.016, 0.012, 0.21, darkMetal, sg, bx - 0.098, 0.93, bz, false);
      makeBox(0.016, 0.012, 0.21, darkMetal, sg, bx + 0.098, 0.93, bz, false);
      makeBox(0.2, 0.01, 0.014, darkMetal, sg, bx, 0.93, bz, false);
      makeBox(0.014, 0.01, 0.2, darkMetal, sg, bx, 0.93, bz, false);
    }
  }
  if (variant === 'apt19') {
    // Canon vintage brushed-steel center griddle plate!
    makeRounded(0.18, 0.018, 0.44, 0.006, 2, mats.chrome, sg, 0, 0.926, 0);
    makeBox(0.16, 0.008, 0.4, burnerMat, sg, 0, 0.935, 0, false);
  }

  // Front control manifold strip with 5 chrome bezels & cylindrical knobs
  makeBox(0.68, 0.09, 0.02, bodyMat, sg, 0, 0.825, 0.302);
  for (let i = 0; i < 5; i++) {
    const kx = -0.24 + i * 0.12;
    const bez = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 12), mats.chrome);
    bez.rotation.x = Math.PI / 2;
    bez.position.set(kx, 0.825, 0.314);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.022, 12), darkMetal);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, 0.825, 0.326);
    sg.add(bez, knob);
  }

  // Lower Broiler / Storage Drawer (Y: 0.05..0.21) with reveal seam & tubular chrome pull
  makeBox(0.62, 0.14, 0.024, bodyMat, sg, 0, 0.12, 0.302);
  makeBox(0.628, 0.008, 0.012, darkMetal, sg, 0, 0.194, 0.304, false);
  const drawerBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 10), mats.chrome);
  drawerBar.rotation.z = Math.PI / 2;
  drawerBar.position.set(0, 0.155, 0.338);
  sg.add(drawerBar);
  for (const hx of [-0.19, 0.19]) makeBox(0.012, 0.014, 0.026, mats.chrome, sg, hx, 0.155, 0.322, false);

  // Interior Oven Cavity (dark enamel walls, chrome rack, cookies if Apt 20)
  const innerOvenMat = new THREE.MeshStandardMaterial({
    color: '#25262a',
    emissive: '#ff5511',
    emissiveIntensity: 0,
    roughness: 0.65,
  });
  makeBox(0.58, 0.54, 0.02, innerOvenMat, sg, 0, 0.47, -0.24, false);
  makeBox(0.56, 0.012, 0.46, mats.chrome, sg, 0, 0.41, 0.01, false); // wire rack

  const hitList = [];
  if (withOvenDoor && updaters && registerInteractable) {
    const cookieTray = makeBox(0.4, 0.016, 0.32, mats.chrome, sg, 0, 0.425, 0.02, false);
    const cookieMat = new THREE.MeshStandardMaterial({ color: '#bd7d40', roughness: 0.78 });
    const chipMat = new THREE.MeshStandardMaterial({ color: '#2b180e', roughness: 0.6 });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const cx = -0.12 + c * 0.12;
        const cz = -0.06 + r * 0.14;
        const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.016, 12), cookieMat);
        ck.position.set(cx, 0.44, cz);
        sg.add(ck);
        for (const [dx, dz] of [[-0.014, 0.01], [0.015, -0.008], [0, -0.018]]) {
          const ch = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), chipMat);
          ch.position.set(cx + dx, 0.449, cz + dz);
          sg.add(ch);
        }
      }
    }
    hitList.push(cookieTray);
  }

  // Oven Door Assembly (4-piece frame around dark glass window + tubular chrome handle)
  const ovenPivot = new THREE.Group();
  ovenPivot.userData.dynamic = true;
  ovenPivot.position.set(0, 0.21, 0.3);
  sg.add(ovenPivot);

  const doorTrim = [
    makeBox(0.62, 0.09, 0.028, bodyMat, ovenPivot, 0, 0.505, 0),
    makeBox(0.62, 0.09, 0.028, bodyMat, ovenPivot, 0, 0.045, 0),
    makeBox(0.09, 0.55, 0.028, bodyMat, ovenPivot, -0.265, 0.275, 0),
    makeBox(0.09, 0.55, 0.028, bodyMat, ovenPivot, 0.265, 0.275, 0),
  ];
  const ovenGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.37, 0.012),
    new THREE.MeshPhysicalMaterial({ color: '#14171c', transparent: true, opacity: 0.78, roughness: 0.12, metalness: 0.2 })
  );
  ovenGlass.position.set(0, 0.275, 0.005);
  const ovenHandleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 10), mats.chrome);
  ovenHandleBar.rotation.z = Math.PI / 2;
  ovenHandleBar.position.set(0, 0.505, 0.044);
  ovenPivot.add(ovenGlass, ovenHandleBar);
  for (const hx of [-0.21, 0.21]) makeBox(0.014, 0.016, 0.03, mats.chrome, ovenPivot, hx, 0.505, 0.026, false);

  if (withOvenDoor && updaters && registerInteractable) {
    const ovenState = { open: false, angle: 0 };
    updaters.push((dt) => {
      const target = ovenState.open ? 1.28 : 0;
      const diff = target - ovenState.angle;
      if (Math.abs(diff) > 0.003) {
        ovenState.angle += diff * Math.min(1, dt * 8);
        ovenPivot.rotation.x = ovenState.angle;
        innerOvenMat.emissiveIntensity = ovenState.open ? 0.22 : 0;
        return true;
      }
      ovenPivot.rotation.x = target;
      return false;
    });
    registerInteractable({
      id: 'apt20-oven',
      name: 'Kitchen Oven',
      getActionLabel: () => (ovenState.open ? 'Close oven' : 'Check baking cookies'),
      hitMeshes: [...doorTrim, ovenGlass, ovenHandleBar, ...hitList],
      focusPoint: new THREE.Vector3(x, y + 0.48, z),
      onInteract: () => {
        ovenState.open = !ovenState.open;
        audio?.playDoor(ovenState.open);
        onCaption?.(
          ovenState.open
            ? "Nestlé Toulouse's secret chocolate chip cookies are baking!"
            : 'Closed the oven door.'
        );
      },
    });
  }
}

// 3. Detailed Teal Enamel Whistling Kettle
export function buildDetailedKettle({ group, x, y, z, mats, updaters, registerInteractable, audio, onCaption }) {
  const burnerGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.048, 0.085, 18),
    new THREE.MeshBasicMaterial({ color: '#ff5511', transparent: true, opacity: 0 })
  );
  burnerGlow.rotation.x = -Math.PI / 2;
  burnerGlow.position.set(x, y + 0.006, z);
  group.add(burnerGlow);

  const kg = new THREE.Group();
  kg.position.set(x, y, z);
  group.add(kg);

  const tealMat = new THREE.MeshStandardMaterial({ color: '#479496', roughness: 0.22, metalness: 0.42 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.105, 0.125, 20), tealMat);
  body.position.y = 0.065;
  const chromeRim = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.014, 20), mats.chrome);
  chromeRim.position.y = 0.007;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.022, 18), mats.chrome);
  lid.position.y = 0.132;
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), mats.black);
  lidKnob.position.y = 0.15;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.011, 8, 18, Math.PI), mats.black);
  handle.position.y = 0.135;
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.095, 12), mats.chrome);
  spout.position.set(0.09, 0.105, 0);
  spout.rotation.z = -0.68;
  const whistleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 12), mats.chrome);
  whistleCap.position.set(0.12, 0.142, 0);
  whistleCap.rotation.z = -0.68;
  kg.add(body, chromeRim, lid, lidKnob, handle, spout, whistleCap);

  const kettleSteam = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
    );
    p.userData.dynamic = true;
    p.position.set(x + 0.12, y + 0.16, z);
    group.add(p);
    kettleSteam.push({ mesh: p, phase: i * 0.25 });
  }

  const kettleState = { boiling: false };
  updaters.push((dt, elapsed) => {
    if (!kettleState.boiling) {
      for (const p of kettleSteam) p.mesh.material.opacity = 0;
      return false;
    }
    for (const p of kettleSteam) {
      const prog = (elapsed * 0.9 + p.phase) % 1;
      p.mesh.position.y = y + 0.16 + prog * 0.38;
      p.mesh.scale.setScalar(0.55 + prog);
      p.mesh.material.opacity = Math.sin(prog * Math.PI) * 0.42;
    }
    return true;
  });

  registerInteractable({
    id: 'apt20-kettle',
    name: 'Stovetop Kettle',
    getActionLabel: () => (kettleState.boiling ? 'Turn off burner' : 'Boil tea kettle'),
    hitMeshes: [body, lid, handle, spout],
    focusPoint: new THREE.Vector3(x, y + 0.12, z),
    onInteract: () => {
      kettleState.boiling = !kettleState.boiling;
      burnerGlow.material.opacity = kettleState.boiling ? 0.9 : 0;
      if (kettleState.boiling) audio.playKettle();
      else audio.playSwitch();
      onCaption(kettleState.boiling ? 'Whistling tea kettle is heating up!' : 'Stove burner turned off.');
    },
  });
}

// 4. Detailed Recessed-Basin Kitchen or Bathroom Sink + Faucet + Hot/Cold Handles + Accessories
export function buildDetailedSink({
  parent,
  x,
  y,
  z,
  width,
  depth,
  rotY = 0,
  isDouble = false,
  style = 'kitchen',
  mats,
  hardwareMat = null,
}) {
  const sg = new THREE.Group();
  sg.position.set(x, y, z);
  sg.rotation.y = rotY;
  parent.add(sg);

  const rimMat = style === 'kitchen' ? mats.chrome : new THREE.MeshStandardMaterial({ color: '#f6f3ef', roughness: 0.18 });
  const basinMat =
    style === 'kitchen'
      ? new THREE.MeshStandardMaterial({ color: '#566068', roughness: 0.32, metalness: 0.68 })
      : new THREE.MeshStandardMaterial({ color: '#d8d5ce', roughness: 0.24 });
  const tapMat = hardwareMat || (style === 'kitchen' ? mats.chrome : mats.chrome);

  // Outer perimeter rim strips around dark recessed basin(s)
  const rimT = 0.036;
  makeBox(width, 0.022, rimT, rimMat, sg, 0, 0.011, -depth * 0.5 + rimT * 0.5, false); // back deck
  makeBox(width, 0.018, rimT, rimMat, sg, 0, 0.009, depth * 0.5 - rimT * 0.5, false); // front lip
  makeBox(rimT, 0.018, depth, rimMat, sg, -width * 0.5 + rimT * 0.5, 0.009, 0, false);
  makeBox(rimT, 0.018, depth, rimMat, sg, width * 0.5 - rimT * 0.5, 0.009, 0, false);

  const innerW = width - rimT * 2;
  const innerD = depth - rimT * 2;
  makeBox(innerW, 0.004, innerD, basinMat, sg, 0, 0.003, 0, false);

  const drainPositions = isDouble ? [-innerW * 0.25, innerW * 0.25] : [0];
  if (isDouble) {
    makeBox(0.026, 0.018, innerD, rimMat, sg, 0, 0.009, 0, false);
  }
  for (const dx of drainPositions) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 12), tapMat);
    flange.position.set(dx, 0.006, 0.01);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 10), mats.black);
    hole.position.set(dx, 0.007, 0.01);
    sg.add(flange, hole);
  }

  // Faucet deck plate, gooseneck spout & Hot/Cold handles
  const fz = -depth * 0.5 + 0.022;
  makeBox(0.16, 0.01, 0.04, tapMat, sg, 0, 0.024, fz, false);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.026, fz),
    new THREE.Vector3(0, 0.19, fz),
    new THREE.Vector3(0, 0.225, fz + 0.065),
    new THREE.Vector3(0, 0.16, fz + 0.115),
  ]);
  const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.01, 8, false), tapMat);
  sg.add(spout);

  for (const [side, col] of [
    [-1, '#c8382c'],
    [1, '#2d6fc4'],
  ]) {
    const hBase = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.022, 10), tapMat);
    hBase.position.set(side * 0.06, 0.036, fz);
    const lever = makeBox(0.036, 0.008, 0.01, tapMat, sg, side * 0.075, 0.046, fz, false);
    lever.rotation.y = side * 0.2;
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 8), new THREE.MeshStandardMaterial({ color: col }));
    dot.position.set(side * 0.06, 0.049, fz);
    sg.add(hBase, dot);
  }

  if (style === 'kitchen') {
    const soap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.026, 0.11, 10),
      new THREE.MeshPhysicalMaterial({ color: '#45a654', transparent: true, opacity: 0.85, roughness: 0.2 })
    );
    soap.position.set(-width * 0.34, 0.074, fz + 0.01);
    const pump = makeBox(0.01, 0.024, 0.026, mats.creamTrim, sg, -width * 0.34, 0.135, fz + 0.018, false);
    const sponge = makeBox(0.07, 0.018, 0.044, new THREE.MeshStandardMaterial({ color: '#e3b838', roughness: 0.88 }), sg, width * 0.32, 0.027, fz + 0.01, false);
    sg.add(soap, pump, sponge);
  } else {
    const dispenser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.028, 0.095, 12),
      new THREE.MeshStandardMaterial({ color: '#d8e3e6', roughness: 0.25 })
    );
    dispenser.position.set(-width * 0.33, 0.068, fz + 0.015);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.02, 0.075, 12),
      new THREE.MeshStandardMaterial({ color: '#7ea4b5', roughness: 0.35 })
    );
    cup.position.set(width * 0.33, 0.058, fz + 0.015);
    sg.add(dispenser, cup);
  }
}

// 5. Detailed Sculpted Porcelain Toilet (pedestal, oval bowl, seat ring, closed lid, tank, flush handle)
export function buildDetailedToilet({ group, colliders, x, y, z, rotY = 0, mats }) {
  const tg = new THREE.Group();
  tg.position.set(x, y, z);
  tg.rotation.y = rotY;
  group.add(tg);
  colliders.push({ minX: x - 0.28, maxX: x + 0.28, minZ: z - 0.28, maxZ: z + 0.28 });

  const porc = new THREE.MeshStandardMaterial({ color: '#f6f3ef', roughness: 0.16 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 16), porc);
  ped.scale.set(0.85, 1, 1.15);
  ped.position.set(0, 0.12, 0.05);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.16, 18), porc);
  bowl.scale.set(0.9, 1, 1.15);
  bowl.position.set(0, 0.3, 0.07);
  const seatRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.024, 8, 20), porc);
  seatRing.rotation.x = Math.PI / 2;
  seatRing.scale.set(0.9, 1.16, 1);
  seatRing.position.set(0, 0.39, 0.07);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.165, 0.024, 18), porc);
  lid.scale.set(0.9, 1, 1.14);
  lid.position.set(0, 0.415, 0.07);

  // Rear tank + overhanging tank lid + side chrome flush lever
  makeRounded(0.4, 0.36, 0.18, 0.03, 2, porc, tg, 0, 0.56, -0.17);
  makeRounded(0.43, 0.034, 0.205, 0.012, 2, porc, tg, 0, 0.75, -0.17);
  makeBox(0.016, 0.016, 0.055, mats.chrome, tg, -0.208, 0.67, -0.12, false);

  tg.add(ped, bowl, seatRing, lid);
}

// 6. Detailed 1990s CRT Television + Recessed Bezel + Status LEDs + VCR Deck
export function buildDetailedCRTAndVCR({
  group,
  x,
  y,
  z,
  rotY = 0,
  screenW = 0.54,
  screenH = 0.38,
  tvController,
  mats,
  id,
  name,
  registerInteractable,
  audio,
  onCaption,
  glowPos,
}) {
  const tg = new THREE.Group();
  tg.position.set(x, y, z);
  tg.rotation.y = rotY;
  group.add(tg);

  const cabMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.42, metalness: 0.22 });
  const bezelMat = new THREE.MeshStandardMaterial({ color: '#272a30', roughness: 0.38 });

  // Stepped CRT housing: front monitor frame + tapered rear tube enclosure
  const frontCab = makeRounded(screenW + 0.12, screenH + 0.12, 0.22, 0.025, 2, cabMat, tg, 0, 0, 0.04);
  makeRounded(screenW * 0.76, screenH * 0.78, 0.18, 0.03, 2, cabMat, tg, 0, 0, -0.12);

  // 4 mitered bezel strips framing the CRT glass
  const bz = 0.151;
  makeBox(screenW + 0.06, 0.032, 0.016, bezelMat, tg, 0, screenH * 0.5 + 0.016, bz, false);
  makeBox(screenW + 0.06, 0.046, 0.016, bezelMat, tg, 0, -screenH * 0.5 - 0.022, bz, false);
  makeBox(0.03, screenH, 0.016, bezelMat, tg, -screenW * 0.5 - 0.015, 0, bz, false);
  makeBox(0.03, screenH, 0.016, bezelMat, tg, screenW * 0.5 + 0.015, 0, bz, false);

  // Speaker grille slots & front control buttons/RCA jacks under screen
  for (let s = 0; s < 4; s++) {
    makeBox(0.11, 0.004, 0.006, mats.black, tg, -screenW * 0.32, -screenH * 0.5 - 0.012 - s * 0.009, bz + 0.006, false);
    makeBox(0.11, 0.004, 0.006, mats.black, tg, screenW * 0.32, -screenH * 0.5 - 0.012 - s * 0.009, bz + 0.006, false);
  }
  const ledMat = new THREE.MeshStandardMaterial({
    color: '#ff2b2b',
    emissive: '#ff2b2b',
    emissiveIntensity: 0.7,
  });
  const powerLed = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), ledMat);
  powerLed.position.set(-0.08, -screenH * 0.5 - 0.024, bz + 0.008);
  tg.add(powerLed);
  for (let b = 0; b < 4; b++) {
    makeBox(0.016, 0.01, 0.008, mats.chrome, tg, -0.035 + b * 0.026, -screenH * 0.5 - 0.024, bz + 0.006, false);
  }
  for (const [rx, rCol] of [[0.085, '#e8c438'], [0.105, '#e8e8e8'], [0.125, '#c83428']]) {
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.006, 8), new THREE.MeshStandardMaterial({ color: rCol }));
    jack.rotation.x = Math.PI / 2;
    jack.position.set(rx, -screenH * 0.5 - 0.024, bz + 0.006);
    tg.add(jack);
  }

  // CRT Screen Plane
  const screenMat = new THREE.MeshStandardMaterial({
    map: tvController.texture,
    emissiveMap: tvController.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.08,
    roughness: 0.14,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
  screen.position.set(0, 0.006, 0.153);
  tg.add(screen);

  // Sleek 90s VHS VCR Deck sitting flush directly beneath the CRT (y = -screenH*0.5 - 0.085 if sitting on shelf? Wait: let's check TV Y!)
  // Wait: in Apt 20 TV center is y=0.88 on shelf top 0.62 -> bottom is at 0.88 - (0.38+0.12)/2 = 0.63!
  // In Apt 19 TV center is y=0.98 on shelf top 0.70 -> bottom is at 0.98 - (0.40+0.12)/2 = 0.72!
  // So let's place the VCR on top of the CRT (top = +screenH*0.5 + 0.06) so it NEVER sinks into the wooden shelf below!
  const vcrY = screenH * 0.5 + 0.086;
  const vcrBox = makeRounded(0.42, 0.056, 0.24, 0.008, 2, cabMat, tg, 0, vcrY, 0.02);
  makeBox(0.16, 0.022, 0.008, mats.black, tg, -0.09, vcrY + 0.004, 0.14, false); // cassette door
  makeBox(0.09, 0.018, 0.008, new THREE.MeshStandardMaterial({ color: '#0d1a14', emissive: '#38e89e', emissiveIntensity: 0.65 }), tg, 0.07, vcrY + 0.004, 0.14, false); // VCR green display
  for (let i = 0; i < 3; i++) makeBox(0.016, 0.008, 0.008, mats.chrome, tg, 0.14 + i * 0.022, vcrY - 0.008, 0.14, false);

  const tvGlow = new THREE.PointLight('#90b8ff', 0, 4.2, 1.8);
  tvGlow.position.copy(glowPos);
  group.add(tvGlow);

  const syncGlow = () => {
    const on = tvController.isOn();
    screenMat.emissiveIntensity = on ? 0.95 : 0.08;
    tvGlow.intensity = on ? 1.05 : 0;
    ledMat.color.set(on ? '#4eff88' : '#ff2b2b');
    ledMat.emissive.set(on ? '#4eff88' : '#ff2b2b');
  };

  registerInteractable({
    id,
    name,
    getActionLabel: () => (tvController.isOn() ? `Change channel (${tvController.getChannelLabel()})` : 'Turn on TV'),
    hitMeshes: [frontCab, screen, vcrBox],
    highlightMeshes: [frontCab],
    focusPoint: new THREE.Vector3(x, y, z),
    maxDist: 4.5,
    onInteract: () => {
      const label = tvController.cycleChannel();
      syncGlow();
      audio.playTvClick();
      onCaption(tvController.isOn() ? `${name} tuned to: ${label}` : `${name} turned off.`);
    },
  });

  return { syncGlow };
}

// 7. Detailed Drip Coffee Maker (warming plate, reservoir gauge, brew head, glass carafe + handle + coffee liquid, 2 mugs)
export function buildDetailedCoffeeMaker({ group, x, y, z, mats, updaters, registerInteractable, audio, onCaption }) {
  const cg = new THREE.Group();
  cg.position.set(x, y, z);
  group.add(cg);

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.36, metalness: 0.18 });
  const basePlate = makeRounded(0.2, 0.032, 0.24, 0.01, 2, bodyMat, cg, 0, 0.016, 0);
  const resTower = makeRounded(0.18, 0.3, 0.1, 0.014, 2, bodyMat, cg, 0, 0.18, -0.068);
  const brewHead = makeRounded(0.19, 0.072, 0.22, 0.014, 2, bodyMat, cg, 0, 0.295, 0.01);

  // Translucent water level gauge strip on side of reservoir
  makeBox(
    0.01,
    0.18,
    0.026,
    new THREE.MeshPhysicalMaterial({ color: '#b4dae6', transparent: true, opacity: 0.55, roughness: 0.1 }),
    cg,
    0.092,
    0.18,
    -0.068,
    false
  );
  // Metallic hot-plate disc
  const hotPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.07, 0.008, 16), mats.chrome);
  hotPlate.position.set(0, 0.036, 0.055);
  cg.add(hotPlate);

  // Transparent glass carafe + dark coffee liquid inside + black lid + C-handle
  const carafe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.066, 0.125, 16),
    new THREE.MeshPhysicalMaterial({ color: '#d8e6ea', transparent: true, opacity: 0.42, roughness: 0.08 })
  );
  carafe.position.set(0, 0.104, 0.055);
  const coffeeLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.062, 0.072, 14),
    new THREE.MeshStandardMaterial({ color: '#26140b', roughness: 0.18 })
  );
  coffeeLiquid.position.set(0, 0.08, 0.055);
  const carafeLid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.016, 16), bodyMat);
  carafeLid.position.set(0, 0.172, 0.055);
  const carafeHandle = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 14, Math.PI), bodyMat);
  carafeHandle.rotation.y = Math.PI / 2;
  carafeHandle.rotation.z = -Math.PI / 2;
  carafeHandle.position.set(0.06, 0.11, 0.055);
  cg.add(carafe, coffeeLiquid, carafeLid, carafeHandle);

  // Power switch + green brew LED
  const cmLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#442222', emissive: '#000000' })
  );
  cmLed.position.set(0.06, 0.02, 0.122);
  cg.add(cmLed);

  // Two ceramic mugs beside coffee maker
  for (const [mx, col] of [[0.2, '#489a9c'], [0.3, '#d98c3e']]) {
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.08, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 }));
    mug.position.set(mx, 0.04, 0.06);
    const mH = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12, Math.PI), new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 }));
    mH.rotation.z = -Math.PI / 2;
    mH.position.set(mx + 0.032, 0.042, 0.06);
    cg.add(mug, mH);
  }

  const coffeeState = { brewing: false };
  const coffeeSteam = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
    );
    p.userData.dynamic = true;
    p.position.set(x, y + 0.25, z + 0.055);
    group.add(p);
    coffeeSteam.push({ mesh: p, phase: i * 0.25 });
  }
  updaters.push((dt, elapsed) => {
    if (!coffeeState.brewing) {
      for (const p of coffeeSteam) p.mesh.material.opacity = 0;
      return false;
    }
    for (const p of coffeeSteam) {
      const prog = (elapsed * 0.78 + p.phase) % 1;
      p.mesh.position.y = y + 0.24 + prog * 0.32;
      p.mesh.material.opacity = Math.sin(prog * Math.PI) * 0.42;
    }
    return true;
  });

  registerInteractable({
    id: 'apt20-coffee',
    name: 'Kitchen Coffee Maker',
    getActionLabel: () => (coffeeState.brewing ? 'Turn off coffee' : 'Brew fresh coffee'),
    hitMeshes: [basePlate, resTower, brewHead, carafe, carafeLid],
    focusPoint: new THREE.Vector3(x, y + 0.16, z),
    onInteract: () => {
      coffeeState.brewing = !coffeeState.brewing;
      cmLed.material.emissive.set(coffeeState.brewing ? '#4ef57a' : '#000000');
      cmLed.material.emissiveIntensity = coffeeState.brewing ? 1.4 : 0;
      audio.playCoffeeBrew();
      onCaption(coffeeState.brewing ? 'Brewing a fresh pot — Central Perk style!' : 'Coffee pot switched off.');
    },
  });
}

// 8. Detailed Vinyl Turntable (walnut plinth, isolation feet, aluminum platter, vinyl + label, gimbal S-tonearm, propped acrylic dust cover)
export function buildDetailedTurntable({ group, x, y, z, mats, updaters, registerInteractable, audio, onCaption }) {
  const tg = new THREE.Group();
  tg.position.set(x, y, z);
  group.add(tg);

  for (const [fx, fz] of [[-0.17, -0.13], [0.17, -0.13], [-0.17, 0.13], [0.17, 0.13]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.012, 10), mats.black);
    foot.position.set(fx, 0.006, fz);
    tg.add(foot);
  }
  const plinth = makeRounded(0.4, 0.048, 0.32, 0.01, 2, mats.walnut, tg, 0, 0.034, 0);
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.132, 0.014, 26), mats.chrome);
  platter.position.set(-0.04, 0.064, 0);
  const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.006, 26), mats.black);
  vinyl.userData.dynamic = true;
  vinyl.position.set(-0.04, 0.072, 0);
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.007, 18),
    new THREE.MeshStandardMaterial({ color: '#c84232', roughness: 0.45 })
  );
  label.userData.dynamic = true;
  label.position.set(-0.04, 0.073, 0);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.018, 8), mats.chrome);
  spindle.position.set(-0.04, 0.08, 0);

  // Gimbal tonearm + S-arm + cartridge headshell + pitch fader
  const gimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.024, 12), mats.chrome);
  gimbal.position.set(0.13, 0.07, -0.09);
  const armTube = makeBox(0.006, 0.006, 0.16, mats.chrome, tg, 0.105, 0.084, -0.01, false);
  armTube.rotation.y = 0.28;
  const headshell = makeBox(0.016, 0.01, 0.028, mats.black, tg, 0.082, 0.082, 0.068, false);
  headshell.rotation.y = 0.28;
  makeBox(0.018, 0.006, 0.065, mats.chrome, tg, 0.155, 0.062, 0.09, false); // pitch fader

  // Propped-open tinted acrylic dust cover
  const dustCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.39, 0.006, 0.31),
    new THREE.MeshPhysicalMaterial({ color: '#c8d6df', transparent: true, opacity: 0.28, roughness: 0.08 })
  );
  dustCover.position.set(0, 0.145, -0.11);
  dustCover.rotation.x = -0.68;

  tg.add(platter, vinyl, label, spindle, gimbal, dustCover);

  const vinylState = { playing: false };
  updaters.push((dt) => {
    if (vinylState.playing) {
      vinyl.rotation.y += dt * 2.2;
      label.rotation.y += dt * 2.2;
      return true;
    }
    return false;
  });
  registerInteractable({
    id: 'apt20-turntable',
    name: 'Vinyl Record Player',
    getActionLabel: () => (vinylState.playing ? 'Stop music' : 'Play cozy vinyl'),
    hitMeshes: [plinth, platter, vinyl, label],
    focusPoint: new THREE.Vector3(x, y + 0.08, z),
    onInteract: () => {
      vinylState.playing = audio.toggleAcousticLoop();
      audio.playSwitch();
      onCaption(vinylState.playing ? 'Spinning a cozy Greenwich Village acoustic record.' : 'Stopped the record player.');
    },
  });
}

// 9. Detailed Foosball Table (mitered cabinet, recessed goal pockets, score beads, rubber rod grips, stylized figures w/ NO faces, cross-braced legs)
export function buildDetailedFoosball({ group, colliders, x, y, z, mats, updaters, registerInteractable, audio, onCaption }) {
  const fg = new THREE.Group();
  fg.position.set(x, y, z);
  group.add(fg);

  colliders.push({ minX: x - 0.48, maxX: x + 0.48, minZ: z - 0.78, maxZ: z + 0.78 });

  // 4 oak legs + cross-brace stretchers
  for (const [lx, lz] of [[-0.36, -0.63], [0.36, -0.63], [-0.36, 0.63], [0.36, 0.63]]) {
    makeBox(0.07, 0.64, 0.07, mats.oak, fg, lx, 0.32, lz);
    makeBox(0.08, 0.016, 0.08, mats.black, fg, lx, 0.008, lz, false);
  }
  makeBox(0.72, 0.04, 0.04, mats.walnut, fg, 0, 0.22, -0.63, false);
  makeBox(0.72, 0.04, 0.04, mats.walnut, fg, 0, 0.22, 0.63, false);

  // Recessed floor base & green playing pitch
  makeBox(0.84, 0.12, 1.42, mats.oak, fg, 0, 0.7, 0);
  const pitchMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.74, 1.3),
    new THREE.MeshStandardMaterial({ map: createFoosballPitchTexture(), roughness: 0.42 })
  );
  pitchMesh.rotation.x = -Math.PI / 2;
  pitchMesh.position.set(0, 0.764, 0);
  fg.add(pitchMesh);

  // Mitered perimeter cabinet walls rising around pitch (top at y = 0.89)
  makeBox(0.055, 0.15, 1.42, mats.walnut, fg, -0.4, 0.815, 0);
  makeBox(0.055, 0.15, 1.42, mats.walnut, fg, 0.4, 0.815, 0);
  makeBox(0.855, 0.15, 0.06, mats.walnut, fg, 0, 0.815, -0.69);
  makeBox(0.855, 0.15, 0.06, mats.walnut, fg, 0, 0.815, 0.69);

  // End goal pockets + abacus bead score counters + side ball-return cups
  for (const dir of [-1, 1]) {
    makeBox(0.24, 0.075, 0.02, mats.black, fg, 0, 0.8, dir * 0.658, false);
    makeBox(0.28, 0.012, 0.012, mats.chrome, fg, 0, 0.91, dir * 0.69, false);
    const beadCol = dir < 0 ? '#cc3f36' : '#3566ba';
    for (let b = 0; b < 5; b++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshStandardMaterial({ color: beadCol }));
      bead.position.set(-0.09 + b * 0.026, 0.91, dir * 0.69);
      fg.add(bead);
    }
  }
  makeBox(0.04, 0.06, 0.14, mats.chrome, fg, 0.43, 0.72, 0, false);

  // Midfield soccer ball
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.35 }));
  ball.position.set(0.04, 0.784, -0.02);
  fg.add(ball);

  // 6 chrome steel rods + bushings + ribbed rubber grips + stylized torso/head/boot figures (NO faces!)
  const foosRods = [];
  [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].forEach((rz, idx) => {
    const rodGroup = new THREE.Group();
    rodGroup.userData.dynamic = true;
    rodGroup.position.set(0, 0.85, rz);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1.18, 8), mats.chrome);
    rod.rotation.z = Math.PI / 2;
    rodGroup.add(rod);
    // Rubber grip handle & opposite cap
    const sideDir = idx % 2 === 0 ? -1 : 1;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 10), mats.black);
    grip.rotation.z = Math.PI / 2;
    grip.position.x = sideDir * 0.56;
    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 8), mats.black);
    endCap.rotation.z = Math.PI / 2;
    endCap.position.x = -sideDir * 0.58;
    rodGroup.add(grip, endCap);

    // Chrome rod bushings mounted on cabinet walls
    for (const bx of [-0.425, 0.425]) {
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 10), mats.chrome);
      bush.rotation.z = Math.PI / 2;
      bush.position.set(bx, 0.85, rz);
      fg.add(bush);
    }

    const pegMat = new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? '#cc3f36' : '#3566ba', roughness: 0.45 });
    for (const px of [-0.18, 0, 0.18]) {
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.052, 0.022), pegMat);
      torso.position.set(px, -0.015, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), pegMat);
      head.position.set(px, 0.022, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.028, 0.026), pegMat);
      foot.position.set(px, -0.052, 0.002);
      rodGroup.add(torso, head, foot);
    }
    fg.add(rodGroup);
    foosRods.push(rodGroup);
  });

  const foosState = { spinTimer: 0 };
  updaters.push((dt) => {
    if (foosState.spinTimer > 0) {
      foosState.spinTimer = Math.max(0, foosState.spinTimer - dt);
      foosRods.forEach((r, i) => {
        r.rotation.x += dt * (i % 2 === 0 ? 18 : -16);
      });
      return true;
    }
    return false;
  });

  registerInteractable({
    id: 'foosball',
    name: 'Foosball Table',
    getActionLabel: () => 'Spin rods & play',
    hitMeshes: [pitchMesh, ...foosRods],
    focusPoint: new THREE.Vector3(x, 0.85, z),
    onInteract: () => {
      foosState.spinTimer = 1.1;
      audio.playFoosball();
      onCaption('GOAL!! Chandler and Joey are tied 14–14 — next goal wins!');
    },
  });
}

// 10. Detailed Fridge Standoff Handles, Gasket, Hinges & Shelf Contents (Trifle / Takeout / Cans / Cartons)
export function buildDetailedFridgeHardwareAndInterior({
  group,
  pivot,
  doorCenterX,
  handleX,
  interiorX,
  interiorZ,
  variant = 'apt20',
  mats,
}) {
  // Standoffs + magnetic gasket border + top/bottom hinge pins + vintage badge on fridge pivot
  for (const hy of [1.34, 1.54, 0.68, 1.04]) {
    makeBox(0.018, 0.018, 0.036, mats.chrome, pivot, handleX, hy, 0.032, false);
  }
  makeBox(0.05, 0.016, 0.016, mats.chrome, pivot, 0, 1.69, 0.015, false); // top hinge pin
  makeBox(0.085, 0.018, 0.012, mats.chrome, pivot, doorCenterX, 1.58, 0.034, false); // vintage crest badge
  makeBox(0.71, 1.67, 0.014, mats.black, pivot, doorCenterX, 0.86, -0.028, false); // door gasket seal

  // Populate interior shelves with cartons, bottles, cans & Apt-specific items
  const cartonBlue = new THREE.MeshStandardMaterial({ color: '#3b82c4', roughness: 0.48 });
  const cartonOrange = new THREE.MeshStandardMaterial({ color: '#e68c2e', roughness: 0.48 });
  const sodaRed = new THREE.MeshStandardMaterial({ color: '#c4342d', roughness: 0.25, metalness: 0.65 });
  const greenBtl = new THREE.MeshStandardMaterial({ color: '#468a48', roughness: 0.22 });

  // Bottom translucent crisper drawers
  const crisperMat = new THREE.MeshPhysicalMaterial({ color: '#cde2e6', transparent: true, opacity: 0.55, roughness: 0.15 });
  for (const cx of [-0.15, 0.15]) {
    makeRounded(0.26, 0.16, 0.44, 0.012, 2, crisperMat, group, interiorX + cx, 0.22, interiorZ, false);
  }
  // Milk & OJ cartons on middle shelf
  makeBox(0.085, 0.22, 0.085, cartonBlue, group, interiorX - 0.16, 0.99, interiorZ - 0.06, false);
  makeBox(0.085, 0.22, 0.085, cartonOrange, group, interiorX - 0.04, 0.99, interiorZ - 0.06, false);
  // Three aluminum soda cans
  for (let i = 0; i < 3; i++) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 10), sodaRed);
    can.position.set(interiorX + 0.12 + (i % 2) * 0.07, 0.935, interiorZ - 0.08 + Math.floor(i / 2) * 0.07);
    group.add(can);
  }
  // Green bottle on upper shelf
  const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.2, 10), greenBtl);
  btl.position.set(interiorX + 0.16, 1.37, interiorZ - 0.05);
  group.add(btl);

  if (variant === 'apt20') {
    // Layered English Trifle inside glass bowl on lower shelf (y ~ 0.47)
    const trifleY = 0.47;
    const glassBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.085, 0.12, 18),
      new THREE.MeshPhysicalMaterial({ color: '#e6f2f4', transparent: true, opacity: 0.42, roughness: 0.1 })
    );
    glassBowl.position.set(interiorX, trifleY + 0.06, interiorZ + 0.02);
    const layers = [
      ['#e8c45e', 0.024], // ladyfingers
      ['#b02828', 0.05], // raspberry jam
      ['#f6e59c', 0.076], // custard
      ['#4e8c44', 0.098], // peas (Wait—why are there peas?! Joey: Custard good, jam good, meat good!)
      ['#fffcf2', 0.116], // whipped cream
    ];
    for (const [col, ly] of layers) {
      const layer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.098, 0.095, 0.022, 16),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
      );
      layer.position.set(interiorX, trifleY + ly, interiorZ + 0.02);
      group.add(layer);
    }
    group.add(glassBowl);
    return glassBowl;
  } else {
    // Apt 19: folded white Chinese takeout carton + mustard bottle on top shelf
    makeBox(0.1, 0.11, 0.09, new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.7 }), group, interiorX - 0.12, 1.35, interiorZ, false);
    makeBox(0.05, 0.15, 0.05, new THREE.MeshStandardMaterial({ color: '#e6b832', roughness: 0.45 }), group, interiorX + 0.02, 1.37, interiorZ + 0.04, false);
    return null;
  }
}

// 11. Apt 20 Open Kitchen Shelves (iron L-brackets, plate stacks, handled mugs, filled glass jars, S-hook copper skillets)
export function buildKitchenShelfDishware({ group, x, z, matTurquoise, mats }) {
  const dishColors = ['#d4643f', '#4a989b', '#ddb350', '#735699', '#e2dcd0'];

  for (const sy of [1.46, 1.9]) {
    makeBox(0.28, 0.04, 1.55, matTurquoise, group, x, sy, z);
    // 3 dark iron L-brackets under each shelf mounted to wall at x = 1.07
    for (const bz of [z - 0.6, z, z + 0.6]) {
      makeBox(0.22, 0.018, 0.022, mats.black, group, x - 0.01, sy - 0.028, bz, false);
      makeBox(0.018, 0.12, 0.022, mats.black, group, 1.08, sy - 0.08, bz, false);
    }
  }

  // Lower shelf (top at y = 1.48): 3 multi-plate stacks + 2 bowls + 3 handled mugs
  const plateColors = ['#e5dfd3', '#4ea3a6', '#ddb350', '#d4643f'];
  for (let s = 0; s < 3; s++) {
    const pz = -1.78 + s * 0.42;
    for (let p = 0; p < 4; p++) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.102, 0.086, 0.014, 16),
        new THREE.MeshStandardMaterial({ color: plateColors[(s + p) % plateColors.length], roughness: 0.28 })
      );
      plate.position.set(x + 0.01, 1.487 + p * 0.018, pz);
      group.add(plate);
    }
  }
  for (const [bz, col] of [[-1.56, '#735699'], [-1.14, '#d4643f']]) {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.052, 0.068, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
    );
    bowl.position.set(x + 0.02, 1.514, bz);
    group.add(bowl);
  }
  for (let m = 0; m < 3; m++) {
    const mz = -0.88 + m * 0.15;
    const col = dishColors[(m + 1) % dishColors.length];
    const mMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.32 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.033, 0.084, 12), mMat);
    mug.position.set(x + 0.03, 1.522, mz);
    const mHandle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 6, 12, Math.PI), mMat);
    mHandle.rotation.z = -Math.PI / 2;
    mHandle.position.set(x + 0.062, 1.524, mz);
    group.add(mug, mHandle);
  }

  // Upper shelf (top at y = 1.92): 5 clear glass apothecary jars w/ colored pantry contents & cork lids
  const jarFills = ['#d89c42', '#7d4c2a', '#e6dfc8', '#b54a32', '#647d42'];
  const jarGlassMat = new THREE.MeshPhysicalMaterial({ color: '#dfeef2', transparent: true, opacity: 0.42, roughness: 0.1 });
  const corkMat = new THREE.MeshStandardMaterial({ color: '#b58450', roughness: 0.85 });
  for (let j = 0; j < 5; j++) {
    const jz = -1.82 + j * 0.28;
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.175, 14), jarGlassMat);
    jar.position.set(x + 0.01, 2.008, jz);
    const fill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.125, 12),
      new THREE.MeshStandardMaterial({ color: jarFills[j], roughness: 0.72 })
    );
    fill.position.set(x + 0.01, 1.988, jz);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 0.024, 12), corkMat);
    lid.position.set(x + 0.01, 2.104, jz);
    group.add(fill, jar, lid);
  }

  // Hanging Copper Skillet Rail (y = 2.48, x = 1.30) with wall standoffs, iron S-hooks & handled copper pans
  makeBox(0.028, 0.028, 0.86, mats.black, group, 1.28, 2.48, -1.45);
  for (const rz of [-1.84, -1.06]) makeBox(0.22, 0.02, 0.02, mats.black, group, 1.18, 2.48, rz, false);
  const copperMat = new THREE.MeshStandardMaterial({ color: '#c47144', roughness: 0.26, metalness: 0.75 });
  for (const [cz, rad] of [[-1.7, 0.092], [-1.45, 0.112], [-1.2, 0.086]]) {
    makeBox(0.01, 0.06, 0.01, mats.chrome, group, 1.28, 2.44, cz, false); // hook
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 8), mats.brass);
    handle.position.set(1.28, 2.36, cz);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.92, 0.026, 16), copperMat);
    pan.rotation.z = Math.PI / 2;
    pan.position.set(1.28, 2.22, cz);
    const panIn = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.85, rad * 0.85, 0.028, 14), mats.black);
    panIn.rotation.z = Math.PI / 2;
    panIn.position.set(1.282, 2.22, cz);
    group.add(handle, pan, panIn);
  }
}

// 12. Monica's "1¢ PICKLES" Ceramic Utensil Crock (spoons, whisk, spatula)
export function buildUtensilCrock({ group, x, y, z, mats }) {
  const cg = new THREE.Group();
  cg.position.set(x, y, z);
  group.add(cg);

  const crockMat = new THREE.MeshStandardMaterial({ map: createUtensilCrockTexture(), roughness: 0.34 });
  const crock = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.17, 16), crockMat);
  crock.position.y = 0.085;
  const crockRim = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.008, 8, 16), new THREE.MeshStandardMaterial({ color: '#f1eadc', roughness: 0.3 }));
  crockRim.rotation.x = Math.PI / 2;
  crockRim.position.y = 0.17;
  cg.add(crock, crockRim);

  // Wooden spoons, spatula & stainless whisk
  for (const [ux, uz, rZ, rX] of [[-0.02, -0.01, 0.16, -0.1], [0.018, 0.02, -0.18, 0.12]]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.22, 8), mats.oak);
    stick.position.set(ux, 0.19, uz);
    stick.rotation.set(rX, 0, rZ);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), mats.oak);
    bowl.scale.set(0.9, 1.3, 0.4);
    bowl.position.set(ux - Math.sin(rZ) * 0.11, 0.295, uz + Math.sin(rX) * 0.08);
    cg.add(stick, bowl);
  }
  const spatHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.21, 8), mats.black);
  spatHandle.position.set(0.024, 0.19, -0.02);
  spatHandle.rotation.z = -0.12;
  const spatBlade = makeBox(0.042, 0.055, 0.005, mats.black, cg, 0.036, 0.295, -0.02, false);
  spatBlade.rotation.z = -0.12;
  cg.add(spatHandle);

  const whiskHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.14, 8), mats.chrome);
  whiskHandle.position.set(-0.012, 0.16, 0.022);
  whiskHandle.rotation.x = 0.2;
  const whiskLoop = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.002, 6, 12), mats.chrome);
  whiskLoop.scale.set(0.65, 1.4, 1);
  whiskLoop.position.set(-0.012, 0.255, 0.042);
  whiskLoop.rotation.x = 0.2;
  cg.add(whiskHandle, whiskLoop);
}

// 13. Apt 19 Upper Oak Wall Cabinets + Under-Cabinet Range Hood
export function buildUpperKitchenCabinetsAndHood({ group, mats, addCaseworkFronts }) {
  // Left upper wall cabinet above microwave counter (x=-3.28, y=2.08, z=-0.96)
  makeBox(1.15, 0.72, 0.34, mats.oak, group, -3.28, 2.08, -0.96);
  makeBox(1.18, 0.04, 0.36, mats.walnut, group, -3.28, 2.46, -0.95);
  addCaseworkFronts({ x: -3.28, y: 2.08, z: -0.96, width: 1.15, height: 0.68, depth: 0.34, face: '+z', style: 'doors', cols: 2, mat: mats.oak });

  // Shorter over-range upper cabinet above vintage stove (x=-2.35, y=2.23, z=-0.96)
  makeBox(0.72, 0.42, 0.34, mats.oak, group, -2.35, 2.23, -0.96);
  makeBox(0.75, 0.04, 0.36, mats.walnut, group, -2.35, 2.46, -0.95);
  addCaseworkFronts({ x: -2.35, y: 2.23, z: -0.96, width: 0.72, height: 0.38, depth: 0.34, face: '+z', style: 'doors', cols: 2, mat: mats.oak });

  // Sloped Under-Cabinet Range Hood over stove (x=-2.35, y=1.90, z=-0.89)
  makeBox(0.72, 0.13, 0.46, mats.creamMetal, group, -2.35, 1.9, -0.89);
  makeBox(0.722, 0.024, 0.02, mats.chrome, group, -2.35, 1.855, -0.665, false);
  makeBox(0.56, 0.008, 0.34, mats.black, group, -2.35, 1.832, -0.88, false); // grease filter mesh
  for (const sx of [-2.08, -2.04]) makeBox(0.016, 0.012, 0.014, mats.black, group, sx, 1.855, -0.655, false);
}

// 14. Tufted Upholstered Cylinder Pouf with Piping & Wooden Feet
export function buildTuftedPouf({ group, x, y, z, radius = 0.28, height = 0.32, colorHex = '#dfd092', mats }) {
  const pg = new THREE.Group();
  pg.position.set(x, y, z);
  group.add(pg);

  for (const [fx, fz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.036, 8), mats.walnut);
    foot.position.set(fx, 0.018, fz);
    pg.add(foot);
  }
  const fabMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.86 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height - 0.03, 22), fabMat);
  body.position.y = 0.03 + (height - 0.03) * 0.5;
  const topPiping = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.98, 0.012, 8, 22), fabMat);
  topPiping.rotation.x = Math.PI / 2;
  topPiping.position.y = height - 0.004;
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), new THREE.MeshStandardMaterial({ color: '#b5a264', roughness: 0.7 }));
  button.scale.set(1, 0.5, 1);
  button.position.y = height + 0.004;
  pg.add(body, topPiping, button);
}

// 15. Detailed 90s Soda Can (cylindrical print wrap, silver tapered shoulder, pull-tab top)
export function buildDetailedSodaCan({ group, x, y, z, variant = 'red', mats }) {
  const cg = new THREE.Group();
  cg.position.set(x, y, z);
  group.add(cg);

  const labelMat = new THREE.MeshStandardMaterial({ map: createSodaCanTexture(variant), roughness: 0.24, metalness: 0.55 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.098, 16), labelMat);
  body.position.y = 0.052;
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.012, 16), mats.chrome);
  shoulder.position.y = 0.107;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0025, 6, 16), mats.chrome);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.114;
  const tab = makeBox(0.008, 0.003, 0.014, mats.chrome, cg, 0, 0.115, 0.005, false);
  cg.add(body, shoulder, rim, tab);
}

// 16. Standing Wooden Paper Towel Holder + Roll
export function buildPaperTowelHolder({ group, x, y, z, mats }) {
  const ptg = new THREE.Group();
  ptg.position.set(x, y, z);
  group.add(ptg);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.078, 0.018, 18), mats.oak);
  base.position.y = 0.009;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.29, 10), mats.oak);
  pole.position.y = 0.155;
  const roll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.24, 18),
    new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.9 })
  );
  roll.position.y = 0.138;
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.244, 12),
    new THREE.MeshStandardMaterial({ color: '#9c7852', roughness: 0.85 })
  );
  tube.position.y = 0.138;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), mats.oak);
  finial.position.y = 0.305;
  ptg.add(base, pole, roll, tube, finial);
}
