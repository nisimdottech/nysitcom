import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  loadPolyHavenPBR,
  createContactShadowTexture,
  createLeafTexture,
  createDoorPanelTexture,
} from './textures.js?v=2';

export function createFurnitureContext({ audio, onCaption, onTextureLoaded = null }) {
  const group = new THREE.Group();
  const colliders = [];
  const dynamicColliders = [];
  const interactables = [];
  const updaters = [];
  const lampEntries = [];

  const shadowTex = createContactShadowTexture();
  const leafTex = createLeafTexture();
  const matLeaf = new THREE.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.62,
  });

  const mats = {
    walnut: new THREE.MeshStandardMaterial({ color: '#5b3923', roughness: 0.54 }),
    oak: new THREE.MeshStandardMaterial({ color: '#9c6e44', roughness: 0.58 }),
    creamTrim: new THREE.MeshStandardMaterial({ color: '#e8e0d2', roughness: 0.52 }),
    distressedWhite: new THREE.MeshStandardMaterial({ color: '#e0d9cd', roughness: 0.68 }),
    creamMetal: new THREE.MeshPhysicalMaterial({
      color: '#e6e0d4',
      roughness: 0.28,
      metalness: 0.2,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    }),
    chrome: new THREE.MeshStandardMaterial({ color: '#d4dade', roughness: 0.14, metalness: 0.92, envMapIntensity: 1.35 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c89a42', roughness: 0.24, metalness: 0.88, envMapIntensity: 1.25 }),
    black: new THREE.MeshStandardMaterial({ color: '#1b1c20', roughness: 0.42, metalness: 0.32 }),
    purpleDoor: new THREE.MeshStandardMaterial({ map: createDoorPanelTexture('#65458c'), roughness: 0.54 }),
    woodDoor19: new THREE.MeshStandardMaterial({ map: createDoorPanelTexture('#6e4e37'), roughness: 0.56 }),
    creamDoor: new THREE.MeshStandardMaterial({ map: createDoorPanelTexture('#e6ded0'), roughness: 0.52 }),
    goldFrame: new THREE.MeshStandardMaterial({ color: '#dfb248', roughness: 0.3, metalness: 0.5 }),
    glassBlue: new THREE.MeshPhysicalMaterial({
      color: '#bfe3ee',
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.08,
    }),
  };

  loadPolyHavenPBR('dark_wood', [mats.walnut], {
    repeatX: 2,
    repeatY: 2,
    applyDiffuse: true,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.55,
    diffuseTint: '#dfc6ae',
    onLoaded: onTextureLoaded,
  });
  loadPolyHavenPBR('laminate_floor', [mats.oak], {
    repeatX: 1.5,
    repeatY: 1.5,
    applyDiffuse: false,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.4,
    onLoaded: onTextureLoaded,
  });

  function addContactShadow(x, z, w, d, y = 0.004) {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    group.add(plane);
    return plane;
  }

  function addStaticBox(w, h, d, x, y, z, mat, collide = false, parent = group) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      });
    }
    return m;
  }

  function addRoundedBox(w, h, d, radius, segments, x, y, z, mat, collide = false, parent = group) {
    const r = Math.min(radius, w * 0.42, h * 0.42, d * 0.42);
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, segments, r), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      });
    }
    return m;
  }

  // Botanical multi-leaf potted plant (no cartoon green balls!)
  function addPottedPlant(x, z, scale = 1, parent = group) {
    const pg = new THREE.Group();
    pg.position.set(x, 0, z);
    pg.scale.setScalar(scale);

    const potMat = new THREE.MeshStandardMaterial({ color: '#a85738', roughness: 0.78 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.105, 0.27, 16), potMat);
    pot.position.y = 0.135;
    pot.castShadow = true;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 18), potMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.268;
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.02, 12),
      new THREE.MeshStandardMaterial({ color: '#2b1e16', roughness: 0.95 })
    );
    soil.position.y = 0.25;
    pg.add(pot, potRim, soil);

    // Three woody stems + 16 arched botanical leaf blades
    const stemMat = new THREE.MeshStandardMaterial({ color: '#425932', roughness: 0.85 });
    for (let s = 0; s < 3; s++) {
      const ang = (s / 3) * Math.PI * 2 + 0.3;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.36, 6), stemMat);
      stem.position.set(Math.cos(ang) * 0.03, 0.41, Math.sin(ang) * 0.03);
      stem.rotation.z = -Math.cos(ang) * 0.18;
      stem.rotation.x = Math.sin(ang) * 0.18;
      pg.add(stem);
    }

    const leafGeo = new THREE.PlaneGeometry(0.18, 0.32);
    leafGeo.translate(0, 0.15, 0);
    for (let i = 0; i < 16; i++) {
      const yaw = (i / 16) * Math.PI * 2 + (i % 2) * 0.25;
      const tier = i % 3;
      const leaf = new THREE.Mesh(leafGeo, matLeaf);
      leaf.position.set(Math.cos(yaw) * 0.03, 0.27 + tier * 0.1, Math.sin(yaw) * 0.03);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = yaw;
      leaf.rotation.x = 0.48 + (2 - tier) * 0.24;
      const sc = 0.78 + (tier === 1 ? 0.24 : 0);
      leaf.scale.set(sc, sc, sc);
      leaf.castShadow = true;
      pg.add(leaf);
    }

    parent.add(pg);
    return pg;
  }

  function addFramedArt(tex, w, h, x, y, z, rotY, cutawayTarget = null) {
    const f = new THREE.Mesh(new RoundedBoxGeometry(w + 0.06, h + 0.06, 0.032, 2, 0.008), mats.walnut);
    f.position.set(x, y, z);
    f.rotation.y = rotY;
    f.castShadow = true;
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
    );
    p.position.set(x + Math.sin(rotY) * 0.018, y, z + Math.cos(rotY) * 0.018);
    p.rotation.y = rotY;
    group.add(f, p);
    if (cutawayTarget) cutawayTarget.push(f, p);
  }

  function registerInteractable({
    id,
    name,
    getActionLabel,
    hitMeshes,
    highlightMeshes = null,
    focusPoint,
    maxDist = 3.8,
    doorMeta = null,
    isSeat = false,
    onInteract,
  }) {
    const hits = Array.isArray(hitMeshes) ? hitMeshes : [hitMeshes];
    const item = {
      id,
      name,
      getActionLabel,
      hitMeshes: hits,
      highlightMeshes: highlightMeshes || hits,
      focusPoint,
      maxDist,
      doorMeta,
      isSeat,
      onInteract,
    };
    for (const m of hits) m.userData.interactable = item;
    interactables.push(item);
    return item;
  }

  function createHingedDoor({
    id,
    name,
    hingeX,
    hingeZ,
    width,
    height = 2.18,
    thickness = 0.055,
    axis = 'z',
    dir = 1,
    openDeltaY = 1.48,
    doorMat,
    initiallyOpen = false,
    onToggleAudio = 'door',
    customCaption = null,
    extraBuilder = null,
  }) {
    const pivot = new THREE.Group();
    pivot.userData.dynamic = true;
    pivot.position.set(hingeX, 0, hingeZ);
    group.add(pivot);

    const doorGroup = new THREE.Group();
    pivot.add(doorGroup);

    const mesh = new THREE.Mesh(
      axis === 'x'
        ? new THREE.BoxGeometry(width, height, thickness)
        : new THREE.BoxGeometry(thickness, height, width),
      doorMat
    );
    mesh.position.set(axis === 'x' ? dir * width * 0.5 : 0, height * 0.5, axis === 'z' ? dir * width * 0.5 : 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    doorGroup.add(mesh);

    // Brass hinge barrels at hinge edge
    for (const hy of [0.35, height - 0.35]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), mats.brass);
      barrel.position.set(0, hy, 0);
      doorGroup.add(barrel);
    }

    // Brass escutcheon backplate, curved lever/knob & deadbolt cylinder on both faces
    const knobPos = dir * (width - 0.1);
    for (const side of [-1, 1]) {
      const plate = new THREE.Mesh(
        axis === 'x' ? new THREE.BoxGeometry(0.055, 0.2, 0.012) : new THREE.BoxGeometry(0.012, 0.2, 0.055),
        mats.brass
      );
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), mats.brass);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mats.brass);
      if (axis === 'x') {
        plate.position.set(knobPos, 1.0, side * (thickness * 0.5 + 0.006));
        knob.position.set(knobPos, 0.96, side * (thickness * 0.5 + 0.034));
        bolt.rotation.x = Math.PI / 2;
        bolt.position.set(knobPos, 1.06, side * (thickness * 0.5 + 0.015));
      } else {
        plate.position.set(side * (thickness * 0.5 + 0.006), 1.0, knobPos);
        knob.position.set(side * (thickness * 0.5 + 0.034), 0.96, knobPos);
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(side * (thickness * 0.5 + 0.015), 1.06, knobPos);
      }
      doorGroup.add(plate, knob, bolt);
    }

    if (extraBuilder) extraBuilder(doorGroup, mesh);

    const pad = 0.05;
    const dynCol = {
      active: !initiallyOpen,
      box:
        axis === 'x'
          ? {
              minX: Math.min(hingeX, hingeX + dir * width) - pad,
              maxX: Math.max(hingeX, hingeX + dir * width) + pad,
              minZ: hingeZ - thickness * 0.5 - pad,
              maxZ: hingeZ + thickness * 0.5 + pad,
            }
          : {
              minX: hingeX - thickness * 0.5 - pad,
              maxX: hingeX + thickness * 0.5 + pad,
              minZ: Math.min(hingeZ, hingeZ + dir * width) - pad,
              maxZ: Math.max(hingeZ, hingeZ + dir * width) + pad,
            },
    };
    dynamicColliders.push(dynCol);

    const state = { open: initiallyOpen, angle: initiallyOpen ? openDeltaY : 0 };
    pivot.rotation.y = state.angle;

    updaters.push((dt) => {
      const target = state.open ? openDeltaY : 0;
      const diff = target - state.angle;
      if (Math.abs(diff) > 0.002) {
        state.angle += diff * Math.min(1, dt * 8.5);
        pivot.rotation.y = state.angle;
        return true;
      }
      state.angle = target;
      pivot.rotation.y = target;
      return false;
    });

    const focus =
      axis === 'x'
        ? new THREE.Vector3(hingeX + dir * width * 0.5, 1.15, hingeZ)
        : new THREE.Vector3(hingeX, 1.15, hingeZ + dir * width * 0.5);

    const setOpen = (wantOpen) => {
      if (state.open === wantOpen) return;
      state.open = wantOpen;
      dynCol.active = !state.open;
      if (onToggleAudio === 'closet') {
        if (state.open) audio.playClosetClatter();
        else audio.playDoor(false);
      } else {
        audio.playDoor(state.open);
      }
      if (customCaption) onCaption(customCaption(state.open));
      else onCaption(`${state.open ? 'Opened' : 'Closed'} ${name}.`);
    };

    registerInteractable({
      id,
      name,
      getActionLabel: () => (state.open ? 'Close' : 'Open'),
      hitMeshes: [mesh],
      focusPoint: focus,
      doorMeta: {
        id,
        axis,
        centerX: focus.x,
        centerZ: focus.z,
        isOpen: () => state.open,
        setOpen,
      },
      onInteract: () => setOpen(!state.open),
    });

    return { pivot, doorGroup, mesh, state };
  }

  function createLampInteractable({
    id,
    name,
    x,
    y,
    z,
    shadeRadius = 0.16,
    height = 0.42,
    hasBasePole = false,
    glowColor = '#ffcf86',
    baseColor = '#489a9c',
  }) {
    const lGroup = new THREE.Group();
    lGroup.userData.dynamic = true;
    lGroup.position.set(x, y, z);
    group.add(lGroup);

    if (hasBasePole) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, height, 10), mats.brass);
      pole.position.y = height * 0.5;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.17, 0.032, 18), mats.brass);
      base.position.y = 0.016;
      const midRing = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.024, 12), mats.brass);
      midRing.position.y = height * 0.55;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.036, 12), mats.brass);
      collar.position.y = height - 0.12;
      lGroup.add(pole, base, midRing, collar);
    } else {
      const bodyH = Math.max(0.14, height - 0.16);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.02, 16), mats.brass);
      foot.position.y = 0.01;
      const vasePts = [
        new THREE.Vector2(0.046, 0.02),
        new THREE.Vector2(0.088, bodyH * 0.36),
        new THREE.Vector2(0.076, bodyH * 0.68),
        new THREE.Vector2(0.042, bodyH * 0.92),
        new THREE.Vector2(0.052, bodyH),
      ];
      const body = new THREE.Mesh(
        new THREE.LatheGeometry(vasePts, 18),
        new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.34 })
      );
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.042, 12), mats.brass);
      collar.position.y = bodyH + 0.02;
      const pullChain = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.065, 6), mats.brass);
      pullChain.position.set(0.038, height - 0.14, 0);
      lGroup.add(foot, body, collar, pullChain);
    }

    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#f5ead6',
      emissive: glowColor,
      emissiveIntensity: 0.85,
      roughness: 0.68,
      side: THREE.DoubleSide,
    });
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(shadeRadius * 0.66, shadeRadius, 0.24, 20, 1, true),
      shadeMat
    );
    shade.position.y = height;
    const trimMat = new THREE.MeshStandardMaterial({ color: '#d8c5a2', roughness: 0.72 });
    const topTrim = new THREE.Mesh(new THREE.TorusGeometry(shadeRadius * 0.66, 0.005, 6, 20), trimMat);
    topTrim.rotation.x = Math.PI / 2;
    topTrim.position.y = height + 0.118;
    const botTrim = new THREE.Mesh(new THREE.TorusGeometry(shadeRadius, 0.006, 6, 20), trimMat);
    botTrim.rotation.x = Math.PI / 2;
    botTrim.position.y = height - 0.118;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), mats.brass);
    finial.position.y = height + 0.138;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#fff8e8', emissive: glowColor, emissiveIntensity: 1.3 })
    );
    bulb.position.y = height - 0.03;
    lGroup.add(shade, topTrim, botTrim, finial, bulb);

    const state = { on: true };
    lampEntries.push({ shadeMat, bulbMat: bulb.material, state });

    registerInteractable({
      id,
      name,
      getActionLabel: () => (state.on ? 'Turn off lamp' : 'Turn on lamp'),
      hitMeshes: [shade, bulb],
      focusPoint: new THREE.Vector3(x, y + height, z),
      onInteract: () => {
        state.on = !state.on;
        shadeMat.emissiveIntensity = state.on ? 0.85 : 0.0;
        bulb.material.emissiveIntensity = state.on ? 1.3 : 0.0;
        audio.playSwitch();
        onCaption(`${name} switched ${state.on ? 'on' : 'off'}.`);
      },
    });
    return state;
  }

  function addCaseworkFronts({
    x,
    y,
    z,
    width,
    height,
    depth,
    face = '+z',
    style = 'cabinets', // 'cabinets' | 'drawers' | 'doors'
    rows = 3,
    cols = 2,
    mat = mats.oak,
    hardwareMat = mats.brass,
    parent = group,
  }) {
    const alongX = face === '+z' || face === '-z';
    const normalDir = face === '+z' || face === '+x' ? 1 : -1;
    const faceSpan = alongX ? width : depth;
    const faceCoord = (alongX ? z : x) + normalDir * ((alongX ? depth : width) * 0.5);
    const baseAxisCoord = alongX ? x : z;

    const pad = 0.022;
    const panelThickness = 0.016;
    const panelOffset = faceCoord + normalDir * (panelThickness * 0.5);
    const knobOffset = faceCoord + normalDir * (panelThickness + 0.012);
    const colW = (faceSpan - pad * (cols + 1)) / cols;
    const seamMat = mats.black;

    const placePanel = (uCenter, yCenter, uSpan, vHeight, addKnob = true, knobShiftU = 0, barPull = false) => {
      const px = alongX ? uCenter : panelOffset;
      const pz = alongX ? panelOffset : uCenter;
      const pw = alongX ? uSpan : panelThickness;
      const pd = alongX ? panelThickness : uSpan;

      // Subtle dark reveal seam behind panel
      const sx = alongX ? uCenter : faceCoord + normalDir * 0.002;
      const sz = alongX ? faceCoord + normalDir * 0.002 : uCenter;
      const sw = alongX ? uSpan + 0.008 : 0.004;
      const sd = alongX ? 0.004 : uSpan + 0.008;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(sw, vHeight + 0.008, sd), seamMat);
      seam.position.set(sx, yCenter, sz);
      parent.add(seam);

      const panel = new THREE.Mesh(new RoundedBoxGeometry(pw, vHeight, pd, 2, 0.006), mat);
      panel.position.set(px, yCenter, pz);
      panel.castShadow = true;
      panel.receiveShadow = true;
      parent.add(panel);

      if (!addKnob) return;

      if (barPull) {
        const pull = new THREE.Mesh(
          new THREE.CylinderGeometry(0.007, 0.007, Math.min(0.11, uSpan * 0.36), 8),
          hardwareMat
        );
        if (alongX) pull.rotation.z = Math.PI / 2;
        else pull.rotation.x = Math.PI / 2;
        pull.position.set(alongX ? uCenter + knobShiftU : knobOffset, yCenter, alongX ? knobOffset : uCenter + knobShiftU);
        parent.add(pull);
      } else {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), hardwareMat);
        knob.position.set(alongX ? uCenter + knobShiftU : knobOffset, yCenter, alongX ? knobOffset : uCenter + knobShiftU);
        parent.add(knob);
      }
    };

    if (style === 'drawers') {
      const topY = y + height * 0.5 - pad;
      const usableH = height - pad * (rows + 1);
      const rowH = usableH / rows;
      for (let r = 0; r < rows; r++) {
        const cy = topY - rowH * 0.5 - r * (rowH + pad);
        for (let c = 0; c < cols; c++) {
          const cu = baseAxisCoord - faceSpan * 0.5 + pad + colW * 0.5 + c * (colW + pad);
          if (colW > 0.58) {
            placePanel(cu, cy, colW, rowH, true, -colW * 0.25, false);
            const k2 = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), hardwareMat);
            k2.position.set(alongX ? cu + colW * 0.25 : knobOffset, cy, alongX ? knobOffset : cu + colW * 0.25);
            parent.add(k2);
          } else {
            placePanel(cu, cy, colW, rowH, true, 0, colW > 0.32);
          }
        }
      }
    } else if (style === 'doors') {
      const doorH = height - pad * 2;
      for (let c = 0; c < cols; c++) {
        const cu = baseAxisCoord - faceSpan * 0.5 + pad + colW * 0.5 + c * (colW + pad);
        const shift = cols > 1 ? (c % 2 === 0 ? colW * 0.34 : -colW * 0.34) : colW * 0.34;
        placePanel(cu, y, colW, doorH, true, shift, false);
      }
    } else {
      // 'cabinets': top row of drawers + lower shaker doors
      const drawerH = Math.min(0.16, height * 0.24);
      const doorH = height - drawerH - pad * 3;
      const drawerY = y + height * 0.5 - pad - drawerH * 0.5;
      const doorY = y - height * 0.5 + pad + doorH * 0.5;
      for (let c = 0; c < cols; c++) {
        const cu = baseAxisCoord - faceSpan * 0.5 + pad + colW * 0.5 + c * (colW + pad);
        placePanel(cu, drawerY, colW, drawerH, true, 0, true);
        const shift = cols > 1 ? (c % 2 === 0 ? colW * 0.34 : -colW * 0.34) : colW * 0.34;
        placePanel(cu, doorY, colW, doorH, true, shift, false);
      }
    }
  }

  return {
    group,
    colliders,
    dynamicColliders,
    interactables,
    updaters,
    lampEntries,
    mats,
    addContactShadow,
    addStaticBox,
    addRoundedBox,
    addCaseworkFronts,
    addPottedPlant,
    addFramedArt,
    registerInteractable,
    createHingedDoor,
    createLampInteractable,
  };
}
