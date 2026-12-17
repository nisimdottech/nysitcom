import * as THREE from 'three';
import {
  loadPolyHavenPBR,
  createWoodFloorTextures,
  createPlasterWallTexture,
  createWainscotTexture,
  createBrickTextures,
  createCheckeredBathTileTexture,
  createGridTileTexture,
  createBathSubwayTileTexture,
} from './textures.js?v=3';

export const CEIL_Y = 2.95;
const WALL_T = 0.14;

export function buildArchitecture({ onTextureLoaded = null } = {}) {
  const group = new THREE.Group();
  group.name = 'DualApartmentArchitecture';

  const colliders = [];
  const occluderMeshes = [];
  const walkableFloorMeshes = [];
  const ceilingMeshes = [];
  const southCutawayMeshes = [];
  const sunbeamMeshes = [];
  const exteriorWindowLights = [];
  const balconyBulbs = [];

  // Procedural base textures (immediately ready on frame 1)
  const oakApt20 = createWoodFloorTextures({ repeatX: 4.5, repeatY: 4.5, warmBias: 4 });
  const oakApt19 = createWoodFloorTextures({ repeatX: 4.5, repeatY: 4.5, warmBias: -6 });
  const oakHall = createWoodFloorTextures({ repeatX: 1.6, repeatY: 2.8, warmBias: -10 });

  const purpleTex = createPlasterWallTexture('#735b94', 0.24, 0.16, 1994);
  const monicaWallTex = createPlasterWallTexture('#878ab3', 0.2, 0.14, 1995);
  const rachelWallTex = createPlasterWallTexture('#c99da6', 0.2, 0.14, 1996);
  const bath20WallTex = createPlasterWallTexture('#694d84', 0.18, 0.12, 1997);

  const hallWallTex = createPlasterWallTexture('#c5b294', 0.22, 0.15, 1998);
  const apt19LivingTex = createPlasterWallTexture('#bda88b', 0.22, 0.15, 1919);
  const chandlerWallTex = createPlasterWallTexture('#92a5b6', 0.2, 0.14, 1920);
  const joeyWallTex = createPlasterWallTexture('#bfa98e', 0.2, 0.14, 1921);
  const bath19WallTex = createPlasterWallTexture('#8ca3b0', 0.18, 0.12, 1922);

  const wainscotTex = createWainscotTexture('#543521');
  const brickTex = createBrickTextures({ repeatX: 2.6, repeatY: 2.2, seed: 495 });
  const bath20Tile = createCheckeredBathTileTexture({ repeatX: 3.4, repeatY: 3.6 });
  const bath19Tile = createGridTileTexture({ baseHex: '#dde0e5', groutHex: '#9fa6b0', repeatX: 3.8, repeatY: 3.8 });
  const balconyTile = createGridTileTexture({ baseHex: '#cacdd1', groutHex: '#8d9096', repeatX: 4.5, repeatY: 3.5 });
  const bathSubwayTex = createBathSubwayTileTexture({ repeatX: 4, repeatY: 2.2 });

  // PBR Materials (Physical clearcoat sheen on varnished hardwood & wainscoting)
  const matWood20 = new THREE.MeshPhysicalMaterial({
    map: oakApt20.map,
    bumpMap: oakApt20.bumpMap,
    bumpScale: 0.01,
    color: '#ecd9c2',
    roughness: 0.52,
    clearcoat: 0.24,
    clearcoatRoughness: 0.36,
    envMapIntensity: 0.92,
  });
  const matWood19 = new THREE.MeshPhysicalMaterial({
    map: oakApt19.map,
    bumpMap: oakApt19.bumpMap,
    bumpScale: 0.01,
    color: '#e2ccb4',
    roughness: 0.56,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
    envMapIntensity: 0.9,
  });
  const matWoodHall = new THREE.MeshPhysicalMaterial({
    map: oakHall.map,
    bumpMap: oakHall.bumpMap,
    bumpScale: 0.012,
    color: '#d9c1a6',
    roughness: 0.58,
    clearcoat: 0.2,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.9,
  });
  const matBath20Floor = new THREE.MeshStandardMaterial({
    map: bath20Tile.map,
    bumpMap: bath20Tile.bumpMap,
    bumpScale: 0.008,
    roughness: 0.36,
  });
  const matBath19Floor = new THREE.MeshStandardMaterial({
    map: bath19Tile.map,
    bumpMap: bath19Tile.bumpMap,
    bumpScale: 0.008,
    roughness: 0.4,
  });
  const matBalconyFloor = new THREE.MeshStandardMaterial({
    map: balconyTile.map,
    bumpMap: balconyTile.bumpMap,
    bumpScale: 0.01,
    roughness: 0.74,
  });

  const matPurpleWall = new THREE.MeshStandardMaterial({ map: purpleTex.map, bumpMap: purpleTex.bumpMap, bumpScale: 0.005, roughness: 0.88 });
  const matMonicaWall = new THREE.MeshStandardMaterial({ map: monicaWallTex.map, bumpMap: monicaWallTex.bumpMap, bumpScale: 0.005, roughness: 0.88 });
  const matRachelWall = new THREE.MeshStandardMaterial({ map: rachelWallTex.map, bumpMap: rachelWallTex.bumpMap, bumpScale: 0.005, roughness: 0.88 });
  const matBath20Wall = new THREE.MeshStandardMaterial({ map: bath20WallTex.map, roughness: 0.84 });

  const matHallWall = new THREE.MeshStandardMaterial({ map: hallWallTex.map, bumpMap: hallWallTex.bumpMap, bumpScale: 0.005, roughness: 0.86 });
  const matApt19Wall = new THREE.MeshStandardMaterial({ map: apt19LivingTex.map, bumpMap: apt19LivingTex.bumpMap, bumpScale: 0.005, roughness: 0.88 });
  const matChandlerWall = new THREE.MeshStandardMaterial({ map: chandlerWallTex.map, roughness: 0.86 });
  const matJoeyWall = new THREE.MeshStandardMaterial({ map: joeyWallTex.map, roughness: 0.86 });
  const matBath19Wall = new THREE.MeshStandardMaterial({ map: bath19WallTex.map, roughness: 0.84 });

  const matBrick = new THREE.MeshStandardMaterial({ map: brickTex.map, bumpMap: brickTex.bumpMap, bumpScale: 0.025, roughness: 0.9 });
  const matWainscotPanel = new THREE.MeshPhysicalMaterial({
    map: wainscotTex,
    roughness: 0.52,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
  });
  const matWalnut = new THREE.MeshPhysicalMaterial({
    color: '#543521',
    roughness: 0.5,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
  });
  const matWarmTimber = new THREE.MeshStandardMaterial({ color: '#6b4428', roughness: 0.58 });
  const matCreamTrim = new THREE.MeshStandardMaterial({ color: '#e6ded0', roughness: 0.52 });
  const matDarkIron = new THREE.MeshStandardMaterial({ color: '#24262b', roughness: 0.42, metalness: 0.65 });
  const matBrass = new THREE.MeshStandardMaterial({ color: '#c49642', roughness: 0.28, metalness: 0.85 });
  const matCeiling = new THREE.MeshStandardMaterial({ color: '#ebe4d8', roughness: 0.92 });
  const matWainscotWhite = new THREE.MeshStandardMaterial({ color: '#edeae6', roughness: 0.35 });
  const matBathSubway = new THREE.MeshPhysicalMaterial({
    map: bathSubwayTex.map,
    bumpMap: bathSubwayTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.22,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
  });
  const matCarpetRunner = new THREE.MeshStandardMaterial({ color: '#6a2528', roughness: 0.92 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: '#d8ebf2',
    transparent: true,
    opacity: 0.22,
    roughness: 0.06,
    metalness: 0.08,
    depthWrite: false,
  });

  // Load real photographic CC0 PBR maps from Poly Haven asynchronously (safe fallback if offline)
  loadPolyHavenPBR('laminate_floor', [matWood20], {
    repeatX: 4,
    repeatY: 4,
    applyDiffuse: true,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.55,
    diffuseTint: '#f2e4d4',
    onLoaded: onTextureLoaded,
  });
  loadPolyHavenPBR('laminate_floor', [matWood19, matWoodHall], {
    repeatX: 4,
    repeatY: 4,
    applyDiffuse: true,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.55,
    diffuseTint: '#decbb6',
    onLoaded: onTextureLoaded,
  });
  loadPolyHavenPBR('dark_wood', [matWalnut, matWarmTimber], {
    repeatX: 2,
    repeatY: 2,
    applyDiffuse: true,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.65,
    diffuseTint: '#dfc6ae',
    onLoaded: onTextureLoaded,
  });
  loadPolyHavenPBR('dark_wood', [matWainscotPanel], {
    repeatX: 2,
    repeatY: 1,
    applyDiffuse: false,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.5,
    onLoaded: onTextureLoaded,
  });
  loadPolyHavenPBR(
    'painted_plaster_wall',
    [
      matPurpleWall,
      matMonicaWall,
      matRachelWall,
      matBath20Wall,
      matHallWall,
      matApt19Wall,
      matChandlerWall,
      matJoeyWall,
      matBath19Wall,
    ],
    {
      repeatX: 2,
      repeatY: 2,
      applyDiffuse: false,
      applyNormal: true,
      applyRoughness: true,
      normalScale: 0.38,
      onLoaded: onTextureLoaded,
    }
  );
  loadPolyHavenPBR('red_brick_03', [matBrick], {
    repeatX: 2.5,
    repeatY: 2.2,
    applyDiffuse: true,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.85,
    diffuseTint: '#e6cfc6',
    onLoaded: onTextureLoaded,
  });

  function addBox(w, h, d, x, y, z, mat, { collide = false, ceiling = false, cutaway = false, walkable = false, shadow = true } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);

    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      });
      occluderMeshes.push(mesh);
    }
    if (walkable) walkableFloorMeshes.push(mesh);
    if (ceiling) ceilingMeshes.push(mesh);
    if (cutaway) southCutawayMeshes.push(mesh);
    return mesh;
  }

  function addDoorCasing({ axis, fixedCoord, start, end, top = 2.2, mat = matCreamTrim, cutaway = false }) {
    const jambW = 0.085;
    const depth = WALL_T + 0.045;
    if (axis === 'z') {
      addBox(depth, top, jambW, fixedCoord, top * 0.5, start - jambW * 0.4, mat, { cutaway, shadow: false });
      addBox(depth, top, jambW, fixedCoord, top * 0.5, end + jambW * 0.4, mat, { cutaway, shadow: false });
      addBox(depth + 0.015, 0.1, end - start + jambW * 2, fixedCoord, top + 0.045, (start + end) * 0.5, mat, {
        cutaway,
        shadow: false,
      });
    } else {
      addBox(jambW, top, depth, start - jambW * 0.4, top * 0.5, fixedCoord, mat, { cutaway, shadow: false });
      addBox(jambW, top, depth, end + jambW * 0.4, top * 0.5, fixedCoord, mat, { cutaway, shadow: false });
      addBox(end - start + jambW * 2, 0.1, depth + 0.015, (start + end) * 0.5, top + 0.045, fixedCoord, mat, {
        cutaway,
        shadow: false,
      });
    }
  }

  function addTransomWindow({ fixedCoord, start, end, bottom = 2.24, top = 2.58 }) {
    const midZ = (start + end) * 0.5;
    const midY = (bottom + top) * 0.5;
    const w = end - start;
    const h = top - bottom;
    const d = WALL_T + 0.03;
    // Outer sash perimeter + center muntin + frosted glass + brass latch
    addBox(d, 0.036, w + 0.04, fixedCoord, top - 0.018, midZ, matCreamTrim, { shadow: false });
    addBox(d, 0.036, w + 0.04, fixedCoord, bottom + 0.018, midZ, matCreamTrim, { shadow: false });
    addBox(d, h, 0.036, fixedCoord, midY, start + 0.018, matCreamTrim, { shadow: false });
    addBox(d, h, 0.036, fixedCoord, midY, end - 0.018, matCreamTrim, { shadow: false });
    addBox(d * 0.5, h - 0.04, 0.028, fixedCoord, midY, midZ, matCreamTrim, { shadow: false });
    addBox(0.016, 0.024, 0.036, fixedCoord, bottom + 0.032, midZ, matBrass, { shadow: false });
    const tPane = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.05, h - 0.05),
      new THREE.MeshPhysicalMaterial({ color: '#e6eef2', transparent: true, opacity: 0.42, roughness: 0.28, side: THREE.DoubleSide })
    );
    tPane.rotation.y = Math.PI / 2;
    tPane.position.set(fixedCoord, midY, midZ);
    group.add(tPane);
  }

  function addWallWithOpenings({
    axis,
    fixedCoord,
    start,
    end,
    mat,
    openings = [],
    collide = true,
    cutaway = false,
    thickness = WALL_T,
  }) {
    const sorted = [...openings].sort((a, b) => a.start - b.start);
    let cursor = start;

    const placeSeg = (s, e, bot, top, shouldCollide) => {
      const len = e - s;
      const h = top - bot;
      if (len <= 0.005 || h <= 0.005) return;
      const mid = (s + e) * 0.5;
      const midY = (bot + top) * 0.5;
      if (axis === 'x') {
        addBox(len, h, thickness, mid, midY, fixedCoord, mat, { collide: shouldCollide, cutaway });
      } else {
        addBox(thickness, h, len, fixedCoord, midY, mid, mat, { collide: shouldCollide, cutaway });
      }
    };

    for (const op of sorted) {
      if (op.start > cursor) placeSeg(cursor, op.start, 0, CEIL_Y, collide);
      if (op.bottom > 0.01) placeSeg(op.start, op.end, 0, op.bottom, collide);
      if (op.top < CEIL_Y - 0.01) {
        const headerCollide = op.bottom > 0.01 ? collide : false;
        placeSeg(op.start, op.end, op.top, CEIL_Y, headerCollide);
      }
      cursor = op.end;
    }

    if (cursor < end) placeSeg(cursor, end, 0, CEIL_Y, collide);
  }

  function addAngledWall(x1, z1, x2, z2, mat, { hasWindow = false, thickness = WALL_T } = {}) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;

    if (!hasWindow) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(thickness, CEIL_Y, len), mat);
      m.position.set(mx, CEIL_Y / 2, mz);
      m.rotation.y = angle;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    } else {
      const sideLen = len * 0.24;
      const winLen = len * 0.52;
      const ux = dx / len;
      const uz = dz / len;

      for (const offset of [-(len * 0.5 - sideLen * 0.5), len * 0.5 - sideLen * 0.5]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(thickness, CEIL_Y, sideLen), mat);
        p.position.set(mx + ux * offset, CEIL_Y / 2, mz + uz * offset);
        p.rotation.y = angle;
        p.castShadow = true;
        p.receiveShadow = true;
        group.add(p);
      }

      const sill = new THREE.Mesh(new THREE.BoxGeometry(thickness, 1.15, winLen), mat);
      sill.position.set(mx, 0.575, mz);
      sill.rotation.y = angle;
      const head = new THREE.Mesh(new THREE.BoxGeometry(thickness, CEIL_Y - 2.35, winLen), mat);
      head.position.set(mx, (2.35 + CEIL_Y) * 0.5, mz);
      head.rotation.y = angle;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(winLen, 1.2), matGlass);
      glass.position.set(mx, 1.75, mz);
      glass.rotation.y = angle + Math.PI / 2;
      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(thickness + 0.04, 0.05, winLen + 0.04), matCreamTrim);
      frameTop.position.set(mx, 2.35, mz);
      frameTop.rotation.y = angle;
      const frameBot = new THREE.Mesh(new THREE.BoxGeometry(thickness + 0.06, 0.055, winLen + 0.06), matCreamTrim);
      frameBot.position.set(mx, 1.15, mz);
      frameBot.rotation.y = angle;
      // Left/right jambs, double-hung meeting rail, center vertical muntin & brass sash lock
      for (const offset of [-(winLen * 0.5 - 0.025), winLen * 0.5 - 0.025]) {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(thickness + 0.035, 1.2, 0.05), matCreamTrim);
        jamb.position.set(mx + ux * offset, 1.75, mz + uz * offset);
        jamb.rotation.y = angle;
        group.add(jamb);
      }
      const meetRail = new THREE.Mesh(new THREE.BoxGeometry(thickness * 0.55, 0.042, winLen - 0.04), matCreamTrim);
      meetRail.position.set(mx, 1.75, mz);
      meetRail.rotation.y = angle;
      const vMuntin = new THREE.Mesh(new THREE.BoxGeometry(thickness * 0.4, 1.16, 0.028), matCreamTrim);
      vMuntin.position.set(mx, 1.75, mz);
      vMuntin.rotation.y = angle;
      const sashLock = new THREE.Mesh(new THREE.BoxGeometry(thickness * 0.65, 0.022, 0.035), matBrass);
      sashLock.position.set(mx, 1.775, mz);
      sashLock.rotation.y = angle;
      group.add(sill, head, glass, frameTop, frameBot, meetRail, vMuntin, sashLock);
    }

    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x1 + dx * t;
      const cz = z1 + dz * t;
      colliders.push({
        minX: cx - 0.09,
        maxX: cx + 0.09,
        minZ: cz - 0.09,
        maxZ: cz + 0.09,
      });
    }
  }

  function addPleatedCurtainPanel(x, yCenter, z, height, colorHex) {
    const matCurt = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.88 });
    const count = 4;
    for (let i = 0; i < count; i++) {
      const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, height, 10), matCurt);
      pleat.position.set(x + (i - 1.5) * 0.068, yCenter, z + (i % 2 === 0 ? 0.014 : -0.014));
      pleat.castShadow = true;
      group.add(pleat);
    }
  }

  function addCurtainRod(x, y, z, length) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, length, 10), matBrass);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(x, y, z);
    const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), matBrass);
    f1.position.set(x - length * 0.5, y, z);
    const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), matBrass);
    f2.position.set(x + length * 0.5, y, z);
    group.add(rod, f1, f2);
  }

  function addDoubleHungWindow({ axis, fixedCoord, start, end, bottom, top }) {
    const len = end - start;
    const h = top - bottom;
    const mid = (start + end) * 0.5;
    const midY = (bottom + top) * 0.5;
    const frameD = WALL_T + 0.045;

    const placePiece = (uSpan, vHeight, dThick, uPos, yPos, mat, sh = false) => {
      if (axis === 'x') addBox(uSpan, vHeight, dThick, uPos, yPos, fixedCoord, mat, { shadow: sh });
      else addBox(dThick, vHeight, uSpan, fixedCoord, yPos, uPos, mat, { shadow: sh });
    };

    // Outer casing & overhanging interior windowsill
    placePiece(len + 0.1, 0.055, frameD, mid, top - 0.01, matCreamTrim);
    placePiece(len + 0.14, 0.058, frameD + 0.06, mid, bottom + 0.01, matCreamTrim);
    placePiece(0.05, h, frameD, start + 0.025, midY, matCreamTrim);
    placePiece(0.05, h, frameD, end - 0.025, midY, matCreamTrim);
    // Double-hung meeting rail + central vertical muntin + brass sash lock
    placePiece(len - 0.08, 0.04, WALL_T * 0.52, mid, midY, matCreamTrim);
    placePiece(0.026, h - 0.08, WALL_T * 0.4, mid, midY, matCreamTrim);
    placePiece(0.036, 0.022, WALL_T * 0.65, mid, midY + 0.024, matBrass);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.06, h - 0.06), matGlass);
    if (axis === 'x') {
      glass.position.set(mid, midY, fixedCoord);
    } else {
      glass.position.set(fixedCoord, midY, mid);
      glass.rotation.y = Math.PI / 2;
    }
    group.add(glass);
  }

  function addWallSwitch(x, y, z, rotY, cutaway = false) {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    sg.rotation.y = rotY;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.115, 0.01), matCreamTrim);
    const toggle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.016), matCreamTrim);
    toggle.position.set(0, 0.004, 0.01);
    toggle.rotation.x = -0.35;
    sg.add(plate, toggle);
    group.add(sg);
    if (cutaway) southCutawayMeshes.push(plate, toggle);
  }

  function addWallOutlet(x, y, z, rotY, cutaway = false) {
    const og = new THREE.Group();
    og.position.set(x, y, z);
    og.rotation.y = rotY;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.11, 0.008), matCreamTrim);
    og.add(plate);
    for (const sy of [-0.02, 0.02]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.006), matDarkIron);
      sock.position.set(0, sy, 0.005);
      og.add(sock);
      if (cutaway) southCutawayMeshes.push(sock);
    }
    group.add(og);
    if (cutaway) southCutawayMeshes.push(plate);
  }

  // ==================== 1. SHARED HALLWAY & U-SHAPED STAIRWELL (CENTER) ====================
  addBox(2.0, 0.04, 7.0, 0.0, -0.02, -0.7, matWoodHall, { shadow: false, walkable: true });
  addBox(2.0, 0.04, 3.0, -2.0, -0.02, -2.7, matWoodHall, { shadow: false });

  addBox(2.0, 0.06, 7.0, 0.0, CEIL_Y + 0.03, -0.7, matCeiling, { ceiling: true, shadow: false });
  addBox(2.0, 0.06, 3.0, -2.0, CEIL_Y + 0.03, -2.7, matCeiling, { ceiling: true, shadow: false });

  // Hallway South End Wall (Z = +2.8, X: [-1.0..+1.0]) + Framed Wainscoting + Chair Rail
  addWallWithOpenings({ axis: 'x', fixedCoord: 2.8, start: -1.0, end: 1.0, mat: matHallWall, cutaway: true });
  addBox(1.88, 1.02, 0.03, 0.0, 0.51, 2.71, matWainscotPanel, { cutaway: true, shadow: false });
  addBox(1.88, 0.055, 0.06, 0.0, 1.04, 2.71, matWalnut, { cutaway: true, shadow: false });
  addBox(1.88, 0.12, 0.045, 0.0, 0.06, 2.71, matWalnut, { cutaway: true, shadow: false });

  // SEALED Corridor East Party Wall (X = +1.0, Z: [-2.5..+2.8]) + Canon Purple Interior Skin for Apt 20
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 1.0,
    start: -2.5,
    end: 2.8,
    mat: matHallWall,
    openings: [{ start: 0.2, end: 1.12, bottom: 0, top: 2.24 }],
  });
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 1.075,
    start: -2.5,
    end: 2.0,
    mat: matPurpleWall,
    thickness: 0.018,
    collide: false,
    openings: [{ start: 0.2, end: 1.12, bottom: 0, top: 2.24 }],
  });
  addDoorCasing({ axis: 'z', fixedCoord: 1.0, start: 0.2, end: 1.12, top: 2.24, mat: matWalnut });

  // Hallway East framed wainscoting + chair rail + baseboard (avoiding Door 20)
  addBox(0.03, 1.02, 1.38, 0.915, 0.51, -0.53, matWainscotPanel, { shadow: false });
  addBox(0.06, 0.055, 1.4, 0.915, 1.04, -0.53, matWalnut, { shadow: false });
  addBox(0.045, 0.12, 1.4, 0.915, 0.06, -0.53, matWalnut, { shadow: false });

  addBox(0.03, 1.02, 1.56, 0.915, 0.51, 1.96, matWainscotPanel, { shadow: false });
  addBox(0.06, 0.055, 1.58, 0.915, 1.04, 1.96, matWalnut, { shadow: false });
  addBox(0.045, 0.12, 1.58, 0.915, 0.06, 1.96, matWalnut, { shadow: false });

  // Corridor West Party Wall (X = -1.0, Z: [-1.2..+2.8])
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: -1.0,
    start: -1.2,
    end: 2.8,
    mat: matHallWall,
    openings: [{ start: 0.2, end: 1.12, bottom: 0, top: 2.24 }],
  });
  addDoorCasing({ axis: 'z', fixedCoord: -1.0, start: 0.2, end: 1.12, top: 2.24, mat: matWalnut });

  addBox(0.03, 1.02, 1.32, -0.915, 0.51, -0.5, matWainscotPanel, { shadow: false });
  addBox(0.06, 0.055, 1.34, -0.915, 1.04, -0.5, matWalnut, { shadow: false });
  addBox(0.045, 0.12, 1.34, -0.915, 0.06, -0.5, matWalnut, { shadow: false });

  addBox(0.03, 1.02, 1.56, -0.915, 0.51, 1.96, matWainscotPanel, { shadow: false });
  addBox(0.06, 0.055, 1.58, -0.915, 1.04, 1.96, matWalnut, { shadow: false });
  addBox(0.045, 0.12, 1.58, -0.915, 0.06, 1.96, matWalnut, { shadow: false });

  // Hallway Crown Molding (hidden in overhead mode)
  addBox(0.08, 0.1, 4.0, 0.89, CEIL_Y - 0.05, 0.7, matCreamTrim, { ceiling: true, shadow: false });
  addBox(0.08, 0.1, 4.0, -0.89, CEIL_Y - 0.05, 0.7, matCreamTrim, { ceiling: true, shadow: false });

  // Stairwell Walls & 45° NE Chamfered Window Wall (Z: -4.2..-2.8 shared with Apt 19 Bath wall at X = -3.0)
  addWallWithOpenings({ axis: 'z', fixedCoord: -3.0, start: -2.8, end: -1.2, mat: matHallWall });
  addWallWithOpenings({ axis: 'x', fixedCoord: -1.2, start: -3.0, end: -1.0, mat: matHallWall });
  addWallWithOpenings({ axis: 'x', fixedCoord: -4.2, start: -3.0, end: 0.2, mat: matHallWall });
  addWallWithOpenings({ axis: 'z', fixedCoord: 0.9, start: -3.5, end: -2.5, mat: matHallWall });
  addAngledWall(0.9, -3.5, 0.2, -4.2, matHallWall, { hasWindow: true });

  // REAL SOLID U-SHAPED PRE-WAR STAIRCASE (zero floating blocks!)
  colliders.push({ minX: -3.0, maxX: -0.45, minZ: -4.2, maxZ: -1.2 });

  // Lower South Flight (8 steps rising East->West, Z = -1.75) + solid underside plaster stringer carriage
  const southCarriage = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.35, 0.86), matHallWall);
  southCarriage.position.set(-1.35, 0.62, -1.75);
  southCarriage.rotation.z = -0.68;
  southCarriage.receiveShadow = true;
  group.add(southCarriage);

  for (let i = 0; i < 8; i++) {
    const sx = -0.6 - i * 0.21;
    const stepTop = (i + 1) * 0.175;
    // Cream painted solid riser down to carriage
    addBox(0.215, stepTop, 0.84, sx, stepTop * 0.5, -1.75, matCreamTrim, { shadow: false });
    // Overhanging walnut bullnose tread
    addBox(0.24, 0.036, 0.88, sx + 0.01, stepTop + 0.018, -1.75, matWalnut, { shadow: true });
    // Burgundy carpet runner strip + brass stair rod on tread
    addBox(0.242, 0.01, 0.46, sx + 0.01, stepTop + 0.039, -1.75, matCarpetRunner, { shadow: false });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 8), matBrass);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(sx + 0.1, stepTop + 0.042, -1.75);
    group.add(rod);
  }

  // West Winder Landing (solid block X: -2.55, Z: -2.7)
  addBox(0.84, 1.48, 2.65, -2.55, 0.74, -2.7, matHallWall, { shadow: false });
  addBox(0.84, 0.04, 2.65, -2.55, 1.5, -2.7, matWalnut, { shadow: true });
  addBox(0.48, 0.012, 2.2, -2.55, 1.525, -2.7, matCarpetRunner, { shadow: false });

  // Lower flight diagonal walnut side stringer board along hallway-facing edge (Z = -1.32)
  const lowerStringer = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.22, 0.04), matWalnut);
  lowerStringer.position.set(-1.35, 0.72, -1.32);
  lowerStringer.rotation.z = -0.68;
  group.add(lowerStringer);

  // Upper North Flight (8 steps rising West->East, Z = -3.62) strictly below CEIL_Y = 2.95
  const northCarriage = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.3, 0.86), matHallWall);
  northCarriage.position.set(-1.35, 1.88, -3.62);
  northCarriage.rotation.z = 0.5;
  northCarriage.receiveShadow = true;
  group.add(northCarriage);

  for (let i = 0; i < 8; i++) {
    const nx = -2.1 + i * 0.21;
    const stepTop = 1.52 + (i + 1) * 0.115;
    addBox(0.215, 0.2, 0.84, nx, stepTop - 0.1, -3.62, matCreamTrim, { shadow: false });
    addBox(0.24, 0.036, 0.88, nx - 0.01, stepTop + 0.018, -3.62, matWalnut, { shadow: true });
    addBox(0.242, 0.01, 0.46, nx - 0.01, stepTop + 0.039, -3.62, matCarpetRunner, { shadow: false });
    const nRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 8), matBrass);
    nRod.rotation.x = Math.PI / 2;
    nRod.position.set(nx - 0.1, stepTop + 0.042, -3.62);
    group.add(nRod);
  }

  // Stairwell Center Partition Wall + Banister + Lower & Upper Railings & Balusters
  addBox(1.86, 1.58, 0.14, -1.35, 0.79, -2.7, matHallWall, { shadow: false });
  addBox(1.9, 0.06, 0.12, -1.35, 1.6, -2.7, matWalnut, { shadow: false });
  // Lower flight railing & balusters (X = -0.46, Z: -2.22..-1.34)
  addBox(0.11, 1.1, 0.11, -0.46, 0.55, -2.22, matWalnut, { shadow: false });
  addBox(0.08, 1.1, 0.08, -0.46, 0.55, -1.34, matWalnut, { shadow: false });
  addBox(0.06, 0.055, 0.94, -0.46, 0.98, -1.78, matWalnut, { shadow: false });
  for (let bz = -2.12; bz <= -1.42; bz += 0.14) {
    addBox(0.025, 0.9, 0.025, -0.46, 0.51, bz, matWalnut, { shadow: false });
  }
  // Upper flight sloped handrail & balusters strictly under ceiling (Z = -3.16)
  const railSpanX = 1.54;
  const railRiseY = 0.84;
  const railAngle = Math.atan2(railRiseY, railSpanX);
  const railLen = Math.hypot(railSpanX, railRiseY);
  const upperRail = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.048, 0.06), matWalnut);
  upperRail.position.set(-1.33, 2.04 + 0.44, -3.16);
  upperRail.rotation.z = railAngle;
  group.add(upperRail);
  for (let i = 0; i < 8; i++) {
    const bx = -2.1 + i * 0.21;
    const stepTop = 1.52 + (i + 1) * 0.115;
    const balH = 0.44;
    addBox(0.026, balH, 0.026, bx, stepTop + balH * 0.5, -3.16, matWalnut, { shadow: false });
  }

  // ==================== 2. MONICA & RACHEL'S APARTMENT (APT 20 — EAST) ====================
  addBox(2.1, 0.04, 5.6, 2.05, -0.02, -0.8, matWood20, { shadow: false, walkable: true });
  addBox(4.7, 0.04, 4.9, 5.45, -0.02, -1.15, matWood20, { shadow: false, walkable: true });
  addBox(2.7, 0.04, 2.0, 6.45, -0.02, -4.6, matWood20, { shadow: false, walkable: true });
  addBox(1.3, 0.04, 4.9, 4.45, -0.02, -6.05, matWood20, { shadow: false, walkable: true });
  addBox(2.0, 0.042, 2.4, 2.8, -0.019, -4.8, matBath20Floor, { shadow: false, walkable: true });
  addBox(3.0, 0.06, 2.2, 6.6, -0.03, -6.7, matBalconyFloor, { shadow: false, walkable: true });
  addBox(3.8, 0.04, 4.0, 9.7, -0.02, -3.6, matWood20, { shadow: false, walkable: true });
  addBox(3.8, 0.04, 3.4, 9.7, -0.02, 0.1, matWood20, { shadow: false, walkable: true });

  addBox(6.8, 0.06, 5.6, 4.4, CEIL_Y + 0.03, -0.8, matCeiling, { ceiling: true, shadow: false });
  addBox(4.0, 0.06, 4.9, 5.8, CEIL_Y + 0.03, -6.05, matCeiling, { ceiling: true, shadow: false });
  addBox(3.8, 0.06, 7.4, 9.7, CEIL_Y + 0.03, -1.9, matCeiling, { ceiling: true, shadow: false });
  // Apt 20 Living Room Exposed Walnut Ceiling Beams
  for (const bz of [-1.65, -4.25]) {
    addBox(4.7, 0.16, 0.18, 5.45, 2.74, bz, matWalnut, { ceiling: true, shadow: false });
  }

  addWallWithOpenings({ axis: 'x', fixedCoord: 2.0, start: 1.0, end: 3.1, mat: matPurpleWall, cutaway: true });
  addWallWithOpenings({ axis: 'z', fixedCoord: 3.1, start: 1.3, end: 2.0, mat: matPurpleWall, cutaway: true });
  addAngledWall(1.0, -2.5, 2.1, -3.6, matPurpleWall, { hasWindow: true });
  addWallWithOpenings({ axis: 'x', fixedCoord: -3.6, start: 2.1, end: 3.8, mat: matPurpleWall });
  addWallWithOpenings({ axis: 'x', fixedCoord: 1.3, start: 3.1, end: 7.8, mat: matPurpleWall, cutaway: true });

  // Apt 20 Living Room & Kitchen baseboards, crown molding, switches & outlets
  addBox(4.5, 0.11, 0.03, 5.45, 0.055, 1.21, matCreamTrim, { cutaway: true, shadow: false });
  addBox(0.03, 0.11, 1.8, 7.71, 0.055, -2.6, matCreamTrim, { shadow: false });
  addBox(0.03, 0.11, 0.65, 1.09, 0.055, 1.56, matCreamTrim, { shadow: false });
  addBox(5.6, 0.08, 0.06, 5.0, CEIL_Y - 0.04, 1.21, matCreamTrim, { ceiling: true, shadow: false });
  addBox(0.06, 0.08, 4.2, 7.71, CEIL_Y - 0.04, -3.5, matCreamTrim, { ceiling: true, shadow: false });
  addWallSwitch(1.088, 1.24, 1.24, Math.PI / 2);
  addWallSwitch(7.726, 1.24, -3.52, -Math.PI / 2);
  addWallOutlet(4.65, 0.32, 1.226, Math.PI, true);

  // Giant Steel-Mullioned Loft Window + Window Seat + Pleated Curtains & Brass Rod
  addWallWithOpenings({
    axis: 'x',
    fixedCoord: -5.6,
    start: 5.1,
    end: 7.8,
    mat: matPurpleWall,
    openings: [{ start: 5.38, end: 7.52, bottom: 0.54, top: 2.62 }],
  });
  addBox(2.26, 0.06, 0.24, 6.45, 0.53, -5.58, matCreamTrim, { shadow: false });
  for (const mx of [5.38, 5.91, 6.45, 6.99, 7.52]) {
    addBox(0.038, 2.08, 0.055, mx, 1.58, -5.6, matDarkIron, { shadow: false });
  }
  for (const my of [1.22, 1.92, 2.62]) {
    addBox(2.14, 0.038, 0.055, 6.45, my, -5.6, matDarkIron, { shadow: false });
  }
  const loftGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.06), matGlass);
  loftGlass.position.set(6.45, 1.58, -5.6);
  group.add(loftGlass);

  addBox(2.18, 0.48, 0.52, 6.45, 0.24, -5.3, matCreamTrim, { collide: true });
  addBox(2.12, 0.08, 0.46, 6.45, 0.51, -5.3, new THREE.MeshStandardMaterial({ color: '#9c4b41', roughness: 0.85 }));
  addCurtainRod(6.45, 2.72, -5.42, 2.65);
  addPleatedCurtainPanel(5.26, 1.48, -5.42, 2.45, '#7e7b4b');
  addPleatedCurtainPanel(7.55, 1.48, -5.42, 2.45, '#7e7b4b');

  // Subtle Volumetric Afternoon Sunbeam through Giant Loft Window & 45° Stairwell Window
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: '#ffe0b2',
    transparent: true,
    opacity: 0.045,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamLoft = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.2), sunbeamMat);
  beamLoft.position.set(6.45, 1.45, -3.9);
  beamLoft.rotation.x = -0.78;
  group.add(beamLoft);
  sunbeamMeshes.push(beamLoft);

  const beamStair = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.2), sunbeamMat);
  beamStair.position.set(0.1, 1.45, -3.0);
  beamStair.rotation.x = -0.78;
  beamStair.rotation.z = 0.65;
  group.add(beamStair);
  sunbeamMeshes.push(beamStair);

  // Structural Columns & Exposed Red-Brick Kitchen/Living Pillar
  addBox(0.32, CEIL_Y, 0.32, 7.75, CEIL_Y / 2, -5.55, matDarkIron, { collide: true });
  addBox(4.0, 0.22, 0.22, 5.8, CEIL_Y - 0.11, -3.6, matWarmTimber, { ceiling: true });
  addBox(0.34, CEIL_Y, 0.34, 3.85, CEIL_Y / 2, -3.6, matBrick, { collide: true });
  addBox(0.38, 0.12, 0.38, 3.85, 0.06, -3.6, matWalnut, { shadow: false });
  addBox(0.4, 0.12, 0.4, 3.85, CEIL_Y - 0.06, -3.6, matWalnut, { ceiling: true, shadow: false });

  // Apt 20 Balcony
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 5.1,
    start: -6.9,
    end: -5.6,
    mat: matPurpleWall,
    openings: [{ start: -6.58, end: -5.75, bottom: 0, top: 2.3 }],
  });
  addDoorCasing({ axis: 'z', fixedCoord: 5.1, start: -6.58, end: -5.75, top: 2.3, mat: matCreamTrim });
  addBox(3.1, 0.34, 0.12, 6.6, 0.17, -7.8, matBrick, { collide: true });
  addBox(0.12, 0.34, 2.2, 5.1, 0.17, -6.7, matBrick, { collide: true });
  addBox(0.12, 0.34, 2.2, 8.1, 0.17, -6.7, matBrick, { collide: true });
  addBox(3.08, 0.04, 0.05, 6.6, 1.0, -7.8, matDarkIron);
  addBox(0.05, 0.04, 2.2, 5.1, 1.0, -6.7, matDarkIron);
  addBox(0.05, 0.04, 2.2, 8.1, 1.0, -6.7, matDarkIron);
  for (let bx = 5.25; bx <= 8.0; bx += 0.26) addBox(0.022, 0.65, 0.022, bx, 0.67, -7.8, matDarkIron, { shadow: false });
  for (let bz = -7.65; bz <= -5.75; bz += 0.26) addBox(0.022, 0.65, 0.022, 8.1, 0.67, bz, matDarkIron, { shadow: false });
  for (const lx of [5.42, 5.76]) addBox(0.03, 1.6, 0.03, lx, 0.85, -7.88, matDarkIron, { shadow: false });
  for (let ly = 0.25; ly <= 1.5; ly += 0.28) addBox(0.36, 0.025, 0.025, 5.59, ly, -7.88, matDarkIron, { shadow: false });

  const bulbGeo = new THREE.SphereGeometry(0.032, 10, 10);
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const bulb = new THREE.Mesh(
      bulbGeo,
      new THREE.MeshStandardMaterial({ color: '#fff1c9', emissive: '#ffb84d', emissiveIntensity: 1.0, roughness: 0.25 })
    );
    bulb.position.set(5.28 + t * 2.65, 2.48 - Math.sin(t * Math.PI) * 0.12, -7.72);
    group.add(bulb);
    balconyBulbs.push(bulb);
  }
  addBox(2.9, 0.025, 0.025, 6.6, 2.52, -7.72, matDarkIron, { ceiling: true, shadow: false });

  // Secret Closet (?)
  addWallWithOpenings({ axis: 'z', fixedCoord: 3.8, start: -8.5, end: -6.0, mat: matPurpleWall });
  addWallWithOpenings({ axis: 'z', fixedCoord: 5.1, start: -8.5, end: -6.9, mat: matPurpleWall });
  addWallWithOpenings({ axis: 'x', fixedCoord: -8.5, start: 3.8, end: 5.1, mat: matPurpleWall });
  addWallWithOpenings({
    axis: 'x',
    fixedCoord: -6.9,
    start: 3.8,
    end: 5.1,
    mat: matPurpleWall,
    openings: [{ start: 4.05, end: 4.85, bottom: 0, top: 2.18 }],
  });
  addDoorCasing({ axis: 'x', fixedCoord: -6.9, start: 4.05, end: 4.85, top: 2.18, mat: matCreamTrim });

  // Apt 20 Bathroom
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 1.8,
    start: -6.0,
    end: -3.6,
    mat: matBath20Wall,
    openings: [{ start: -5.25, end: -4.4, bottom: 1.05, top: 2.3 }],
  });
  addDoubleHungWindow({ axis: 'z', fixedCoord: 1.8, start: -5.25, end: -4.4, bottom: 1.05, top: 2.3 });
  addWallWithOpenings({ axis: 'x', fixedCoord: -6.0, start: 1.8, end: 3.8, mat: matBath20Wall });
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 3.8,
    start: -6.0,
    end: -3.6,
    mat: matPurpleWall,
    openings: [
      { start: -5.1, end: -4.3, bottom: 0, top: 2.18 },
      { start: -5.1, end: -4.3, bottom: 2.24, top: 2.58 },
    ],
  });
  addDoorCasing({ axis: 'z', fixedCoord: 3.8, start: -5.1, end: -4.3, top: 2.18, mat: matCreamTrim });
  addTransomWindow({ fixedCoord: 3.8, start: -5.1, end: -4.3 });
  // 4-wall glazed subway tile wainscot + white molded cap rail
  addBox(1.86, 1.12, 0.03, 2.8, 0.56, -5.91, matBathSubway, { shadow: false });
  addBox(1.86, 0.045, 0.042, 2.8, 1.135, -5.905, matWainscotWhite, { shadow: false });
  addBox(1.86, 1.12, 0.03, 2.8, 0.56, -3.69, matBathSubway, { shadow: false });
  addBox(1.86, 0.045, 0.042, 2.8, 1.135, -3.695, matWainscotWhite, { shadow: false });
  addBox(0.03, 1.04, 2.24, 1.89, 0.52, -4.8, matBathSubway, { shadow: false });
  addBox(0.042, 0.045, 2.24, 1.895, 1.05, -4.8, matWainscotWhite, { shadow: false });
  addBox(0.03, 1.12, 0.8, 3.71, 0.56, -5.52, matBathSubway, { shadow: false });
  addBox(0.042, 0.045, 0.8, 3.705, 1.135, -5.52, matWainscotWhite, { shadow: false });
  addBox(0.03, 1.12, 0.6, 3.71, 0.56, -3.98, matBathSubway, { shadow: false });
  addBox(0.042, 0.045, 0.6, 3.705, 1.135, -3.98, matWainscotWhite, { shadow: false });
  // Sheer lacy cafe curtain + brass rod on Apt 20 bathroom window
  const bathCafeMat = new THREE.MeshStandardMaterial({ color: '#f5efe6', transparent: true, opacity: 0.78, roughness: 0.9, side: THREE.DoubleSide });
  const bathCafeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.92, 8), matBrass);
  bathCafeRod.rotation.x = Math.PI / 2;
  bathCafeRod.position.set(1.88, 1.66, -4.825);
  group.add(bathCafeRod);
  for (let i = 0; i < 6; i++) {
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.58, 8), bathCafeMat);
    fold.position.set(1.89, 1.37, -5.18 + i * 0.14);
    group.add(fold);
  }

  // Apt 20 Bedrooms
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 7.8,
    start: -5.6,
    end: 1.8,
    mat: matPurpleWall,
    openings: [
      { start: -4.5, end: -3.7, bottom: 0, top: 2.18 },
      { start: -4.5, end: -3.7, bottom: 2.24, top: 2.58 },
      { start: -0.85, end: -0.05, bottom: 0, top: 2.18 },
      { start: -0.85, end: -0.05, bottom: 2.24, top: 2.58 },
    ],
  });
  addDoorCasing({ axis: 'z', fixedCoord: 7.8, start: -4.5, end: -3.7, top: 2.18, mat: matCreamTrim });
  addTransomWindow({ fixedCoord: 7.8, start: -4.5, end: -3.7 });
  addDoorCasing({ axis: 'z', fixedCoord: 7.8, start: -0.85, end: -0.05, top: 2.18, mat: matCreamTrim });
  addTransomWindow({ fixedCoord: 7.8, start: -0.85, end: -0.05 });

  addWallWithOpenings({ axis: 'x', fixedCoord: -5.6, start: 7.8, end: 11.6, mat: matMonicaWall });
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 11.6,
    start: -5.6,
    end: -1.6,
    mat: matMonicaWall,
    openings: [{ start: -4.2, end: -3.0, bottom: 0.9, top: 2.35 }],
  });
  addDoubleHungWindow({ axis: 'z', fixedCoord: 11.6, start: -4.2, end: -3.0, bottom: 0.9, top: 2.35 });
  addWallWithOpenings({ axis: 'x', fixedCoord: -1.6, start: 7.8, end: 11.6, mat: matMonicaWall });
  addWallWithOpenings({
    axis: 'z',
    fixedCoord: 11.6,
    start: -1.6,
    end: 1.8,
    mat: matRachelWall,
    openings: [{ start: -0.35, end: 0.85, bottom: 0.9, top: 2.35 }],
  });
  addDoubleHungWindow({ axis: 'z', fixedCoord: 11.6, start: -0.35, end: 0.85, bottom: 0.9, top: 2.35 });
  addWallWithOpenings({ axis: 'x', fixedCoord: 1.8, start: 7.8, end: 11.6, mat: matRachelWall, cutaway: true });
  addWallWithOpenings({ axis: 'z', fixedCoord: 9.1, start: -1.6, end: -0.25, mat: matRachelWall });

  // ==================== 3. CHANDLER & JOEY'S APARTMENT (APT 19 — WEST) ====================
  addBox(3.8, 0.04, 3.9, -2.9, -0.02, 0.75, matWood19, { shadow: false, walkable: true });
  addBox(3.6, 0.04, 5.7, -6.6, -0.02, 0.45, matWood19, { shadow: false, walkable: true });
  addBox(1.4, 0.04, 1.6, -4.5, -0.02, -2.0, matWood19, { shadow: false, walkable: true });
  addBox(2.4, 0.042, 2.4, -4.2, -0.019, -4.0, matBath19Floor, { shadow: false, walkable: true });
  addBox(3.4, 0.04, 3.6, -10.1, -0.02, 0.4, matWood19, { shadow: false, walkable: true });
  addBox(3.4, 0.04, 3.5, -10.1, -0.02, 3.95, matWood19, { shadow: false, walkable: true });

  addBox(3.8, 0.06, 3.9, -2.9, CEIL_Y + 0.03, 0.75, matCeiling, { ceiling: true, shadow: false });
  addBox(3.6, 0.06, 5.7, -6.6, CEIL_Y + 0.03, 0.45, matCeiling, { ceiling: true, shadow: false });
  addBox(2.4, 0.06, 2.8, -4.2, CEIL_Y + 0.03, -3.8, matCeiling, { ceiling: true, shadow: false });
  addBox(3.4, 0.06, 7.1, -10.1, CEIL_Y + 0.03, 2.15, matCeiling, { ceiling: true, shadow: false });

  addWallWithOpenings({ axis: 'x', fixedCoord: 2.7, start: -4.8, end: -1.0, mat: matApt19Wall, cutaway: true });
  addWallWithOpenings({ axis: 'z', fixedCoord: -4.8, start: 2.7, end: 3.3, mat: matApt19Wall, cutaway: true });

  addWallWithOpenings({
    axis: 'x',
    fixedCoord: -2.4,
    start: -8.4,
    end: -5.2,
    mat: matApt19Wall,
    openings: [
      { start: -7.75, end: -6.85, bottom: 0.85, top: 2.32 },
      { start: -6.45, end: -5.55, bottom: 0.85, top: 2.32 },
    ],
  });
  for (const [ws, we] of [[-7.75, -6.85], [-6.45, -5.55]]) {
    addDoubleHungWindow({ axis: 'x', fixedCoord: -2.4, start: ws, end: we, bottom: 0.85, top: 2.32 });
  }
  addCurtainRod(-6.65, 2.42, -2.26, 2.65);
  addPleatedCurtainPanel(-7.82, 1.45, -2.26, 2.1, '#8c7a66');
  addPleatedCurtainPanel(-5.48, 1.45, -2.26, 2.1, '#8c7a66');

  // Apt 19 Baseboards, Crown Molding, Wall Switches & Duplex Outlets
  addBox(3.1, 0.11, 0.03, -6.75, 0.055, -2.31, matCreamTrim, { shadow: false });
  addBox(3.5, 0.11, 0.03, -6.65, 0.055, 3.21, matCreamTrim, { cutaway: true, shadow: false });
  addBox(3.6, 0.11, 0.03, -2.9, 0.055, 2.61, matCreamTrim, { cutaway: true, shadow: false });
  addBox(3.2, 0.08, 0.06, -6.8, CEIL_Y - 0.04, -2.31, matCreamTrim, { ceiling: true, shadow: false });
  addBox(3.5, 0.08, 0.06, -6.65, CEIL_Y - 0.04, 3.21, matCreamTrim, { ceiling: true, shadow: false });
  addWallSwitch(-1.074, 1.24, 1.24, -Math.PI / 2);
  addWallSwitch(-3.72, 1.24, -1.126, 0);
  addWallSwitch(-8.326, 1.24, -0.15, Math.PI / 2);
  addWallOutlet(-4.85, 0.32, -2.326, 0);
  addWallOutlet(-3.28, 1.12, -1.126, 0);

  addWallWithOpenings({ axis: 'x', fixedCoord: -1.2, start: -3.8, end: -3.0, mat: matApt19Wall });
  addWallWithOpenings({ axis: 'z', fixedCoord: -3.8, start: -2.8, end: -1.2, mat: matApt19Wall });

  addWallWithOpenings({
    axis: 'x',
    fixedCoord: -2.8,
    start: -5.4,
    end: -3.0,
    mat: matBath19Wall,
    openings: [{ start: -5.15, end: -4.35, bottom: 0, top: 2.18 }],
  });
  addDoorCasing({ axis: 'x', fixedCoord: -2.8, start: -5.15, end: -4.35, top: 2.18, mat: matCreamTrim });

  addWallWithOpenings({
    axis: 'z',
    fixedCoord: -5.4,
    start: -5.2,
    end: -2.4,
    mat: matBath19Wall,
    openings: [{ start: -3.9, end: -3.15, bottom: 1.05, top: 2.25 }],
  });
  addDoubleHungWindow({ axis: 'z', fixedCoord: -5.4, start: -3.9, end: -3.15, bottom: 1.05, top: 2.25 });
  addWallWithOpenings({ axis: 'x', fixedCoord: -5.2, start: -5.4, end: -3.0, mat: matBath19Wall });
  addWallWithOpenings({ axis: 'z', fixedCoord: -3.0, start: -5.2, end: -2.8, mat: matBath19Wall });
  // Apt 19 Glazed subway tile tub alcove wainscot + white venetian blinds
  addBox(2.24, 1.18, 0.03, -4.2, 0.59, -5.11, matBathSubway, { shadow: false });
  addBox(2.24, 0.04, 0.04, -4.2, 1.19, -5.105, matWainscotWhite, { shadow: false });
  addBox(0.03, 1.18, 1.2, -5.31, 0.59, -4.52, matBathSubway, { shadow: false });
  addBox(0.04, 0.04, 1.2, -5.305, 1.19, -4.52, matWainscotWhite, { shadow: false });
  addBox(0.03, 1.18, 2.24, -3.09, 0.59, -4.0, matBathSubway, { shadow: false });
  addBox(0.04, 0.04, 2.24, -3.095, 1.19, -4.0, matWainscotWhite, { shadow: false });
  for (let s = 0; s < 10; s++) {
    addBox(0.026, 0.012, 0.72, -5.32, 1.14 + s * 0.1, -3.525, matWainscotWhite, { shadow: false });
  }
  addWallWithOpenings({ axis: 'x', fixedCoord: 3.3, start: -8.4, end: -4.8, mat: matApt19Wall, cutaway: true });

  addWallWithOpenings({
    axis: 'z',
    fixedCoord: -8.4,
    start: -2.4,
    end: 3.3,
    mat: matApt19Wall,
    openings: [
      { start: -1.1, end: -0.3, bottom: 0, top: 2.18 },
      { start: -1.1, end: -0.3, bottom: 2.24, top: 2.58 },
      { start: 2.4, end: 3.2, bottom: 0, top: 2.18 },
      { start: 2.4, end: 3.2, bottom: 2.24, top: 2.58 },
    ],
  });
  addDoorCasing({ axis: 'z', fixedCoord: -8.4, start: -1.1, end: -0.3, top: 2.18, mat: matCreamTrim });
  addTransomWindow({ fixedCoord: -8.4, start: -1.1, end: -0.3 });
  addDoorCasing({ axis: 'z', fixedCoord: -8.4, start: 2.4, end: 3.2, top: 2.18, mat: matCreamTrim });
  addTransomWindow({ fixedCoord: -8.4, start: 2.4, end: 3.2 });

  addWallWithOpenings({
    axis: 'x',
    fixedCoord: -1.4,
    start: -11.8,
    end: -8.4,
    mat: matChandlerWall,
    openings: [
      { start: -11.3, end: -10.35, bottom: 0.9, top: 2.32 },
      { start: -9.85, end: -8.9, bottom: 0.9, top: 2.32 },
    ],
  });
  for (const [ws, we] of [[-11.3, -10.35], [-9.85, -8.9]]) {
    addDoubleHungWindow({ axis: 'x', fixedCoord: -1.4, start: ws, end: we, bottom: 0.9, top: 2.32 });
  }
  addWallWithOpenings({ axis: 'z', fixedCoord: -11.8, start: -1.4, end: 2.2, mat: matChandlerWall });
  addWallWithOpenings({ axis: 'x', fixedCoord: 2.2, start: -11.8, end: -8.4, mat: matChandlerWall });

  addWallWithOpenings({
    axis: 'z',
    fixedCoord: -11.8,
    start: 2.2,
    end: 5.7,
    mat: matJoeyWall,
    openings: [{ start: 3.45, end: 4.55, bottom: 0.9, top: 2.32 }],
  });
  addDoubleHungWindow({ axis: 'z', fixedCoord: -11.8, start: 3.45, end: 4.55, bottom: 0.9, top: 2.32 });
  addWallWithOpenings({ axis: 'z', fixedCoord: -8.4, start: 3.3, end: 5.7, mat: matJoeyWall });
  addWallWithOpenings({ axis: 'x', fixedCoord: 5.7, start: -11.8, end: -8.4, mat: matJoeyWall, cutaway: true });

  // ==================== 4. GREENWICH VILLAGE EXTERIOR STREETSCAPE ====================
  const exteriorGroup = new THREE.Group();
  exteriorGroup.name = 'GreenwichVillageExterior';
  group.add(exteriorGroup);

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext('2d');
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false });
  const skySphere = new THREE.Mesh(new THREE.SphereGeometry(75, 24, 16), skyMat);
  exteriorGroup.add(skySphere);

  function updateSkyCanvas(isEvening) {
    const grad = skyCtx.createLinearGradient(0, 0, 0, 256);
    if (isEvening) {
      grad.addColorStop(0, '#0c1328');
      grad.addColorStop(0.48, '#1e2c4f');
      grad.addColorStop(0.78, '#4a365c');
      grad.addColorStop(1, '#191824');
    } else {
      grad.addColorStop(0, '#5a8ec2');
      grad.addColorStop(0.45, '#afc6db');
      grad.addColorStop(0.75, '#edc18b');
      grad.addColorStop(1, '#9f8d7e');
    }
    skyCtx.fillStyle = grad;
    skyCtx.fillRect(0, 0, 64, 256);
    skyTex.needsUpdate = true;
  }
  updateSkyCanvas(false);

  const street = new THREE.Mesh(
    new THREE.BoxGeometry(64, 0.2, 32),
    new THREE.MeshStandardMaterial({ color: '#2b2c32', roughness: 0.95 })
  );
  street.position.set(0, -4.5, -16);
  exteriorGroup.add(street);

  const facadeSpecs = [
    { x: -13.0, z: -16.5, w: 9.0, h: 15.0, d: 4.5, color: '#8f5246' },
    { x: -3.5, z: -16.0, w: 9.5, h: 16.2, d: 4.5, color: '#a15a48' },
    { x: 6.0, z: -16.3, w: 9.5, h: 15.6, d: 4.5, color: '#7a5244' },
    { x: 15.5, z: -16.6, w: 9.0, h: 14.8, d: 4.5, color: '#945546' },
  ];

  for (const spec of facadeSpecs) {
    const bMat = new THREE.MeshStandardMaterial({ map: brickTex.map, color: spec.color, roughness: 0.92 });
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), bMat);
    bldg.position.set(spec.x, spec.h / 2 - 4.5, spec.z);
    exteriorGroup.add(bldg);

    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.3, 0.45, spec.d + 0.3),
      new THREE.MeshStandardMaterial({ color: '#3b322c', roughness: 0.85 })
    );
    cornice.position.set(spec.x, spec.h - 4.5, spec.z);
    exteriorGroup.add(cornice);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const wx = spec.x - spec.w * 0.36 + c * (spec.w * 0.24);
        const wy = -1.2 + r * 2.55;
        const lit = (r + c) % 2 === 0;
        const wMat = new THREE.MeshStandardMaterial({
          color: lit ? '#f5d48e' : '#242b38',
          emissive: lit ? '#f5b856' : '#000000',
          emissiveIntensity: lit ? 0.45 : 0,
          roughness: 0.25,
        });
        const winMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4), wMat);
        winMesh.position.set(wx, wy, spec.z + spec.d / 2 + 0.02);
        exteriorGroup.add(winMesh);
        if (lit) exteriorWindowLights.push(wMat);
      }
    }
  }

  return {
    group,
    colliders,
    occluderMeshes,
    walkableFloorMeshes,
    ceilingMeshes,
    southCutawayMeshes,
    sunbeamMeshes,
    exteriorGroup,
    exteriorWindowLights,
    balconyBulbs,
    updateSkyCanvas,
  };
}
