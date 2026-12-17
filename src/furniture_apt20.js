import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import {
  createTurquoiseWoodTexture,
  createRugTexture,
  createFabricTexture,
  createJouetsPosterTexture,
  createFramedArtTexture,
  createFridgeFrontTexture,
  createBookSpinesTexture,
  createPlaqueTexture,
  createWelcomeMatTexture,
  createGridTileTexture,
  createRadioDialTexture,
  createPhoneKeypadTexture,
  createThrowPillowTexture,
  createShowerCurtainTexture,
  createWickerTexture,
  createCheckeredBathTileTexture,
  createGinghamTexture,
} from './textures.js?v=3';
import {
  buildDetailedStove,
  buildDetailedKettle,
  buildDetailedSink,
  buildDetailedToilet,
  buildDetailedCRTAndVCR,
  buildDetailedCoffeeMaker,
  buildDetailedTurntable,
  buildDetailedFridgeHardwareAndInterior,
  buildKitchenShelfDishware,
  buildUtensilCrock,
  buildPaperTowelHolder,
} from './prop_details.js?v=3';

export function populateApt20(ctx, { tvController, audio, arch, onSit, onCaption, onBinoculars }) {
  const {
    group,
    colliders,
    updaters,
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
  } = ctx;

  const matTurquoise = new THREE.MeshStandardMaterial({ map: createTurquoiseWoodTexture('#489a9c'), roughness: 0.5 });
  const matSofa = new THREE.MeshPhysicalMaterial({
    map: createFabricTexture('sofa'),
    roughness: 0.88,
    sheen: 0.45,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#fff5ea'),
  });
  const matMonicaQuilt = new THREE.MeshStandardMaterial({ map: createFabricTexture('monicaFloral'), roughness: 0.88 });
  const matRachelQuilt = new THREE.MeshStandardMaterial({ map: createFabricTexture('rachelSage'), roughness: 0.88 });
  const apt20RugTex = createRugTexture('apt20');
  const jouetsTex = createJouetsPosterTexture();
  const fridgeTex = createFridgeFrontTexture('apt20');
  const bookTex = createBookSpinesTexture();

  // ==================== 1. APT 20 FRONT DOOR + YELLOW PEEPHOLE FRAME + VESTIBULE ====================
  let peepMeshes = [];
  // Canon Two-Tone Door 20: pre-war wood on hallway exterior (-X), iconic purple on interior (+X)
  const door20Mats = [
    mats.purpleDoor,
    mats.woodDoor19,
    mats.woodDoor19,
    mats.woodDoor19,
    mats.woodDoor19,
    mats.woodDoor19,
  ];
  createHingedDoor({
    id: 'door-20',
    name: 'Apartment 20 Front Door',
    hingeX: 1.0,
    hingeZ: 0.2,
    width: 0.92,
    height: 2.24,
    thickness: 0.06,
    axis: 'z',
    dir: 1,
    openDeltaY: 1.48,
    doorMat: door20Mats,
    customCaption: (open) =>
      open
        ? 'Opened Door 20 — step out into the shared hallway or across to Apt 19.'
        : 'Closed Apartment 20 front door.',
    extraBuilder: (doorGroup) => {
      const plaque20 = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14, 0.07),
        new THREE.MeshStandardMaterial({ map: createPlaqueTexture('20'), roughness: 0.32, metalness: 0.5 })
      );
      plaque20.position.set(-0.032, 1.56, 0.46);
      plaque20.rotation.y = -Math.PI / 2;
      doorGroup.add(plaque20);

      const fg = new THREE.Group();
      fg.position.set(0.038, 1.56, 0.46);
      fg.rotation.y = Math.PI / 2;
      // Stepped double-molded gold baroque frame + center & corner floral medallions + optical lens peephole
      const tBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.044, 0.028), mats.goldFrame);
      tBar.position.y = 0.16;
      const bBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.044, 0.028), mats.goldFrame);
      bBar.position.y = -0.16;
      const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.36, 0.028), mats.goldFrame);
      lBar.position.x = -0.14;
      const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.36, 0.028), mats.goldFrame);
      rBar.position.x = 0.14;
      const innerRimT = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.034), mats.goldFrame);
      innerRimT.position.y = 0.132;
      const innerRimB = innerRimT.clone();
      innerRimB.position.y = -0.132;
      const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.032, 14), mats.brass);
      peep.rotation.x = Math.PI / 2;
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.036, 12), mats.black);
      lens.rotation.x = Math.PI / 2;
      fg.add(tBar, bBar, lBar, rBar, innerRimT, innerRimB, peep, lens);
      for (const [cx, cy, rad] of [
        [-0.14, 0.16, 0.036],
        [0.14, 0.16, 0.036],
        [-0.14, -0.16, 0.036],
        [0.14, -0.16, 0.036],
        [0, 0.175, 0.032],
        [0, -0.175, 0.032],
      ]) {
        const med = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.85, 0.034, 12), mats.goldFrame);
        med.rotation.x = Math.PI / 2;
        med.position.set(cx, cy, 0.004);
        fg.add(med);
      }
      doorGroup.add(fg);
      peepMeshes = [tBar, bBar, lBar, rBar, peep];
    },
  });

  registerInteractable({
    id: 'yellow-frame',
    name: 'Yellow Peephole Frame',
    getActionLabel: () => 'Inspect',
    hitMeshes: peepMeshes,
    focusPoint: new THREE.Vector3(1.05, 1.56, 0.66),
    onInteract: () => {
      audio.playChime();
      onCaption("The famous golden picture frame around Monica & Rachel's peephole!");
    },
  });

  // Vestibule mat, console & 2 upholstered stools
  addStaticBox(1.35, 0.012, 1.15, 2.08, 0.006, 0.95, new THREE.MeshStandardMaterial({ map: createWelcomeMatTexture(), roughness: 0.92 }));
  addRoundedBox(0.92, 0.72, 0.38, 0.02, 2, 2.08, 0.36, 1.72, mats.distressedWhite, true);
  addCaseworkFronts({ x: 2.08, y: 0.36, z: 1.72, width: 0.92, height: 0.72, depth: 0.38, face: '-z', style: 'cabinets', cols: 2, mat: mats.distressedWhite });
  addRoundedBox(0.42, 0.42, 0.42, 0.06, 2, 1.38, 0.21, 1.68, new THREE.MeshStandardMaterial({ color: '#b88270', roughness: 0.85 }), true);
  addRoundedBox(0.42, 0.42, 0.42, 0.06, 2, 2.78, 0.21, 1.68, new THREE.MeshStandardMaterial({ color: '#b88270', roughness: 0.85 }), true);

  // Entryway Brass Key Hooks beside Door 20 & Framed Botanical Print above Vestibule Console
  addStaticBox(0.025, 0.14, 0.34, 1.095, 1.38, 1.48, mats.walnut);
  for (const kz of [1.38, 1.48, 1.58]) {
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.028, 8), mats.brass);
    hook.rotation.z = Math.PI / 2;
    hook.position.set(1.115, 1.36, kz);
    group.add(hook);
  }
  addFramedArt(createFramedArtTexture('botanical'), 0.44, 0.56, 2.08, 1.44, 1.91, Math.PI, arch.southCutawayMeshes);
  // Vestibule Glazed Ceramic Umbrella Stand + 2 Folded Umbrellas
  const umbStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.095, 0.42, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.3, side: THREE.DoubleSide })
  );
  umbStand.position.set(1.24, 0.21, 1.32);
  group.add(umbStand);
  for (const [ux, uz, uc, tilt] of [[1.22, 1.3, '#8b2f3c', 0.14], [1.26, 1.34, '#2f4b78', -0.16]]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.62, 8), new THREE.MeshStandardMaterial({ color: uc, roughness: 0.72 }));
    stick.position.set(ux, 0.35, uz);
    stick.rotation.z = tilt;
    const hHook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 10, Math.PI), mats.walnut);
    hHook.position.set(ux - tilt * 0.28, 0.67, uz);
    group.add(stick, hHook);
  }

  // ==================== 2. U/C KITCHEN WITH 45° NW WALL & DINING NOOK ====================
  addStaticBox(1.56, 0.88, 0.6, 1.86, 0.44, -0.18, matTurquoise, true);
  addCaseworkFronts({ x: 1.86, y: 0.44, z: -0.18, width: 1.56, height: 0.84, depth: 0.6, face: '-z', style: 'cabinets', cols: 3, mat: matTurquoise });
  addCaseworkFronts({ x: 1.86, y: 0.44, z: -0.18, width: 1.56, height: 0.84, depth: 0.6, face: '+z', style: 'doors', cols: 3, mat: matTurquoise });
  addRoundedBox(1.6, 0.05, 0.64, 0.015, 2, 1.86, 0.905, -0.18, mats.oak);

  // Hanging Hammered Copper Pot & Pan Rack suspended above Kitchen Peninsula
  const matCopperPan = new THREE.MeshStandardMaterial({ color: '#c8734b', roughness: 0.24, metalness: 0.88 });
  addStaticBox(1.12, 0.028, 0.36, 1.86, 2.18, -0.18, mats.black);
  for (const [cx, cz] of [[1.38, -0.18], [2.34, -0.18]]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.76, 8), mats.brass);
    chain.position.set(cx, 2.56, cz);
    group.add(chain);
  }
  [
    [1.46, 0.11, 0.035],
    [1.72, 0.09, 0.09],
    [2.0, 0.125, 0.04],
    [2.24, 0.095, 0.075],
  ].forEach(([px, rad, depth], idx) => {
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), mats.brass);
    hook.position.set(px, 2.12, -0.18);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.92, depth, 14), matCopperPan);
    pan.rotation.x = Math.PI / 2;
    pan.position.set(px, 1.98 - (idx % 2) * 0.04, -0.18);
    const pHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.14, 6), mats.brass);
    pHandle.position.set(px, 2.11 - (idx % 2) * 0.04, -0.18);
    group.add(hook, pan, pHandle);
  });

  addStaticBox(0.6, 0.88, 0.62, 1.36, 0.44, -0.76, matTurquoise, true);
  addCaseworkFronts({ x: 1.36, y: 0.44, z: -0.76, width: 0.6, height: 0.84, depth: 0.62, face: '+x', style: 'cabinets', cols: 1, mat: matTurquoise });
  addRoundedBox(0.64, 0.05, 0.64, 0.015, 2, 1.36, 0.905, -0.76, mats.oak);
  addStaticBox(0.6, 0.88, 0.62, 1.36, 0.44, -2.14, matTurquoise, true);
  addCaseworkFronts({ x: 1.36, y: 0.44, z: -2.14, width: 0.6, height: 0.84, depth: 0.62, face: '+x', style: 'cabinets', cols: 1, mat: matTurquoise });
  addRoundedBox(0.64, 0.05, 0.72, 0.015, 2, 1.36, 0.905, -2.17, mats.oak);

  // Glazed subway tile backsplash behind stove & counters
  const subwayTex = createGridTileTexture({ baseHex: '#efeae2', groutHex: '#a8a29a', repeatX: 7, repeatY: 2.2 });
  addStaticBox(0.03, 0.58, 1.85, 1.09, 1.2, -1.45, new THREE.MeshStandardMaterial({ map: subwayTex.map, bumpMap: subwayTex.bumpMap, bumpScale: 0.008, roughness: 0.28 }));
  // Brass wall utensil rail + hanging copper ladle, slotted spoon & whisk + counter walnut knife block
  const kRail = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.75, 8), mats.brass);
  kRail.rotation.x = Math.PI / 2;
  kRail.position.set(1.12, 1.42, -1.45);
  group.add(kRail);
  for (const uz of [-1.68, -1.45, -1.22]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), mats.chrome);
    stem.position.set(1.12, 1.32, uz);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), matCopperPan);
    head.scale.set(0.35, 1, 1);
    head.position.set(1.12, 1.21, uz);
    group.add(stem, head);
  }
  const knifeBlock = addRoundedBox(0.11, 0.19, 0.1, 0.012, 2, 1.32, 1.01, -2.28, mats.walnut);
  knifeBlock.rotation.z = 0.34;
  for (const kz of [-2.31, -2.29, -2.27, -2.25]) {
    const kHandle = addStaticBox(0.016, 0.075, 0.012, 1.36, 1.12, kz, mats.black);
    kHandle.rotation.z = 0.34;
  }

  // Open upper turquoise shelving with iron L-brackets, plate stacks, handled mugs, filled glass jars & copper skillets
  buildKitchenShelfDishware({ group, x: 1.18, z: -1.25, matTurquoise, mats });
  // Monica's "1¢ PICKLES" ceramic utensil crock beside stove
  buildUtensilCrock({ group, x: 1.32, y: 0.93, z: -0.76, mats });

  // Detailed Gas Range & Interactive Hinged Cookie Oven + Teal Whistling Kettle
  buildDetailedStove({
    group,
    colliders,
    x: 1.38,
    y: 0,
    z: -1.45,
    rotY: Math.PI / 2,
    variant: 'apt20',
    mats,
    withOvenDoor: true,
    updaters,
    registerInteractable,
    audio,
    onCaption,
  });

  buildDetailedKettle({
    group,
    x: 1.52,
    y: 0.932,
    z: -1.28,
    mats,
    updaters,
    registerInteractable,
    audio,
    onCaption,
  });

  // 45° Angled Butcher-Block Counter & Double-Basin Sink + Faucet + Dish Soap
  const diagGroup = new THREE.Group();
  diagGroup.position.set(1.78, 0, -2.82);
  diagGroup.rotation.y = -Math.PI / 4;
  group.add(diagGroup);
  addStaticBox(0.62, 0.88, 1.18, 0, 0.44, 0, matTurquoise, false, diagGroup);
  addCaseworkFronts({ x: 0, y: 0.44, z: 0, width: 0.62, height: 0.84, depth: 1.18, face: '+x', style: 'doors', cols: 2, mat: matTurquoise, parent: diagGroup });
  addRoundedBox(0.66, 0.05, 1.22, 0.015, 2, 0, 0.905, 0, mats.oak, false, diagGroup);
  // Turquoise gingham under-counter sink cafe curtain & brass rod
  const ginghamMat = new THREE.MeshStandardMaterial({ map: createGinghamTexture('#489a9c'), roughness: 0.86 });
  const gRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.12, 8), mats.brass);
  gRod.rotation.x = Math.PI / 2;
  gRod.position.set(0.325, 0.84, 0);
  diagGroup.add(gRod);
  for (let i = 0; i < 8; i++) {
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.78, 8), ginghamMat);
    fold.position.set(0.325, 0.44, -0.49 + i * 0.14);
    diagGroup.add(fold);
  }
  buildDetailedSink({
    parent: diagGroup,
    x: 0.02,
    y: 0.93,
    z: 0,
    width: 0.66,
    depth: 0.44,
    rotY: Math.PI / 2,
    isDouble: true,
    style: 'kitchen',
    mats,
  });
  const kMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.012, 0.85),
    new THREE.MeshStandardMaterial({ color: '#e6dfd3', roughness: 0.92 })
  );
  kMat.position.set(0.62, 0.006, 0);
  diagGroup.add(kMat);
  colliders.push({ minX: 1.35, maxX: 2.15, minZ: -3.25, maxZ: -2.45 });

  // North Counter + Detailed Drip Coffee Maker & Mugs
  addStaticBox(0.75, 0.88, 0.62, 2.48, 0.44, -3.22, mats.oak, true);
  addCaseworkFronts({ x: 2.48, y: 0.44, z: -3.22, width: 0.75, height: 0.84, depth: 0.62, face: '+z', style: 'drawers', rows: 3, cols: 1, mat: mats.oak });
  buildDetailedCoffeeMaker({
    group,
    x: 2.42,
    y: 0.88,
    z: -3.22,
    mats,
    updaters,
    registerInteractable,
    audio,
    onCaption,
  });
  buildPaperTowelHolder({ group, x: 2.66, y: 0.88, z: -3.34, mats });
  // 3 Glass Pantry Canisters w/ cork lids filled with pasta, beans & flour on north counter
  for (const [cx, fillCol, h] of [[2.14, '#e3c474', 0.16], [2.25, '#8c4432', 0.13], [2.36, '#f2ede2', 0.18]]) {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, h, 12),
      new THREE.MeshPhysicalMaterial({ color: '#e6f2f4', transparent: true, opacity: 0.42, roughness: 0.08 })
    );
    jar.position.set(cx, 0.88 + h * 0.5, -3.38);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, h * 0.72, 10), new THREE.MeshStandardMaterial({ color: fillCol, roughness: 0.75 }));
    fill.position.set(cx, 0.88 + h * 0.36, -3.38);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.022, 10), new THREE.MeshStandardMaterial({ color: '#b58452', roughness: 0.85 }));
    cork.position.set(cx, 0.89 + h, -3.38);
    group.add(jar, fill, cork);
  }
  // Miniature terracotta basil pots on 45° kitchen windowsill (y = 1.178)
  const herbPotMat = new THREE.MeshStandardMaterial({ color: '#a85738', roughness: 0.78 });
  const herbLeafMat = new THREE.MeshStandardMaterial({ color: '#457d3b', roughness: 0.7, side: THREE.DoubleSide });
  for (const [hx, hz] of [[1.47, -2.91], [1.69, -3.13]]) {
    const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.03, 0.072, 10), herbPotMat);
    hp.position.set(hx, 1.214, hz);
    group.add(hp);
    for (let l = 0; l < 4; l++) {
      const a = (l / 4) * Math.PI * 2 + 0.4;
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.042, 0.065), herbLeafMat);
      lf.position.set(hx + Math.cos(a) * 0.02, 1.265, hz + Math.sin(a) * 0.02);
      lf.rotation.set(0.55, a, 0);
      group.add(lf);
    }
  }

  // Apt 20 Refrigerator (standoff handles, gasket, layered English Trifle, cartons, cans)
  addContactShadow(3.26, -3.18, 0.9, 0.9);
  addStaticBox(0.06, 1.72, 0.68, 2.91, 0.86, -3.18, mats.creamMetal, true);
  addStaticBox(0.06, 1.72, 0.68, 3.61, 0.86, -3.18, mats.creamMetal, true);
  addStaticBox(0.76, 1.72, 0.08, 3.26, 0.86, -3.48, mats.creamMetal, true);
  addStaticBox(0.76, 0.12, 0.68, 3.26, 1.66, -3.18, mats.creamMetal);
  addStaticBox(0.76, 0.12, 0.68, 3.26, 0.06, -3.18, mats.creamMetal);
  for (const sy of [0.46, 0.86, 1.24]) addStaticBox(0.64, 0.02, 0.56, 3.26, sy, -3.2, mats.creamMetal);

  // Hanging Delft decorative ceramic plates & vintage brass wall clock above kitchen/fridge
  const plateMat = new THREE.MeshStandardMaterial({ map: createFramedArtTexture('decorativePlate'), roughness: 0.25 });
  for (const [px, py] of [[2.18, 1.92], [2.52, 2.08], [2.86, 1.92]]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.022, 18), plateMat);
    plate.rotation.x = Math.PI / 2;
    plate.position.set(px, py, -3.51);
    group.add(plate);
  }
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.032, 20), mats.brass);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(3.26, 2.16, -3.5);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.142, 20),
    new THREE.MeshStandardMaterial({ map: createFramedArtTexture('clockFace'), roughness: 0.35 })
  );
  clockFace.position.set(3.26, 2.16, -3.482);
  group.add(clockRim, clockFace);

  const fridgePivot = new THREE.Group();
  fridgePivot.userData.dynamic = true;
  fridgePivot.position.set(3.61, 0, -2.84);
  group.add(fridgePivot);
  const fDoorMats = [
    mats.creamMetal,
    mats.creamMetal,
    mats.creamMetal,
    mats.creamMetal,
    new THREE.MeshStandardMaterial({ map: fridgeTex, roughness: 0.3 }),
    mats.creamMetal,
  ];
  const fridgeDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.7, 0.06), fDoorMats);
  fridgeDoorMesh.position.set(-0.37, 0.86, 0);
  const fridgeUpperHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 10), mats.chrome);
  fridgeUpperHandle.position.set(-0.65, 1.44, 0.048);
  const fridgeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 10), mats.chrome);
  fridgeHandle.position.set(-0.65, 0.86, 0.048);
  const fridgeSplitSeam = new THREE.Mesh(new THREE.BoxGeometry(0.742, 0.012, 0.064), mats.black);
  fridgeSplitSeam.position.set(-0.37, 1.24, 0);
  fridgePivot.add(fridgeDoorMesh, fridgeUpperHandle, fridgeHandle, fridgeSplitSeam);
  const trifleTop = buildDetailedFridgeHardwareAndInterior({
    group,
    pivot: fridgePivot,
    doorCenterX: -0.37,
    handleX: -0.65,
    interiorX: 3.26,
    interiorZ: -3.18,
    variant: 'apt20',
    mats,
  });

  const fridgeState = { open: false, angle: 0 };
  updaters.push((dt) => {
    const target = fridgeState.open ? 1.55 : 0;
    const diff = target - fridgeState.angle;
    if (Math.abs(diff) > 0.003) {
      fridgeState.angle += diff * Math.min(1, dt * 8.5);
      fridgePivot.rotation.y = fridgeState.angle;
      return true;
    }
    fridgePivot.rotation.y = target;
    return false;
  });

  registerInteractable({
    id: 'apt20-fridge',
    name: 'Apt 20 Refrigerator',
    getActionLabel: () => (fridgeState.open ? 'Close fridge' : 'Open fridge'),
    hitMeshes: [fridgeDoorMesh, fridgeHandle, trifleTop],
    focusPoint: new THREE.Vector3(3.26, 1.0, -2.84),
    onInteract: () => {
      fridgeState.open = !fridgeState.open;
      audio.playFridge(fridgeState.open);
      onCaption(fridgeState.open ? "Fridge opened — OJ, leftovers, and Rachel's English Trifle!" : 'Closed the refrigerator.');
    },
  });

  // Round Dining Table + Chairs
  const diningRug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.12, 0.012, 32),
    new THREE.MeshStandardMaterial({ color: '#e4dccb', roughness: 0.92 })
  );
  diningRug.position.set(3.65, 0.006, -1.55);
  group.add(diningRug);
  const dTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.61, 0.048, 28), mats.oak);
  dTableTop.position.set(3.65, 0.75, -1.55);
  dTableTop.castShadow = true;
  const dPed = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.14, 0.73, 16), mats.oak);
  dPed.position.set(3.65, 0.365, -1.55);
  const fruitBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.08, 0.07, 16),
    new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.32 })
  );
  fruitBowl.position.set(3.65, 0.81, -1.55);
  group.add(dTableTop, dPed, fruitBowl);

  // Hanging wrought-iron & frosted-glass chandelier over dining table (hides in Dollhouse view)
  const chanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 8), mats.black);
  chanRod.position.set(3.65, 2.58, -1.55);
  const chanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.07, 12), mats.black);
  chanHub.position.set(3.65, 2.2, -1.55);
  const chanShadeMat = new THREE.MeshStandardMaterial({ color: '#fff4df', emissive: '#ffd596', emissiveIntensity: 0.85, roughness: 0.4, side: THREE.DoubleSide });
  group.add(chanRod, chanHub);
  arch.ceilingMeshes.push(chanRod, chanHub);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), mats.black);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = a;
    arm.position.set(3.65 + Math.cos(a) * 0.17, 2.18, -1.55 - Math.sin(a) * 0.17);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.032, 0.095, 12, 1, true), chanShadeMat);
    cup.position.set(3.65 + Math.cos(a) * 0.32, 2.22, -1.55 - Math.sin(a) * 0.32);
    group.add(arm, cup);
    arch.ceilingMeshes.push(arm, cup);
  }
  for (const [fx, fy, fz, fCol] of [
    [3.61, 0.85, -1.54, '#c8342a'],
    [3.69, 0.85, -1.58, '#e3882c'],
    [3.64, 0.855, -1.49, '#e6c838'],
    [3.68, 0.855, -1.52, '#6ca342'],
  ]) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshStandardMaterial({ color: fCol, roughness: 0.45 }));
    fruit.position.set(fx, fy, fz);
    group.add(fruit);
  }
  colliders.push({ minX: 3.0, maxX: 4.3, minZ: -2.2, maxZ: -0.9 });

  const dChairs = [
    { ang: Math.PI * 0.25, col: '#489698' },
    { ang: Math.PI * 0.75, col: '#cf9e46' },
    { ang: Math.PI * 1.25, col: '#845737' },
    { ang: Math.PI * 1.75, col: '#bd7672' },
  ];
  for (const dc of dChairs) {
    const cg = new THREE.Group();
    cg.position.set(3.65 + Math.cos(dc.ang) * 0.82, 0, -1.55 + Math.sin(dc.ang) * 0.82);
    cg.rotation.y = -dc.ang + Math.PI / 2;
    const cm = new THREE.MeshStandardMaterial({ color: dc.col, roughness: 0.56 });
    addRoundedBox(0.38, 0.045, 0.38, 0.015, 2, 0, 0.45, 0, cm, false, cg);
    addRoundedBox(0.36, 0.055, 0.04, 0.012, 2, 0, 0.86, 0.17, cm, false, cg);
    for (const sx of [-0.14, -0.05, 0.05, 0.14]) {
      addStaticBox(0.025, 0.4, 0.025, sx, 0.65, 0.17, cm, false, cg);
    }
    for (const [lx, lz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) {
      addStaticBox(0.036, 0.45, 0.036, lx, 0.225, lz, cm, false, cg);
    }
    addStaticBox(0.3, 0.02, 0.02, 0, 0.16, 0.15, cm, false, cg);
    addStaticBox(0.3, 0.02, 0.02, 0, 0.16, -0.15, cm, false, cg);
    group.add(cg);
  }

  registerInteractable({
    id: 'apt20-dining',
    name: 'Mismatched Dining Table',
    getActionLabel: () => 'Sit at dining table',
    hitMeshes: [dTableTop, fruitBowl],
    focusPoint: new THREE.Vector3(3.65, 0.78, -1.55),
    isSeat: true,
    onInteract: () => {
      onSit({
        pos: new THREE.Vector3(4.25, 1.22, -0.95),
        lookAt: new THREE.Vector3(2.8, 1.1, -1.75),
        caption: 'Seated at the mismatched dining table. Walk with WASD to stand up.',
      });
    },
  });

  // ==================== 3. APT 20 LIVING ROOM (SCULPTED BEVELED UPHOLSTERY) ====================
  const livingRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.014, 3.65),
    new THREE.MeshStandardMaterial({ map: apt20RugTex, roughness: 0.94 })
  );
  livingRug.position.set(6.15, 0.007, -1.15);
  livingRug.receiveShadow = true;
  group.add(livingRug);

  // Cream 3-Seater Sofa with RoundedBoxGeometry cushions, rolled arms & tapered legs
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(5.18, 0, -1.35);
  sofaGroup.rotation.y = Math.PI / 2;
  group.add(sofaGroup);
  addContactShadow(5.18, -1.35, 1.15, 2.28);

  addRoundedBox(2.06, 0.22, 0.88, 0.04, 2, 0, 0.2, 0, matSofa, false, sofaGroup);
  addRoundedBox(2.02, 0.5, 0.22, 0.07, 3, 0, 0.57, -0.34, matSofa, false, sofaGroup);
  addRoundedBox(0.22, 0.44, 0.88, 0.08, 3, -0.93, 0.44, 0, matSofa, false, sofaGroup);
  addRoundedBox(0.22, 0.44, 0.88, 0.08, 3, 0.93, 0.44, 0, matSofa, false, sofaGroup);
  for (const [lx, lz] of [[-0.92, -0.36], [0.92, -0.36], [-0.92, 0.36], [0.92, 0.36]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.1, 8), mats.walnut);
    leg.position.set(lx, 0.05, lz);
    sofaGroup.add(leg);
  }
  const sofaHits = [];
  for (const cx of [-0.54, 0, 0.54]) {
    sofaHits.push(addRoundedBox(0.54, 0.15, 0.68, 0.05, 3, cx, 0.39, 0.08, matSofa, false, sofaGroup));
  }
  [
    ['berry', -0.1],
    ['plum', 0.08],
    ['ochre', -0.12],
  ].forEach(([variant, tiltZ], i) => {
    const p = addRoundedBox(
      0.34,
      0.3,
      0.12,
      0.045,
      2,
      -0.62 + i * 0.62,
      0.56,
      -0.16,
      new THREE.MeshStandardMaterial({ map: createThrowPillowTexture(variant), roughness: 0.86 }),
      false,
      sofaGroup
    );
    p.rotation.x = -0.32;
    p.rotation.z = tiltZ;
  });
  colliders.push({ minX: 4.72, maxX: 5.64, minZ: -2.4, maxZ: -0.3 });

  registerInteractable({
    id: 'apt20-sofa',
    name: 'Living Room Sofa',
    getActionLabel: () => 'Sit on sofa',
    hitMeshes: sofaHits,
    focusPoint: new THREE.Vector3(5.25, 0.55, -1.35),
    isSeat: true,
    onInteract: () => {
      onSit({
        pos: new THREE.Vector3(5.26, 1.15, -1.35),
        lookAt: new THREE.Vector3(7.48, 1.15, -1.65),
        caption: "Settled onto Monica & Rachel's sofa facing the TV. Walk with WASD to stand up.",
      });
    },
  });

  // End Tables & Phone
  addRoundedBox(0.48, 0.54, 0.48, 0.02, 2, 5.18, 0.27, -2.62, mats.walnut, true);
  addCaseworkFronts({ x: 5.18, y: 0.42, z: -2.62, width: 0.48, height: 0.2, depth: 0.48, face: '+x', style: 'drawers', rows: 1, cols: 1, mat: mats.walnut });
  createLampInteractable({ id: 'apt20-sofa-n-lamp', name: 'Sofa North Lamp', x: 5.16, y: 0.54, z: -2.66, height: 0.42 });

  // Detailed 90s Cordless Phone + Answering Machine Base & Handset Antenna
  const phoneBase = addRoundedBox(0.14, 0.042, 0.19, 0.01, 2, 5.2, 0.56, -2.48, mats.black);
  const phonePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.16),
    new THREE.MeshStandardMaterial({ map: createPhoneKeypadTexture(), roughness: 0.4 })
  );
  phonePanel.rotation.x = -Math.PI / 2;
  phonePanel.position.set(5.2, 0.583, -2.48);
  const phoneHandset = addRoundedBox(0.048, 0.034, 0.165, 0.01, 2, 5.2, 0.598, -2.49, mats.black);
  const phoneAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.075, 8), mats.black);
  phoneAnt.position.set(5.215, 0.64, -2.56);
  group.add(phonePanel, phoneAnt);
  registerInteractable({
    id: 'apt20-phone',
    name: '90s Cordless Phone',
    getActionLabel: () => 'Check answering machine',
    hitMeshes: [phoneBase, phoneHandset, phonePanel],
    focusPoint: new THREE.Vector3(5.2, 0.58, -2.48),
    onInteract: () => {
      audio.playPhoneBeep();
      onCaption('Beep! "You\'ve reached Monica and Rachel—leave a message after the beep."');
    },
  });

  addStaticBox(0.48, 0.54, 0.48, 5.18, 0.27, -0.05, mats.glassBlue, true);
  createLampInteractable({ id: 'apt20-sofa-s-lamp', name: 'Sofa South Lamp', x: 5.18, y: 0.54, z: -0.05, height: 0.4, baseColor: '#7ca4b0' });

  // Pottery Barn Apothecary Coffee Table (multi-drawer apron, brass cup pulls, slatted lower shelf, turquoise floral vase & pillar candles)
  addContactShadow(6.28, -1.35, 1.05, 1.05);
  addRoundedBox(0.86, 0.045, 0.86, 0.015, 2, 6.28, 0.422, -1.35, mats.walnut, true);
  addStaticBox(0.82, 0.13, 0.82, 6.28, 0.335, -1.35, mats.walnut);
  addStaticBox(0.74, 0.022, 0.74, 6.28, 0.12, -1.35, mats.walnut);
  for (const sideX of [-0.415, 0.415]) {
    for (const dz of [-0.25, 0, 0.25]) {
      addRoundedBox(0.016, 0.095, 0.22, 0.004, 2, 6.28 + sideX, 0.335, -1.35 + dz, mats.walnut);
      addStaticBox(0.012, 0.014, 0.04, 6.28 + (sideX < 0 ? sideX - 0.01 : sideX + 0.01), 0.335, -1.35 + dz, mats.brass);
    }
  }
  for (const [lx, lz] of [[5.9, -1.72], [6.66, -1.72], [5.9, -0.98], [6.66, -0.98]]) {
    addStaticBox(0.05, 0.42, 0.05, lx, 0.21, lz, mats.walnut);
  }
  // Glazed turquoise vase with blooming stems + brass candle tray with 2 cream pillar candles
  const tableVase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.068, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.28 })
  );
  tableVase.position.set(6.08, 0.525, -1.52);
  group.add(tableVase);
  for (let f = 0; f < 5; f++) {
    const a = (f / 5) * Math.PI * 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#48763e' }));
    stem.position.set(6.08 + Math.cos(a) * 0.025, 0.64, -1.52 + Math.sin(a) * 0.025);
    stem.rotation.z = -Math.cos(a) * 0.25;
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 8, 8),
      new THREE.MeshStandardMaterial({ color: f % 2 === 0 ? '#e3b252' : '#d86e82', roughness: 0.7 })
    );
    bloom.position.set(6.08 + Math.cos(a) * 0.042, 0.695, -1.52 + Math.sin(a) * 0.042);
    group.add(stem, bloom);
  }
  const candleTray = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.01, 16), mats.brass);
  candleTray.position.set(6.46, 0.45, -1.12);
  group.add(candleTray);
  for (const [cx, cz, ch] of [[6.43, -1.14, 0.09], [6.49, -1.1, 0.065]]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, ch, 10), new THREE.MeshStandardMaterial({ color: '#f3ebd8', roughness: 0.45 }));
    c.position.set(cx, 0.455 + ch * 0.5, cz);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), new THREE.MeshStandardMaterial({ color: '#ffdf88', emissive: '#ffaa38', emissiveIntensity: 1.5 }));
    fl.position.set(cx, 0.465 + ch, cz);
    group.add(c, fl);
  }
  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.012, 16),
    new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.4 })
  );
  coaster.position.set(6.36, 0.451, -1.2);
  const mugGroup = new THREE.Group();
  mugGroup.userData.dynamic = true;
  mugGroup.position.set(6.16, 0.445, -1.38);
  mugGroup.rotation.y = Math.PI * 0.65;
  group.add(mugGroup);
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.042, 0.096, 16),
    new THREE.MeshStandardMaterial({ color: '#df923c', roughness: 0.3 })
  );
  mugBody.position.y = 0.048;
  const mugRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.005, 8, 18),
    new THREE.MeshStandardMaterial({ color: '#df923c', roughness: 0.28 })
  );
  mugRim.rotation.x = Math.PI / 2;
  mugRim.position.y = 0.098;
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.007, 8, 14, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#df923c', roughness: 0.3 })
  );
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.044, 0.052, 0);
  const mugCoffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.039, 0.039, 0.004, 16),
    new THREE.MeshStandardMaterial({ color: '#241108', roughness: 0.42 })
  );
  mugCoffee.position.y = 0.098;
  mugGroup.add(mugBody, mugRim, mugHandle, mugCoffee);

  const coasterState = { onCoaster: false, t: 0 };
  updaters.push((dt) => {
    const target = coasterState.onCoaster ? 1 : 0;
    if (Math.abs(target - coasterState.t) > 0.005) {
      coasterState.t += (target - coasterState.t) * Math.min(1, dt * 10);
      mugGroup.position.x = THREE.MathUtils.lerp(6.16, 6.36, coasterState.t);
      mugGroup.position.z = THREE.MathUtils.lerp(-1.38, -1.2, coasterState.t);
      mugGroup.position.y = THREE.MathUtils.lerp(0.445, 0.456, coasterState.t);
      return true;
    }
    return false;
  });

  registerInteractable({
    id: 'apt20-coaster',
    name: "Monica's Coaster & Mug",
    getActionLabel: () => (coasterState.onCoaster ? 'Move mug off coaster' : 'Place mug on coaster'),
    hitMeshes: [coaster, mugBody],
    focusPoint: new THREE.Vector3(6.28, 0.48, -1.3),
    onInteract: () => {
      coasterState.onCoaster = !coasterState.onCoaster;
      audio.playClink();
      onCaption(coasterState.onCoaster ? 'Mug placed neatly on the coaster — Monica approves!' : 'Living dangerously without a coaster on the wood table.');
    },
  });

  // Coffee table book stack & detailed TV remote beside coaster & mug
  addStaticBox(0.24, 0.022, 0.3, 6.12, 0.456, -1.16, new THREE.MeshStandardMaterial({ color: '#8f3932', roughness: 0.72 }));
  addStaticBox(0.21, 0.02, 0.27, 6.13, 0.477, -1.17, new THREE.MeshStandardMaterial({ color: '#396778', roughness: 0.72 }));
  // Note: coffee table decor cleanly paired above with vase & pillar candles
  addRoundedBox(0.048, 0.016, 0.15, 0.005, 2, 6.46, 0.453, -1.52, mats.black);
  for (let b = 0; b < 6; b++) {
    addStaticBox(0.008, 0.006, 0.008, 6.448 + (b % 2) * 0.022, 0.462, -1.57 + Math.floor(b / 2) * 0.022, new THREE.MeshStandardMaterial({ color: b === 0 ? '#d83832' : '#9ca2aa' }));
  }

  // North Cream Armchair with rolled arms & woven plum pillow
  addRoundedBox(0.76, 0.24, 0.74, 0.06, 3, 6.15, 0.26, -3.02, matSofa, true);
  addRoundedBox(0.76, 0.48, 0.18, 0.06, 3, 6.15, 0.56, -3.31, matSofa);
  addRoundedBox(0.16, 0.38, 0.74, 0.06, 3, 5.79, 0.42, -3.02, matSofa);
  addRoundedBox(0.16, 0.38, 0.74, 0.06, 3, 6.51, 0.42, -3.02, matSofa);
  const nPillow = addRoundedBox(0.28, 0.26, 0.1, 0.04, 2, 6.15, 0.5, -3.12, new THREE.MeshStandardMaterial({ map: createThrowPillowTexture('plum'), roughness: 0.86 }));
  nPillow.rotation.x = 0.28;
  nPillow.rotation.z = 0.08;

  // SE Peach Armchair with rolled arms & Legged Tufted Green Ottoman
  const peachGroup = new THREE.Group();
  peachGroup.position.set(6.92, 0, 0.42);
  peachGroup.rotation.y = -2.35;
  group.add(peachGroup);
  const matPeach = new THREE.MeshPhysicalMaterial({
    color: '#d48a76',
    roughness: 0.85,
    sheen: 0.45,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#fff5ea'),
  });
  const peachSeat = addRoundedBox(0.74, 0.24, 0.72, 0.06, 3, 0, 0.26, 0, matPeach, false, peachGroup);
  addRoundedBox(0.74, 0.48, 0.18, 0.06, 3, 0, 0.56, -0.28, matPeach, false, peachGroup);
  addRoundedBox(0.16, 0.38, 0.72, 0.06, 3, -0.35, 0.42, 0, matPeach, false, peachGroup);
  addRoundedBox(0.16, 0.38, 0.72, 0.06, 3, 0.35, 0.42, 0, matPeach, false, peachGroup);

  const ottomanMat = new THREE.MeshStandardMaterial({ color: '#589853', roughness: 0.85 });
  const greenOttoman = addRoundedBox(0.56, 0.26, 0.46, 0.06, 3, 6.42, 0.21, -0.05, ottomanMat, true);
  for (const [lx, lz] of [[6.2, -0.22], [6.64, -0.22], [6.2, 0.12], [6.64, 0.12]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, 0.085, 8), mats.walnut);
    leg.position.set(lx, 0.042, lz);
    group.add(leg);
  }
  const ottTuft = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), new THREE.MeshStandardMaterial({ color: '#41783d', roughness: 0.7 }));
  ottTuft.scale.set(1, 0.45, 1);
  ottTuft.position.set(6.42, 0.34, -0.05);
  group.add(ottTuft);
  colliders.push({ minX: 6.52, maxX: 7.32, minZ: 0.02, maxZ: 0.82 });
  // Slatted walnut magazine rack filled with glossy magazines beside peach armchair
  addStaticBox(0.32, 0.024, 0.16, 7.46, 0.012, 0.78, mats.walnut);
  for (const dz of [-0.07, 0.07]) addStaticBox(0.3, 0.26, 0.016, 7.46, 0.14, 0.78 + dz, mats.walnut);
  for (const [mz, mc] of [[0.75, '#4ea3a6'], [0.78, '#c84842'], [0.81, '#e6c04c']]) {
    addStaticBox(0.26, 0.28, 0.014, 7.46, 0.18, mz, new THREE.MeshStandardMaterial({ color: mc, roughness: 0.45 }));
  }

  registerInteractable({
    id: 'apt20-peach-chair',
    name: 'Peach Armchair & Ottoman',
    getActionLabel: () => 'Sit in armchair',
    hitMeshes: [peachSeat, greenOttoman],
    focusPoint: new THREE.Vector3(6.92, 0.45, 0.42),
    isSeat: true,
    onInteract: () => {
      onSit({
        pos: new THREE.Vector3(6.92, 1.15, 0.42),
        lookAt: new THREE.Vector3(5.3, 1.1, -1.3),
        caption: 'Lounging in the peach armchair with feet up on the green ottoman.',
      });
    },
  });

  // TV Console + Beveled CRT TV + JOUETS Poster
  addContactShadow(7.44, -1.75, 0.55, 1.45);
  addRoundedBox(0.46, 0.62, 1.38, 0.02, 2, 7.44, 0.31, -1.75, mats.walnut, true);
  addCaseworkFronts({ x: 7.44, y: 0.31, z: -1.75, width: 0.46, height: 0.58, depth: 1.38, face: '-x', style: 'cabinets', cols: 3, mat: mats.walnut });
  const consolePlant = addPottedPlant(7.44, -2.22, 0.72);
  consolePlant.position.y = 0.62;

  const { syncGlow: syncTv20Glow } = buildDetailedCRTAndVCR({
    group,
    x: 7.44,
    y: 0.87,
    z: -1.52,
    rotY: -Math.PI / 2,
    screenW: 0.54,
    screenH: 0.38,
    tvController,
    mats,
    id: 'apt20-tv',
    name: 'Apt 20 CRT Television',
    registerInteractable,
    audio,
    onCaption,
    glowPos: new THREE.Vector3(6.9, 0.92, -1.52),
  });

  addFramedArt(jouetsTex, 0.78, 1.02, 7.71, 2.02, -1.65, -Math.PI / 2);
  addFramedArt(createFramedArtTexture('cuisine'), 0.56, 0.72, 1.11, 1.82, -0.18, Math.PI / 2);
  addFramedArt(createFramedArtTexture('frenchWine'), 0.56, 0.72, 5.35, 1.66, 1.21, Math.PI, arch.southCutawayMeshes);

  // Tall 5-Shelf Vintage Walnut Bookcase (x = 7.52, z = -3.10) stocked with books, wicker baskets & ceramic pitchers
  addStaticBox(0.03, 1.88, 0.88, 7.68, 0.94, -3.1, mats.walnut);
  for (const sz of [-3.52, -2.68]) addStaticBox(0.34, 1.88, 0.032, 7.52, 0.94, sz, mats.walnut);
  addRoundedBox(0.38, 0.045, 0.92, 0.012, 2, 7.52, 1.88, -3.1, mats.walnut);
  for (const sy of [0.06, 0.48, 0.9, 1.32, 1.68]) {
    addStaticBox(0.32, 0.028, 0.84, 7.52, sy, -3.1, mats.walnut);
  }
  const bkShelfMat = new THREE.MeshStandardMaterial({ map: bookTex, roughness: 0.78 });
  for (const [sy, sz, sw] of [[0.61, -3.26, 0.34], [1.03, -2.92, 0.36], [1.45, -3.24, 0.32]]) {
    addStaticBox(0.22, 0.22, sw, 7.5, sy, sz, bkShelfMat);
  }
  addRoundedBox(0.24, 0.18, 0.28, 0.015, 2, 7.5, 0.16, -2.94, new THREE.MeshStandardMaterial({ map: createWickerTexture(), roughness: 0.88 }));
  const sPitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.062, 0.18, 12), new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.32 }));
  sPitcher.position.set(7.5, 1.01, -3.36);
  const sPotTop = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.045, 0.11, 10), new THREE.MeshStandardMaterial({ color: '#a85738', roughness: 0.78 }));
  sPotTop.position.set(7.5, 1.75, -2.92);
  group.add(sPitcher, sPotTop);
  colliders.push({ minX: 7.32, maxX: 7.72, minZ: -3.56, maxZ: -2.64 });

  // South Living Room Credenza + Detailed Vinyl Turntable + Floor Lamp
  createLampInteractable({ id: 'apt20-floor-lamp', name: 'Apt 20 Floor Lamp', x: 3.45, y: 0, z: 0.92, height: 1.54, hasBasePole: true });
  addPottedPlant(4.2, 0.94, 0.9);
  addRoundedBox(1.1, 0.76, 0.42, 0.02, 2, 5.35, 0.38, 0.96, mats.walnut, true);
  addCaseworkFronts({ x: 5.35, y: 0.38, z: 0.96, width: 1.1, height: 0.72, depth: 0.42, face: '-z', style: 'cabinets', cols: 3, mat: mats.walnut });
  buildDetailedTurntable({
    group,
    x: 5.35,
    y: 0.76,
    z: 0.96,
    mats,
    updaters,
    registerInteractable,
    audio,
    onCaption,
  });

  // ==================== 4. NORTH WINDOW NOOK, BALCONY, SECRET CLOSET & BATH ====================
  addStaticBox(1.35, 0.012, 0.95, 6.45, 0.006, -4.62, new THREE.MeshStandardMaterial({ color: '#dfd6c8', roughness: 0.92 }));
  addRoundedBox(1.1, 0.05, 0.56, 0.015, 2, 6.45, 0.74, -4.65, mats.oak, true);
  addRoundedBox(1.02, 0.12, 0.48, 0.01, 2, 6.45, 0.66, -4.65, mats.oak);
  addCaseworkFronts({ x: 6.45, y: 0.66, z: -4.65, width: 1.02, height: 0.12, depth: 0.48, face: '+z', style: 'drawers', rows: 1, cols: 2, mat: mats.oak });
  for (const [lx, lz] of [[5.95, -4.88], [6.95, -4.88], [5.95, -4.42], [6.95, -4.42]]) {
    addStaticBox(0.05, 0.74, 0.05, lx, 0.37, lz, mats.oak);
  }
  // Writing desk accessories: green banker's lamp, pen cup + pencils, open notebook, envelopes, mini frame & wicker bin
  const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 14), mats.brass);
  bBase.position.set(6.12, 0.775, -4.78);
  const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), mats.brass);
  bPost.position.set(6.12, 0.89, -4.78);
  const bShade = addRoundedBox(0.16, 0.065, 0.09, 0.02, 2, 6.12, 1.01, -4.74, new THREE.MeshStandardMaterial({ color: '#2b6b48', emissive: '#62b37d', emissiveIntensity: 0.35, roughness: 0.35 }));
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.085, 12), new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.4 }));
  penCup.position.set(6.72, 0.808, -4.76);
  group.add(bBase, bPost, penCup);
  for (const [px, pz, pc] of [[6.71, -4.76, '#e0c040'], [6.73, -4.75, '#4278b8'], [6.715, -4.775, '#c84842'], [6.735, -4.77, '#4c8c58']]) {
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), new THREE.MeshStandardMaterial({ color: pc }));
    pen.position.set(px, 0.84, pz);
    pen.rotation.z = (px - 6.72) * 8;
    group.add(pen);
  }
  addStaticBox(0.24, 0.014, 0.18, 6.46, 0.772, -4.58, new THREE.MeshStandardMaterial({ color: '#f4efe4', roughness: 0.82 }));
  addStaticBox(0.16, 0.012, 0.1, 6.78, 0.771, -4.56, new THREE.MeshStandardMaterial({ color: '#eae2d0', roughness: 0.8 }));
  addStaticBox(0.2, 0.24, 0.18, 6.08, 0.12, -4.68, new THREE.MeshStandardMaterial({ map: createWickerTexture(), roughness: 0.88 }));
  const pinkChairMat = new THREE.MeshStandardMaterial({ color: '#c85e7c', roughness: 0.82 });
  addRoundedBox(0.42, 0.06, 0.42, 0.018, 2, 6.45, 0.45, -4.18, pinkChairMat);
  addRoundedBox(0.42, 0.06, 0.05, 0.015, 2, 6.45, 0.84, -3.99, pinkChairMat);
  for (const sx of [6.3, 6.45, 6.6]) addStaticBox(0.03, 0.38, 0.03, sx, 0.64, -3.99, pinkChairMat);
  for (const [lx, lz] of [[6.28, -4.34], [6.62, -4.34], [6.28, -4.02], [6.62, -4.02]]) {
    addStaticBox(0.038, 0.44, 0.038, lx, 0.22, lz, mats.oak);
  }
  // Window nook reading armchair (with back & arms) + 4 colorful window seat pillows
  const matNookChair = new THREE.MeshStandardMaterial({ color: '#ddd096', roughness: 0.85 });
  addRoundedBox(0.64, 0.24, 0.64, 0.06, 3, 5.52, 0.24, -4.55, matNookChair, true);
  addRoundedBox(0.64, 0.42, 0.16, 0.05, 2, 5.52, 0.48, -4.8, matNookChair);
  addRoundedBox(0.14, 0.34, 0.64, 0.05, 2, 5.22, 0.36, -4.55, matNookChair);
  addRoundedBox(0.14, 0.34, 0.64, 0.05, 2, 5.82, 0.36, -4.55, matNookChair);
  ['#c8548c', '#e8dfd0', '#ddb44d', '#7c5c9e'].forEach((col, i) => {
    const wp = addRoundedBox(
      0.34,
      0.26,
      0.11,
      0.04,
      2,
      5.75 + i * 0.48,
      0.66,
      -5.38,
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.86 })
    );
    wp.rotation.x = 0.2;
    wp.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
  });

  createHingedDoor({
    id: 'balcony-door',
    name: 'Balcony Glass Door',
    hingeX: 5.1,
    hingeZ: -5.75,
    width: 0.83,
    height: 2.28,
    axis: 'z',
    dir: -1,
    openDeltaY: -1.45,
    doorMat: mats.glassBlue,
    extraBuilder: (dg) => {
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.1, 0.83), mats.creamTrim);
      fTop.position.set(0, 2.23, -0.415);
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.18, 0.83), mats.creamTrim);
      fBot.position.set(0, 0.09, -0.415);
      const fMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.8), mats.creamTrim);
      fMid.position.set(0, 1.15, -0.415);
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.1), mats.brass);
      latch.position.set(0, 1.02, -0.73);
      dg.add(fTop, fBot, fMid, latch);
    },
  });

  const stringSwitch = addStaticBox(0.05, 0.14, 0.08, 5.14, 1.24, -5.65, mats.creamTrim);
  const stringState = { on: true };
  registerInteractable({
    id: 'balcony-lights',
    name: 'Balcony String Lights',
    getActionLabel: () => (stringState.on ? 'Turn off lights' : 'Turn on lights'),
    hitMeshes: [stringSwitch, ...arch.balconyBulbs],
    focusPoint: new THREE.Vector3(6.6, 2.4, -7.7),
    maxDist: 4.5,
    onInteract: () => {
      stringState.on = !stringState.on;
      for (const b of arch.balconyBulbs) b.material.emissiveIntensity = stringState.on ? 1.0 : 0;
      audio.playSwitch();
      onCaption(`Balcony fairy lights switched ${stringState.on ? 'on' : 'off'}.`);
    },
  });

  // Detailed 3-legged Balcony Brass Telescope (tripod legs, yoke, dew shield, finderscope, eyepiece)
  const scopeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.56, 14), mats.brass);
  scopeBarrel.position.set(6.85, 1.24, -7.35);
  scopeBarrel.rotation.x = Math.PI / 2 - 0.12;
  const scopeShield = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.1, 14), mats.brass);
  scopeShield.position.set(6.85, 1.275, -7.64);
  scopeShield.rotation.x = Math.PI / 2 - 0.12;
  const scopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.01, 14), mats.glassBlue);
  scopeLens.position.set(6.85, 1.28, -7.68);
  scopeLens.rotation.x = Math.PI / 2 - 0.12;
  const scopeFinder = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.18, 10), mats.black);
  scopeFinder.position.set(6.88, 1.3, -7.36);
  scopeFinder.rotation.x = Math.PI / 2 - 0.12;
  const scopeEyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 10), mats.black);
  scopeEyepiece.position.set(6.85, 1.22, -7.06);
  scopeEyepiece.rotation.x = 0.7;
  const scopeHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 12), mats.black);
  scopeHub.position.set(6.85, 1.15, -7.35);
  const scopeLegs = [scopeHub];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 1.22, 8), mats.walnut);
    leg.position.set(6.85 + Math.sin(a) * 0.22, 0.56, -7.35 + Math.cos(a) * 0.22);
    leg.rotation.z = Math.sin(a) * 0.36;
    leg.rotation.x = -Math.cos(a) * 0.36;
    group.add(leg);
    scopeLegs.push(leg);
  }
  group.add(scopeBarrel, scopeShield, scopeLens, scopeFinder, scopeEyepiece, scopeHub);
  registerInteractable({
    id: 'balcony-scope',
    name: 'Balcony Telescope',
    getActionLabel: () => 'Look across Greenwich Village',
    hitMeshes: [scopeBarrel, scopeShield, ...scopeLegs],
    focusPoint: new THREE.Vector3(6.85, 1.24, -7.35),
    onInteract: () => {
      audio.playChime();
      onBinoculars();
    },
  });
  addPottedPlant(7.65, -7.35, 0.9);

  // Balcony Wrought-Iron Bistro Table + 2 Chairs + Terracotta Railing Flower Planters
  const bTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 20), mats.black);
  bTableTop.position.set(5.95, 0.72, -7.15);
  const bTablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.7, 10), mats.black);
  bTablePed.position.set(5.95, 0.36, -7.15);
  const bTableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.024, 16), mats.black);
  bTableBase.position.set(5.95, 0.012, -7.15);
  group.add(bTableTop, bTablePed, bTableBase);
  for (const [mx, mz, mc] of [[5.86, -7.12, '#e8dfd2'], [6.05, -7.18, '#4ea3a6']]) {
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.075, 12), new THREE.MeshStandardMaterial({ color: mc, roughness: 0.35 }));
    bm.position.set(mx, 0.77, mz);
    group.add(bm);
  }
  colliders.push({ minX: 5.62, maxX: 6.28, minZ: -7.48, maxZ: -6.82 });
  for (const [cx, cz, rot] of [[5.52, -7.12, Math.PI / 2], [6.38, -7.12, -Math.PI / 2]]) {
    const bcg = new THREE.Group();
    bcg.position.set(cx, 0, cz);
    bcg.rotation.y = rot;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.024, 16), mats.black);
    seat.position.y = 0.44;
    const backArc = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 16, Math.PI), mats.black);
    backArc.position.set(0, 0.74, -0.17);
    bcg.add(seat, backArc);
    for (const [lx, lz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
      addStaticBox(0.02, 0.44, 0.02, lx, 0.22, lz, mats.black, false, bcg);
    }
    group.add(bcg);
  }
  const terraMat = new THREE.MeshStandardMaterial({ color: '#a85738', roughness: 0.8 });
  const leafPlMat = new THREE.MeshStandardMaterial({ color: '#457a3b', roughness: 0.75 });
  for (const rx of [5.85, 7.25]) {
    addRoundedBox(0.56, 0.16, 0.18, 0.02, 2, rx, 0.98, -7.74, terraMat);
    for (let f = 0; f < 5; f++) {
      const lx = rx - 0.2 + f * 0.1;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), leafPlMat);
      tuft.position.set(lx, 1.09, -7.74);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshStandardMaterial({ color: f % 2 === 0 ? '#d8546a' : '#e8be4c', roughness: 0.7 })
      );
      bloom.position.set(lx + 0.01, 1.15, -7.74);
      group.add(tuft, bloom);
    }
  }

  // North Hallway, Secret Closet & Bath 20
  addStaticBox(0.75, 0.012, 2.8, 4.45, 0.006, -5.25, new THREE.MeshStandardMaterial({ color: '#e4dcce', roughness: 0.92 }));
  addRoundedBox(0.36, 0.44, 0.92, 0.02, 2, 4.02, 0.22, -5.5, matTurquoise, true);
  addPottedPlant(4.85, -6.55, 0.88);

  createHingedDoor({
    id: 'secret-closet',
    name: "Monica's Secret Closet",
    hingeX: 4.85,
    hingeZ: -6.9,
    width: 0.8,
    height: 2.18,
    axis: 'x',
    dir: -1,
    openDeltaY: 1.48,
    doorMat: mats.creamDoor,
    onToggleAudio: 'closet',
    customCaption: (open) =>
      open
        ? "Monica's Secret Closet! Everything spotless outside… total chaos inside."
        : 'Shut the secret closet door before anyone notices!',
  });

  // Monica's Secret Closet Chaotic Clutter (boxes w/ tape, suitcases, ironing board, canister vacuum, gift-wrap rolls, tennis racket & overloaded top shelf)
  const cardMat = new THREE.MeshStandardMaterial({ color: '#b48a58', roughness: 0.86 });
  const tapeMat = new THREE.MeshStandardMaterial({ color: '#d4b882', roughness: 0.55 });
  for (const [bx, by, bz, bw, bh, bd, rot] of [
    [4.12, 0.18, -7.98, 0.34, 0.36, 0.34, 0.18],
    [4.14, 0.51, -8.0, 0.28, 0.3, 0.28, -0.22],
    [4.56, 0.16, -8.1, 0.38, 0.32, 0.32, -0.14],
    [4.54, 0.45, -8.12, 0.3, 0.26, 0.28, 0.32],
    [4.6, 0.69, -8.08, 0.24, 0.22, 0.24, -0.4],
  ]) {
    const box = addStaticBox(bw, bh, bd, bx, by, bz, cardMat);
    box.rotation.y = rot;
    const tape = addStaticBox(bw * 0.98, 0.01, 0.045, bx, by + bh * 0.5 + 0.002, bz, tapeMat);
    tape.rotation.y = rot;
  }
  // Vintage leather suitcases stacked on right
  addRoundedBox(0.36, 0.16, 0.48, 0.025, 2, 4.78, 0.08, -7.92, new THREE.MeshStandardMaterial({ color: '#7a4b32', roughness: 0.65 }));
  addRoundedBox(0.32, 0.14, 0.42, 0.025, 2, 4.76, 0.23, -7.94, new THREE.MeshStandardMaterial({ color: '#457678', roughness: 0.65 }));
  // Leaning patterned ironing board against west closet wall
  const ironBoard = addRoundedBox(0.1, 1.18, 0.34, 0.025, 2, 4.0, 0.6, -7.52, new THREE.MeshStandardMaterial({ color: '#d8d0c4', roughness: 0.8 }));
  ironBoard.rotation.z = -0.12;
  // Upright vacuum cleaner & hose
  const vacBody = addRoundedBox(0.24, 0.34, 0.22, 0.04, 2, 4.82, 0.2, -7.45, new THREE.MeshStandardMaterial({ color: '#b53d38', roughness: 0.4 }));
  const vacPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 8), mats.chrome);
  vacPole.position.set(4.82, 0.65, -7.48);
  group.add(vacPole);
  // Gift-wrap rolls in corner bin & upper overloaded shelf
  const wrapBin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.32, 12), mats.creamTrim);
  wrapBin.position.set(4.42, 0.16, -7.56);
  group.add(wrapBin);
  for (const [dx, wc] of [[-0.04, '#bd4858'], [0, '#4ea3a6'], [0.04, '#d8aa44']]) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.65, 8), new THREE.MeshStandardMaterial({ color: wc, roughness: 0.5 }));
    roll.position.set(4.42 + dx, 0.42, -7.56);
    roll.rotation.z = dx * 2;
    group.add(roll);
  }
  addStaticBox(1.12, 0.035, 0.44, 4.45, 1.65, -8.12, mats.creamTrim);
  for (const [sx, sc] of [[4.05, '#bd5040'], [4.38, '#d6b050'], [4.72, '#735799']]) {
    addRoundedBox(0.26, 0.22, 0.3, 0.02, 2, sx, 1.78, -8.12, new THREE.MeshStandardMaterial({ color: sc, roughness: 0.72 }));
  }

  createHingedDoor({
    id: 'apt20-bath-door',
    name: 'Apt 20 Bathroom Door',
    hingeX: 3.8,
    hingeZ: -4.3,
    width: 0.8,
    height: 2.18,
    axis: 'z',
    dir: -1,
    openDeltaY: 1.48,
    doorMat: mats.creamDoor,
  });

  // Oval Clawfoot Bathtub
  const tubGroup20 = new THREE.Group();
  tubGroup20.position.set(2.8, 0, -4.08);
  group.add(tubGroup20);
  const tubPorcelain = new THREE.MeshPhysicalMaterial({
    color: '#f6f3ef',
    roughness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const tubShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.36, 0.52, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: '#f6f3ef', roughness: 0.18, side: THREE.DoubleSide })
  );
  tubShell.scale.set(1.65, 1, 0.95);
  tubShell.position.y = 0.34;
  const tubRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 12, 28), tubPorcelain);
  tubRim.rotation.x = Math.PI / 2;
  tubRim.scale.set(1.65, 0.95, 1);
  tubRim.position.y = 0.6;
  const tubBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 24), tubPorcelain);
  tubBottom.scale.set(1.6, 1, 0.92);
  tubBottom.position.y = 0.1;
  tubGroup20.add(tubShell, tubRim, tubBottom);
  for (const [fx, fz] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mats.brass);
    foot.position.set(fx, 0.055, fz);
    tubGroup20.add(foot);
  }
  colliders.push({ minX: 2.05, maxX: 3.55, minZ: -4.55, maxZ: -3.65 });

  const tubFaucet20 = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.48, 0.52, -4.08),
        new THREE.Vector3(3.48, 0.78, -4.08),
        new THREE.Vector3(3.38, 0.82, -4.08),
        new THREE.Vector3(3.35, 0.75, -4.08),
      ]),
      12,
      0.014,
      8,
      false
    ),
    mats.brass
  );
  group.add(tubFaucet20);
  for (const tz of [-4.16, -4.0]) {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 8), mats.brass);
    h.position.set(3.48, 0.66, tz);
    group.add(h);
  }

  // Tall brass shower riser, curved gooseneck, bell showerhead & wrap-around oval brass curtain ring
  const riser20 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.4, 10), mats.brass);
  riser20.position.set(3.48, 1.42, -4.08);
  const showerHead20 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.052, 0.055, 14), mats.brass);
  showerHead20.position.set(3.32, 2.02, -4.08);
  showerHead20.rotation.z = 0.52;
  const swanNeck20 = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.48, 2.12, -4.08),
        new THREE.Vector3(3.42, 2.17, -4.08),
        new THREE.Vector3(3.34, 2.08, -4.08),
      ]),
      8,
      0.011,
      8,
      false
    ),
    mats.brass
  );
  const curtainLoop20 = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.013, 10, 36), mats.brass);
  curtainLoop20.rotation.x = Math.PI / 2;
  curtainLoop20.scale.set(1.62, 0.94, 1);
  curtainLoop20.position.set(2.8, 2.12, -4.08);
  const loopWallBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 8), mats.brass);
  loopWallBrace.rotation.x = Math.PI / 2;
  loopWallBrace.position.set(2.8, 2.12, -3.72);
  group.add(riser20, showerHead20, swanNeck20, curtainLoop20, loopWallBrace);
  for (const rx of [2.35, 3.25]) {
    const rodHanger = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 8), mats.brass);
    rodHanger.position.set(rx, 2.48, -4.08);
    group.add(rodHanger);
  }

  // Pleated vintage floral shower curtain wrapped around south/west/east of tub (pulled open along north front)
  const floralCurtainMat = new THREE.MeshStandardMaterial({
    map: createShowerCurtainTexture('floral'),
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i <= 14; i++) {
    const theta = -0.14 * Math.PI + (i / 14) * (1.28 * Math.PI);
    const px = 2.8 + Math.cos(theta) * 0.665;
    const pz = -4.08 + Math.sin(theta) * 0.388;
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.86, 10), floralCurtainMat);
    fold.position.set(px, 1.18, pz);
    fold.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0035, 6, 10), mats.brass);
    ring.rotation.y = theta;
    ring.position.set(px, 2.12, pz);
    group.add(fold, ring);
  }

  // Wooden bath caddy across tub rim with scented jar candle, amber bath oil & sponge
  addStaticBox(0.2, 0.024, 0.76, 2.65, 0.625, -4.08, mats.oak);
  const bathCandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.03, 0.065, 12),
    new THREE.MeshStandardMaterial({ color: '#f5ead6', roughness: 0.4 })
  );
  bathCandle.position.set(2.65, 0.67, -4.22);
  const candleGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffaa38', emissiveIntensity: 1.5 })
  );
  candleGlow.position.set(2.65, 0.715, -4.22);
  const oilBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.11, 10),
    new THREE.MeshPhysicalMaterial({ color: '#c47b38', transparent: true, opacity: 0.82, roughness: 0.15 })
  );
  oilBottle.position.set(2.65, 0.692, -3.96);
  const bathSponge = addRoundedBox(0.09, 0.045, 0.065, 0.016, 2, 2.65, 0.66, -4.09, new THREE.MeshStandardMaterial({ color: '#e6ca7a', roughness: 0.94 }));
  group.add(bathCandle, candleGlow, oilBottle);

  // Plush plum woven oval bath mat in front of tub
  const bathMat20 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.014, 24),
    new THREE.MeshStandardMaterial({ color: '#7a5a8c', roughness: 0.94 })
  );
  bathMat20.scale.set(1.35, 1, 0.8);
  bathMat20.position.set(2.62, 0.007, -4.64);
  bathMat20.receiveShadow = true;
  group.add(bathMat20);

  // S3E5 "The One With Frank Jr." Clean Original Floor Tile Patch + Interactive Slideable Wicker Hamper
  const cleanTilePatch = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.36),
    new THREE.MeshStandardMaterial({
      map: createCheckeredBathTileTexture({ repeatX: 0.75, repeatY: 0.65 }).map,
      color: '#fffbf2',
      emissive: '#f5ebd8',
      emissiveIntensity: 0.12,
      roughness: 0.25,
    })
  );
  cleanTilePatch.rotation.x = -Math.PI / 2;
  cleanTilePatch.position.set(2.08, 0.004, -4.88);
  cleanTilePatch.receiveShadow = true;
  group.add(cleanTilePatch);

  const wickerTex = createWickerTexture();
  const matWicker = new THREE.MeshStandardMaterial({ map: wickerTex, roughness: 0.86 });
  const hamperGroup = new THREE.Group();
  hamperGroup.userData.dynamic = true;
  hamperGroup.position.set(2.08, 0, -4.88);
  group.add(hamperGroup);
  const hamperBody = addRoundedBox(0.36, 0.54, 0.32, 0.03, 2, 0, 0.27, 0, matWicker, false, hamperGroup);
  const hamperRim = addRoundedBox(0.38, 0.04, 0.34, 0.015, 2, 0, 0.54, 0, mats.walnut, false, hamperGroup);
  const hamperLid = addRoundedBox(0.37, 0.035, 0.33, 0.015, 2, 0, 0.575, 0, matWicker, false, hamperGroup);
  const hamperStrap = addStaticBox(0.06, 0.08, 0.014, 0, 0.51, 0.172, mats.walnut, false, hamperGroup);

  const hamperState = { moved: false, t: 0 };
  updaters.push((dt) => {
    const target = hamperState.moved ? 1 : 0;
    if (Math.abs(target - hamperState.t) > 0.005) {
      hamperState.t += (target - hamperState.t) * Math.min(1, dt * 8);
      hamperGroup.position.x = THREE.MathUtils.lerp(2.08, 2.52, hamperState.t);
      return true;
    }
    hamperGroup.position.x = THREE.MathUtils.lerp(2.08, 2.52, target);
    return false;
  });

  registerInteractable({
    id: 'apt20-hamper',
    name: "Monica's Laundry Hamper",
    getActionLabel: () => (hamperState.moved ? 'Put hamper back' : 'Move hamper'),
    hitMeshes: [hamperBody, hamperLid, hamperRim],
    focusPoint: new THREE.Vector3(2.08, 0.35, -4.88),
    onInteract: () => {
      hamperState.moved = !hamperState.moved;
      audio.playDoor(hamperState.moved);
      onCaption(
        hamperState.moved
          ? 'Look under the hamper — the bright original color the bathroom tiles used to be!'
          : 'Slid the wicker hamper back over the clean floor patch.'
      );
    },
  });

  const water20 = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 20),
    new THREE.MeshPhysicalMaterial({ color: '#7ed0db', transparent: true, opacity: 0.7, roughness: 0.12 })
  );
  water20.userData.dynamic = true;
  water20.rotation.x = -Math.PI / 2;
  water20.scale.set(1.6, 0.9, 1);
  water20.position.set(2.8, 0.15, -4.08);
  water20.visible = false;
  group.add(water20);

  const tub20State = { filled: false, level: 0 };
  updaters.push((dt) => {
    const target = tub20State.filled ? 1 : 0;
    if (Math.abs(target - tub20State.level) > 0.005) {
      tub20State.level += (target - tub20State.level) * Math.min(1, dt * 1.8);
      water20.visible = tub20State.level > 0.03;
      water20.position.y = THREE.MathUtils.lerp(0.15, 0.5, tub20State.level);
      return true;
    }
    return false;
  });

  registerInteractable({
    id: 'apt20-tub',
    name: 'Apt 20 Clawfoot Tub',
    getActionLabel: () => (tub20State.filled ? 'Drain bath' : 'Draw bubble bath'),
    hitMeshes: [tubShell, tubRim, tubFaucet20, water20],
    focusPoint: new THREE.Vector3(2.8, 0.55, -4.08),
    onInteract: () => {
      tub20State.filled = !tub20State.filled;
      audio.playWater(tub20State.filled);
      onCaption(tub20State.filled ? 'Drawing a warm bubble bath!' : 'Draining the clawfoot bathtub.');
    },
  });

  addRoundedBox(0.56, 0.12, 0.42, 0.03, 2, 3.22, 0.78, -5.66, tubPorcelain, true);
  buildDetailedSink({
    parent: group,
    x: 3.22,
    y: 0.84,
    z: -5.66,
    width: 0.5,
    depth: 0.36,
    rotY: 0,
    style: 'bath',
    mats,
    hardwareMat: mats.brass,
  });
  const sinkPed20 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.72, 14), tubPorcelain);
  sinkPed20.position.set(3.22, 0.36, -5.66);
  group.add(sinkPed20);
  addStaticBox(0.62, 0.88, 0.04, 3.22, 1.54, -5.9, mats.brass);
  const apt20Mirror = new Reflector(new THREE.PlaneGeometry(0.54, 0.78), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0x9aa2aa,
  });
  apt20Mirror.userData.dynamic = true;
  apt20Mirror.position.set(3.22, 1.54, -5.875);
  group.add(apt20Mirror);

  // Vanity Wall Shelf, Toothbrush Tumbler, Soap Dish, Lotion Bottles & Twin Brass Tulip Sconces
  addStaticBox(0.54, 0.014, 0.13, 3.22, 1.04, -5.82, mats.glassBlue);
  for (const bx of [3.0, 3.44]) addStaticBox(0.02, 0.036, 0.12, bx, 1.03, -5.83, mats.brass);
  const tbCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.024, 0.075, 12),
    new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.35 })
  );
  tbCup.position.set(3.04, 1.085, -5.81);
  group.add(tbCup);
  for (const [tx, tc] of [[3.03, '#e05a6d'], [3.05, '#5b9bd5']]) {
    const brush = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.11, 6),
      new THREE.MeshStandardMaterial({ color: tc, roughness: 0.4 })
    );
    brush.position.set(tx, 1.12, -5.81);
    brush.rotation.z = tx < 3.04 ? 0.16 : -0.14;
    group.add(brush);
  }
  const soapDish = addRoundedBox(0.09, 0.012, 0.06, 0.005, 2, 3.38, 1.053, -5.81, tubPorcelain);
  const pinkSoap = addRoundedBox(0.055, 0.018, 0.036, 0.007, 2, 3.38, 1.066, -5.81, new THREE.MeshStandardMaterial({ color: '#e6a5b8', roughness: 0.5 }));
  const pBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 0.08, 10),
    new THREE.MeshPhysicalMaterial({ color: '#d8b4e2', transparent: true, opacity: 0.78, roughness: 0.12 })
  );
  pBottle.position.set(3.22, 1.087, -5.82);
  group.add(pBottle);

  const sconceGlassMat = new THREE.MeshStandardMaterial({
    color: '#fff6e4',
    emissive: '#ffd596',
    emissiveIntensity: 0.75,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  for (const sx of [2.8, 3.62]) {
    const sPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 14), mats.brass);
    sPlate.rotation.x = Math.PI / 2;
    sPlate.position.set(sx, 1.56, -5.89);
    const sArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8), mats.brass);
    sArm.rotation.x = Math.PI / 2;
    sArm.position.set(sx, 1.56, -5.84);
    const tulip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.058, 0.1, 14, 1, true), sconceGlassMat);
    tulip.position.set(sx, 1.61, -5.8);
    group.add(sPlate, sArm, tulip);
  }

  // Brass Hand-Towel Ring beside Sink + Wall Towel Bar with Lavender & Cream Bath Towels
  const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.007, 8, 18), mats.brass);
  tRing.rotation.y = Math.PI / 2;
  tRing.position.set(3.68, 1.06, -5.56);
  group.add(tRing);
  addRoundedBox(0.032, 0.34, 0.16, 0.01, 2, 3.67, 0.89, -5.56, new THREE.MeshStandardMaterial({ color: '#c49cb8', roughness: 0.9 }));
  addStaticBox(0.56, 0.02, 0.02, 3.32, 1.22, -3.72, mats.brass);
  addRoundedBox(0.24, 0.42, 0.036, 0.012, 2, 3.2, 1.02, -3.74, new THREE.MeshStandardMaterial({ color: '#8d72a6', roughness: 0.92 }));
  addRoundedBox(0.22, 0.4, 0.036, 0.012, 2, 3.46, 1.03, -3.74, new THREE.MeshStandardMaterial({ color: '#efe8dd', roughness: 0.92 }));

  buildDetailedToilet({ group, colliders, x: 2.2, y: 0, z: -5.58, rotY: 0, mats });

  // White Distressed Over-the-Toilet Etagere Shelf (straddling toilet tank) + Rolled Towels, Basket, Tissue & Ivy
  for (const ex of [1.92, 2.48]) {
    addStaticBox(0.034, 1.92, 0.24, ex, 0.96, -5.81, mats.distressedWhite);
  }
  for (const sy of [1.22, 1.56, 1.9]) {
    addStaticBox(0.58, 0.026, 0.24, 2.2, sy, -5.81, mats.distressedWhite);
  }
  [
    [-0.14, '#c49cb8'],
    [-0.04, '#8d72a6'],
    [0.06, '#f0e9df'],
  ].forEach(([dx, col], idx) => {
    const rTowel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 })
    );
    rTowel.rotation.x = Math.PI / 2;
    rTowel.position.set(2.2 + dx, idx === 1 ? 1.32 : 1.275, -5.8);
    group.add(rTowel);
  });
  addRoundedBox(0.22, 0.11, 0.18, 0.015, 2, 2.06, 1.625, -5.8, matWicker);
  addRoundedBox(0.16, 0.075, 0.11, 0.01, 2, 2.34, 1.61, -5.8, new THREE.MeshStandardMaterial({ color: '#c48aa8', roughness: 0.72 }));
  const tissueTuft = addRoundedBox(0.05, 0.05, 0.02, 0.008, 2, 2.34, 1.67, -5.8, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }));
  for (const [bx, bc] of [[2.02, '#4ea3a6'], [2.09, '#d8c5a0']]) {
    const sBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.027, 0.14, 10), new THREE.MeshStandardMaterial({ color: bc, roughness: 0.35 }));
    sBtl.position.set(bx, 1.98, -5.8);
    group.add(sBtl);
  }
  const bathPlant = addPottedPlant(2.38, -5.8, 0.36);
  bathPlant.position.y = 1.915;

  // Brass TP holder + roll, Porcelain toilet brush & holder, Brass wastebasket, Analog Scale & Framed Botanical Art
  addStaticBox(0.02, 0.02, 0.14, 1.92, 0.62, -5.54, mats.brass);
  const tpRoll20 = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 14), new THREE.MeshStandardMaterial({ color: '#f6f3ee', roughness: 0.88 }));
  tpRoll20.rotation.x = Math.PI / 2;
  tpRoll20.position.set(1.96, 0.62, -5.54);
  const brushCup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.14, 12), tubPorcelain);
  brushCup.position.set(2.6, 0.07, -5.78);
  const brushStick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.28, 8), mats.chrome);
  brushStick.position.set(2.6, 0.22, -5.78);
  const wasteBasket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.088, 0.24, 16),
    new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 0.5 })
  );
  wasteBasket.position.set(2.78, 0.12, -5.78);
  group.add(tpRoll20, brushCup, brushStick, wasteBasket);
  addRoundedBox(0.28, 0.036, 0.26, 0.012, 2, 2.16, 0.018, -5.24, tubPorcelain);
  addStaticBox(0.09, 0.006, 0.06, 2.16, 0.038, -5.3, new THREE.MeshStandardMaterial({ color: '#222222', roughness: 0.3 }));

  const bathArtTex = createFramedArtTexture('bathBotanical');
  addFramedArt(bathArtTex, 0.34, 0.44, 3.68, 1.72, -5.42, -Math.PI / 2);
  addFramedArt(bathArtTex, 0.34, 0.44, 1.91, 1.72, -5.62, Math.PI / 2);

  // ==================== 5. MONICA'S & RACHEL'S BEDROOMS ====================
  createHingedDoor({
    id: 'monica-door',
    name: "Monica's Bedroom Door",
    hingeX: 7.8,
    hingeZ: -4.5,
    width: 0.8,
    height: 2.18,
    axis: 'z',
    dir: 1,
    openDeltaY: 1.48,
    doorMat: mats.creamDoor,
  });

  addContactShadow(9.95, -4.45, 2.0, 2.1);
  addRoundedBox(1.56, 0.32, 1.9, 0.04, 2, 9.95, 0.22, -4.45, mats.distressedWhite, true);
  addRoundedBox(1.66, 1.05, 0.12, 0.03, 2, 9.95, 0.52, -5.45, mats.distressedWhite);
  addRoundedBox(1.48, 0.16, 1.6, 0.05, 3, 9.95, 0.44, -4.38, matMonicaQuilt);
  const mPillowMat = new THREE.MeshStandardMaterial({ color: '#f4f0eb', roughness: 0.85 });
  addRoundedBox(1.44, 0.12, 0.26, 0.03, 2, 9.95, 0.46, -5.22, mPillowMat);
  for (const px of [9.62, 10.28]) addRoundedBox(0.52, 0.13, 0.3, 0.045, 2, px, 0.54, -5.2, mPillowMat);
  addRoundedBox(0.44, 0.52, 0.44, 0.02, 2, 8.95, 0.26, -5.22, mats.distressedWhite, true);
  addCaseworkFronts({ x: 8.95, y: 0.26, z: -5.22, width: 0.44, height: 0.48, depth: 0.44, face: '+z', style: 'drawers', rows: 2, cols: 1, mat: mats.distressedWhite });
  createLampInteractable({ id: 'monica-lamp', name: "Monica's Bedside Lamp", x: 8.95, y: 0.52, z: -5.22, height: 0.38 });
  // Nightstand Alarm Clock & Bedtime Novels + Folded Foot-of-Bed Throw + Olympic Poster + East Curtains + Rug + Corner Mirror
  addRoundedBox(0.08, 0.06, 0.045, 0.01, 2, 9.04, 0.55, -5.08, mats.black);
  addStaticBox(0.16, 0.028, 0.22, 8.88, 0.534, -5.08, new THREE.MeshStandardMaterial({ color: '#4d6b88', roughness: 0.8 }));
  addStaticBox(0.14, 0.024, 0.2, 8.88, 0.56, -5.08, new THREE.MeshStandardMaterial({ color: '#a84e52', roughness: 0.8 }));
  addRoundedBox(1.48, 0.045, 0.42, 0.02, 2, 9.95, 0.535, -3.72, new THREE.MeshStandardMaterial({ color: '#7ea296', roughness: 0.9 }));
  addFramedArt(createFramedArtTexture('olympic'), 0.62, 0.8, 9.95, 1.72, -5.51, 0);
  addFramedArt(createFramedArtTexture('botanical'), 0.44, 0.56, 7.91, 1.62, -2.95, Math.PI / 2);
  const monicaRug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.8),
    new THREE.MeshStandardMaterial({ map: apt20RugTex, color: '#e8ddd8', roughness: 0.92 })
  );
  monicaRug.rotation.x = -Math.PI / 2;
  monicaRug.position.set(9.95, 0.006, -4.05);
  monicaRug.receiveShadow = true;
  group.add(monicaRug);
  const mCurtRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.48, 10), mats.brass);
  mCurtRod.rotation.x = Math.PI / 2;
  mCurtRod.position.set(11.44, 2.42, -3.6);
  group.add(mCurtRod);
  const mCurtMat = new THREE.MeshStandardMaterial({ color: '#ede3d6', roughness: 0.88 });
  for (const cz of [-4.24, -4.16, -2.96, -3.04]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 2.24, 10), mCurtMat);
    p.position.set(11.45, 1.28, cz);
    group.add(p);
  }
  const mFloorMirrorF = addStaticBox(0.04, 1.56, 0.52, 8.26, 0.86, -5.18, mats.walnut);
  mFloorMirrorF.rotation.y = Math.PI / 4;
  const mFloorMirrorG = addStaticBox(0.01, 1.44, 0.42, 8.28, 0.86, -5.16, mats.chrome);
  mFloorMirrorG.rotation.y = Math.PI / 4;
  // Pre-war cast-iron radiator under Monica's east window
  const mRadMat = new THREE.MeshStandardMaterial({ color: '#ddd5c7', roughness: 0.55, metalness: 0.2 });
  for (let i = 0; i < 7; i++) addRoundedBox(0.14, 0.54, 0.042, 0.012, 2, 11.42, 0.28, -3.9 + i * 0.1, mRadMat);

  addRoundedBox(1.1, 0.8, 0.46, 0.02, 2, 9.95, 0.4, -1.92, mats.distressedWhite, true);
  addCaseworkFronts({ x: 9.95, y: 0.4, z: -1.92, width: 1.1, height: 0.76, depth: 0.46, face: '-z', style: 'drawers', rows: 3, cols: 2, mat: mats.distressedWhite });
  // Vintage Tabletop Radio (backlit AM/FM dial, tweed speaker grille, 2 brass knobs, telescoping antenna)
  const mRadio = addRoundedBox(0.3, 0.19, 0.14, 0.018, 2, 9.95, 0.895, -1.92, mats.walnut);
  const radioFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.13),
    new THREE.MeshStandardMaterial({
      map: createRadioDialTexture(),
      emissiveMap: createRadioDialTexture(),
      emissive: new THREE.Color('#ffd08a'),
      emissiveIntensity: 0.25,
      roughness: 0.48,
    })
  );
  radioFace.rotation.y = Math.PI;
  radioFace.position.set(9.95, 0.905, -1.992);
  const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.28, 6), mats.chrome);
  radioAnt.position.set(9.84, 1.1, -1.88);
  radioAnt.rotation.z = 0.28;
  group.add(radioFace, radioAnt);
  for (const kx of [9.85, 10.05]) {
    const rKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 12), mats.brass);
    rKnob.rotation.x = Math.PI / 2;
    rKnob.position.set(kx, 0.835, -1.998);
    group.add(rKnob);
  }
  registerInteractable({
    id: 'monica-radio',
    name: 'Bedroom Radio',
    getActionLabel: () => 'Tune FM radio',
    hitMeshes: [mRadio, radioFace],
    focusPoint: new THREE.Vector3(9.95, 0.895, -1.92),
    onInteract: () => {
      audio.playChime();
      onCaption("Soft 90s indie acoustic drifting from Monica's bedroom radio.");
    },
  });

  createHingedDoor({
    id: 'rachel-door',
    name: "Rachel's Bedroom Door",
    hingeX: 7.8,
    hingeZ: -0.85,
    width: 0.8,
    height: 2.18,
    axis: 'z',
    dir: 1,
    openDeltaY: 1.48,
    doorMat: mats.creamDoor,
  });

  addContactShadow(10.45, -0.55, 1.85, 2.0);
  addRoundedBox(1.48, 0.32, 1.82, 0.04, 2, 10.45, 0.22, -0.55, mats.oak, true);
  // Brass tubular headboard with vertical spindles
  addStaticBox(1.52, 0.04, 0.04, 10.45, 1.02, -1.46, mats.brass);
  addStaticBox(1.52, 0.03, 0.04, 10.45, 0.44, -1.46, mats.brass);
  for (let i = 0; i <= 6; i++) {
    const sx = 9.72 + i * 0.243;
    const rad = i === 0 || i === 6 ? 0.022 : 0.012;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.72, 10), mats.brass);
    bar.position.set(sx, 0.68, -1.46);
    group.add(bar);
  }
  addRoundedBox(1.42, 0.16, 1.54, 0.05, 3, 10.45, 0.44, -0.48, matRachelQuilt);
  addRoundedBox(1.38, 0.12, 0.26, 0.03, 2, 10.45, 0.46, -1.26, mPillowMat);
  for (const px of [10.14, 10.76]) addRoundedBox(0.5, 0.13, 0.3, 0.045, 2, px, 0.54, -1.24, mPillowMat);
  [
    ['berry', 10.26, 0.12],
    ['plum', 10.64, -0.1],
  ].forEach(([variant, px, tilt]) => {
    const p = addRoundedBox(0.28, 0.24, 0.1, 0.035, 2, px, 0.58, -1.1, new THREE.MeshStandardMaterial({ map: createThrowPillowTexture(variant), roughness: 0.86 }));
    p.rotation.x = -0.3;
    p.rotation.z = tilt;
  });

  // Rachel's Vintage Parisian Print, Rose Rug, Draped East Window Curtains & Boutique Garment Rack
  addFramedArt(createFramedArtTexture('frenchFashion'), 0.56, 0.72, 10.25, 1.65, -1.51, 0);
  addFramedArt(createFramedArtTexture('bathBotanical'), 0.4, 0.52, 7.91, 1.62, 0.65, Math.PI / 2);
  const rachelRug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.8),
    new THREE.MeshStandardMaterial({ map: apt20RugTex, color: '#edd2d8', roughness: 0.92 })
  );
  rachelRug.rotation.x = -Math.PI / 2;
  rachelRug.position.set(10.25, 0.006, 0.05);
  rachelRug.receiveShadow = true;
  group.add(rachelRug);
  const rCurtRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.48, 10), mats.brass);
  rCurtRod.rotation.x = Math.PI / 2;
  rCurtRod.position.set(11.44, 2.42, 0.25);
  group.add(rCurtRod);
  const rCurtMat = new THREE.MeshStandardMaterial({ color: '#efd6dc', roughness: 0.88 });
  for (const cz of [-0.38, -0.3, 0.8, 0.88]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 2.24, 10), rCurtMat);
    p.position.set(11.45, 1.28, cz);
    group.add(p);
  }
  // Brass garment rack with 3 pastel dresses + Bloomingdale's-style shopping bag
  for (const gz of [0.76, 1.6]) {
    addStaticBox(0.38, 0.024, 0.03, 8.42, 0.012, gz, mats.brass);
    const gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.54, 8), mats.brass);
    gPost.position.set(8.42, 0.78, gz);
    group.add(gPost);
  }
  const gRail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.86, 8), mats.brass);
  gRail.rotation.x = Math.PI / 2;
  gRail.position.set(8.42, 1.54, 1.18);
  group.add(gRail);
  [
    [0.92, '#d87a90'],
    [1.18, '#58789c'],
    [1.42, '#f0e2c8'],
  ].forEach(([dz, col]) => {
    addRoundedBox(0.12, 0.78, 0.2, 0.025, 2, 8.42, 1.12, dz, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }));
  });
  addStaticBox(0.24, 0.3, 0.12, 8.42, 0.15, 0.62, new THREE.MeshStandardMaterial({ color: '#c49664', roughness: 0.82 }));
  // Pre-war cast-iron radiator under Rachel's east window
  for (let i = 0; i < 7; i++) addRoundedBox(0.14, 0.54, 0.042, 0.012, 2, 11.42, 0.28, -0.05 + i * 0.1, mRadMat);
  colliders.push({ minX: 8.15, maxX: 8.68, minZ: 0.54, maxZ: 1.66 });

  addRoundedBox(1.05, 0.74, 0.46, 0.02, 2, 10.25, 0.37, 1.45, mats.oak, true);
  addCaseworkFronts({ x: 10.25, y: 0.37, z: 1.45, width: 1.05, height: 0.7, depth: 0.46, face: '-z', style: 'drawers', rows: 3, cols: 2, mat: mats.oak });
  // 4-legged Sage Vanity Chair + Oval Tabletop Brass Mirror + Perfume Bottles
  const rChairMat = new THREE.MeshStandardMaterial({ color: '#91b65e', roughness: 0.8 });
  addRoundedBox(0.42, 0.06, 0.42, 0.02, 2, 10.25, 0.45, 0.92, rChairMat);
  addRoundedBox(0.4, 0.32, 0.05, 0.015, 2, 10.25, 0.72, 0.72, rChairMat);
  for (const [lx, lz] of [[10.08, 0.75], [10.42, 0.75], [10.08, 1.09], [10.42, 1.09]]) {
    addStaticBox(0.036, 0.44, 0.036, lx, 0.22, lz, mats.oak);
  }
  // Tabletop oval vanity mirror + 2 glass perfume bottles
  const vMirrorRim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.022, 20), mats.brass);
  vMirrorRim.rotation.x = Math.PI / 2;
  vMirrorRim.scale.set(0.75, 1, 1.15);
  vMirrorRim.position.set(10.24, 1.02, 1.54);
  const vMirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.026, 20), mats.chrome);
  vMirrorGlass.rotation.x = Math.PI / 2;
  vMirrorGlass.scale.set(0.75, 1, 1.15);
  vMirrorGlass.position.set(10.24, 1.02, 1.54);
  const vMirrorPost = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.055, 0.12, 12), mats.brass);
  vMirrorPost.position.set(10.24, 0.8, 1.54);
  group.add(vMirrorRim, vMirrorGlass, vMirrorPost);
  for (const [bx, bCol] of [[10.02, '#eab8c6'], [10.09, '#d6c48a']]) {
    const btl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.028, 0.075, 10),
      new THREE.MeshPhysicalMaterial({ color: bCol, transparent: true, opacity: 0.78, roughness: 0.1 })
    );
    btl.position.set(bx, 0.778, 1.38);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), mats.goldFrame);
    cap.position.set(bx, 0.824, 1.38);
    group.add(btl, cap);
  }
  createLampInteractable({ id: 'rachel-lamp', name: "Rachel's Vanity Lamp", x: 9.88, y: 0.74, z: 1.45, height: 0.34, glowColor: '#ffd2d9', baseColor: '#c46c7e' });

  const hatBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: '#c46c7e', roughness: 0.65 })
  );
  hatBase.position.set(10.55, 0.81, 1.45);
  const hatLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.132, 0.04, 16),
    new THREE.MeshStandardMaterial({ color: '#ede0e4', roughness: 0.6 })
  );
  hatLid.userData.dynamic = true;
  hatLid.position.set(10.55, 0.89, 1.45);
  group.add(hatBase, hatLid);
  const hatState = { open: false, t: 0 };
  updaters.push((dt) => {
    const target = hatState.open ? 1 : 0;
    if (Math.abs(target - hatState.t) > 0.005) {
      hatState.t += (target - hatState.t) * Math.min(1, dt * 10);
      hatLid.position.y = THREE.MathUtils.lerp(0.89, 0.96, hatState.t);
      hatLid.rotation.z = THREE.MathUtils.lerp(0, -0.32, hatState.t);
      return true;
    }
    return false;
  });
  registerInteractable({
    id: 'rachel-hatbox',
    name: "Rachel's Hatbox",
    getActionLabel: () => (hatState.open ? 'Close hatbox' : 'Peek in hatbox'),
    hitMeshes: [hatBase, hatLid],
    focusPoint: new THREE.Vector3(10.55, 0.85, 1.45),
    onInteract: () => {
      hatState.open = !hatState.open;
      audio.playDoor(hatState.open);
      onCaption(hatState.open ? "Bloomingdale's & Ralph Lauren silk scarves tucked neatly inside." : 'Closed the hatbox.');
    },
  });

  return { apt20Mirror, syncTv20Glow };
}
