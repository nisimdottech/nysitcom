import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import {
  loadPolyHavenPBR,
  createRugTexture,
  createFabricTexture,
  createLeatherTexture,
  createFoosballPitchTexture,
  createMagnaDoodleTexture,
  createWenusPcTexture,
  createPlaqueTexture,
  createFridgeFrontTexture,
  createBookSpinesTexture,
  createFramedArtTexture,
  createHallwayRunnerTexture,
  createWelcomeMatTexture,
  createPizzaTexture,
  createPizzaBoxLidTexture,
  createKeyboardTexture,
  createCerealBoxTexture,
  createThrowPillowTexture,
  createShowerCurtainTexture,
  createWickerTexture,
} from './textures.js?v=2';
import {
  buildDetailedMicrowave,
  buildDetailedStove,
  buildDetailedSink,
  buildDetailedToilet,
  buildDetailedCRTAndVCR,
  buildDetailedFoosball,
  buildDetailedFridgeHardwareAndInterior,
  buildUpperKitchenCabinetsAndHood,
  buildTuftedPouf,
  buildDetailedSodaCan,
  buildPaperTowelHolder,
} from './prop_details.js?v=2';

export function populateSharedHallwayAndApt19(
  ctx,
  { tvController, audio, arch, onSit, onCaption, onTextureLoaded = null }
) {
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

  // ==================== A. SHARED CENTRAL HALLWAY BETWEEN APT 19 & APT 20 ====================
  // Ornate Oriental Corridor Runner & Coir Welcome Mats
  addStaticBox(
    0.98,
    0.01,
    4.5,
    0.0,
    0.005,
    0.4,
    new THREE.MeshStandardMaterial({ map: createHallwayRunnerTexture(), roughness: 0.92 })
  );
  addStaticBox(
    0.44,
    0.014,
    0.82,
    0.72,
    0.007,
    0.66,
    new THREE.MeshStandardMaterial({ map: createWelcomeMatTexture(), roughness: 0.95 })
  );
  addStaticBox(
    0.44,
    0.014,
    0.82,
    -0.72,
    0.007,
    0.66,
    new THREE.MeshStandardMaterial({ map: createWelcomeMatTexture(), roughness: 0.95 })
  );

  // 1. Realistic Mama's Little Bakery Cheesecake & Two Silver Forks on the Hallway Floor
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0.18, 0, 1.78);
  group.add(cakeGroup);
  const cakeBox = addStaticBox(0.24, 0.036, 0.24, 0, 0.018, 0, new THREE.MeshStandardMaterial({ color: '#f4f0e8', roughness: 0.72 }), false, cakeGroup);
  // Folded open white bakery box flaps
  const flapMat = new THREE.MeshStandardMaterial({ color: '#ebe6dc', roughness: 0.75 });
  const flapN = addStaticBox(0.24, 0.055, 0.008, 0, 0.045, -0.122, flapMat, false, cakeGroup);
  flapN.rotation.x = -0.35;
  const flapW = addStaticBox(0.008, 0.055, 0.24, -0.122, 0.045, 0, flapMat, false, cakeGroup);
  flapW.rotation.z = 0.3;

  // Graham crust + creamy cheesecake + glossy strawberry glaze
  const cakeCrust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.012, 20),
    new THREE.MeshStandardMaterial({ color: '#b5844a', roughness: 0.88 })
  );
  cakeCrust.position.set(0, 0.042, 0);
  const cakeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.086, 0.046, 20),
    new THREE.MeshStandardMaterial({ color: '#f4e3b4', roughness: 0.52 })
  );
  cakeBase.position.set(0, 0.07, 0);
  const cakeGlaze = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.08, 0.008, 20),
    new THREE.MeshStandardMaterial({ color: '#9c1e26', roughness: 0.16, metalness: 0.08 })
  );
  cakeGlaze.position.set(0, 0.095, 0);
  const cakeBerry = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#b8252d', roughness: 0.22 })
  );
  cakeBerry.position.set(0, 0.11, 0);
  cakeGroup.add(cakeCrust, cakeBase, cakeGlaze, cakeBerry);

  // Two sculpted silver forks on the hallway floor
  const forkHitMeshes = [];
  for (const [fx, fz, fRot] of [
    [-0.15, 0.04, 0.35],
    [0.16, -0.04, -0.45],
  ]) {
    const fg = new THREE.Group();
    fg.position.set(fx, 0.012, fz);
    fg.rotation.y = fRot;
    const fHandle = addStaticBox(0.008, 0.003, 0.095, 0, 0, 0.02, mats.chrome, false, fg);
    addStaticBox(0.016, 0.003, 0.012, 0, 0, -0.032, mats.chrome, false, fg);
    for (let t = -1.5; t <= 1.5; t += 1) {
      addStaticBox(0.0022, 0.0025, 0.036, t * 0.0042, 0, -0.055, mats.chrome, false, fg);
    }
    cakeGroup.add(fg);
    forkHitMeshes.push(fHandle);
  }

  registerInteractable({
    id: 'hallway-cheesecake',
    name: "Mama's Little Bakery Cheesecake",
    getActionLabel: () => 'Taste floor cheesecake',
    hitMeshes: [cakeBox, cakeBase, cakeGlaze, cakeBerry, ...forkHitMeshes],
    focusPoint: new THREE.Vector3(0.18, 0.08, 1.78),
    onInteract: () => {
      audio.playClink();
      onCaption("Mama's Little Bakery, Chicago, Illinois — best eaten right off the hallway floor!");
    },
  });

  // 2. Pre-War Cast-Iron Radiator Riser Pipe & Vintage Brass Hallway Sconce (South Wall Z = +2.69)
  const riserPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 2.9, 10),
    new THREE.MeshStandardMaterial({ color: '#b7a487', roughness: 0.65, metalness: 0.2 })
  );
  riserPipe.position.set(0.86, 1.45, 2.64);
  group.add(riserPipe);
  arch.southCutawayMeshes.push(riserPipe);

  const sconceMat = new THREE.MeshStandardMaterial({
    color: '#fff2d8',
    emissive: '#ffc26b',
    emissiveIntensity: 0.85,
    roughness: 0.32,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
  });
  const sconceBackplate = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 16), mats.brass);
  sconceBackplate.rotation.x = Math.PI / 2;
  sconceBackplate.scale.set(0.75, 1, 1.35);
  sconceBackplate.position.set(0, 1.88, 2.68);
  const sconceNeck = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.86, 2.67),
        new THREE.Vector3(0, 1.83, 2.58),
        new THREE.Vector3(0, 1.89, 2.56),
      ]),
      10,
      0.008,
      8,
      false
    ),
    mats.brass
  );
  const hallSconce = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 0.13, 16, 1, true), sconceMat);
  hallSconce.position.set(0, 1.94, 2.56);
  const sconceBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#fff6de', emissive: '#ffc26b', emissiveIntensity: 1.25 })
  );
  sconceBulb.position.set(0, 1.92, 2.56);
  const hallSconceLight = new THREE.PointLight('#ffd69a', 0.9, 6.5, 1.7);
  hallSconceLight.position.set(0, 1.95, 2.25);
  group.add(sconceBackplate, sconceNeck, hallSconce, sconceBulb, hallSconceLight);
  arch.southCutawayMeshes.push(sconceBackplate, sconceNeck, hallSconce, sconceBulb);

  const hallSconceState = { on: true };
  registerInteractable({
    id: 'hallway-sconce',
    name: 'Hallway Wall Sconce',
    getActionLabel: () => (hallSconceState.on ? 'Dim hallway sconce' : 'Turn on hallway sconce'),
    hitMeshes: [hallSconce, sconceBackplate, sconceBulb],
    focusPoint: new THREE.Vector3(0, 1.92, 2.64),
    onInteract: () => {
      hallSconceState.on = !hallSconceState.on;
      hallSconceLight.visible = hallSconceState.on;
      sconceMat.emissiveIntensity = hallSconceState.on ? 0.85 : 0;
      sconceBulb.material.emissiveIntensity = hallSconceState.on ? 1.25 : 0;
      audio.playSwitch();
      onCaption(`Hallway sconce switched ${hallSconceState.on ? 'on' : 'off'}.`);
    },
  });

  // Pre-War Hallway Doorbells (beside Doors 19 & 20), Cast-Iron Radiator & Ceiling Globe Pendant
  for (const bx of [-0.92, 0.92]) {
    const bellPlate = addStaticBox(0.014, 0.08, 0.044, bx, 1.26, 0.08, mats.brass);
    const bellBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.016, 10), mats.creamTrim);
    bellBtn.rotation.z = Math.PI / 2;
    bellBtn.position.set(bx < 0 ? -0.91 : 0.91, 1.26, 0.08);
    group.add(bellBtn);
  }
  const radMat = new THREE.MeshStandardMaterial({ color: '#c4b8a4', roughness: 0.55, metalness: 0.25 });
  for (let i = 0; i < 8; i++) {
    const fin = addRoundedBox(0.042, 0.56, 0.14, 0.012, 2, -0.22 + i * 0.062, 0.3, 2.52, radMat);
    arch.southCutawayMeshes.push(fin);
  }
  const hGlobeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), mats.brass);
  hGlobeRod.position.set(0, 2.83, 0.65);
  const hGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 12),
    new THREE.MeshStandardMaterial({ color: '#fff6e4', emissive: '#ffd596', emissiveIntensity: 0.9, roughness: 0.35 })
  );
  hGlobe.position.set(0, 2.68, 0.65);
  group.add(hGlobeRod, hGlobe);
  arch.ceilingMeshes.push(hGlobeRod, hGlobe);

  // Hallway Standing Walnut Coat Rack (with draped jacket & umbrella) & Delivered Parcel Box by Door 20
  const crPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 1.72, 12), mats.walnut);
  crPole.position.set(-0.76, 0.86, -0.35);
  const crBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.04, 14), mats.walnut);
  crBase.position.set(-0.76, 0.02, -0.35);
  const crJacket = addRoundedBox(0.2, 0.52, 0.16, 0.04, 2, -0.78, 1.32, -0.38, new THREE.MeshStandardMaterial({ color: '#4c637a', roughness: 0.86 }));
  group.add(crPole, crBase);
  for (let h = 0; h < 4; h++) {
    const a = (h / 4) * Math.PI * 2;
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 6), mats.brass);
    peg.rotation.z = Math.PI / 3;
    peg.rotation.y = a;
    peg.position.set(-0.76 + Math.cos(a) * 0.04, 1.64, -0.35 + Math.sin(a) * 0.04);
    group.add(peg);
  }
  colliders.push({ minX: -0.92, maxX: -0.6, minZ: -0.5, maxZ: -0.2 });
  // Delivered brown parcel beside Door 20
  addStaticBox(0.28, 0.22, 0.22, 0.7, 0.11, 1.36, new THREE.MeshStandardMaterial({ color: '#b48a58', roughness: 0.85 }));
  addStaticBox(0.12, 0.004, 0.08, 0.7, 0.222, 1.36, new THREE.MeshStandardMaterial({ color: '#f4f0e8', roughness: 0.7 }));

  // ==================== B. APT 19 FRONT DOOR & INTERACTIVE MAGNA DOODLE ====================
  const magnaTex0 = createMagnaDoodleTexture(0);
  const magnaMat = new THREE.MeshStandardMaterial({ map: magnaTex0, roughness: 0.4 });
  let magnaMesh = null;
  let magnaPage = 0;

  createHingedDoor({
    id: 'door-19',
    name: 'Apartment 19 Front Door',
    hingeX: -1.0,
    hingeZ: 0.2,
    width: 0.92,
    height: 2.24,
    thickness: 0.06,
    axis: 'z',
    dir: 1,
    openDeltaY: -1.48,
    doorMat: mats.woodDoor19,
    customCaption: (open) =>
      open
        ? "Opened Door 19 — welcome to Chandler & Joey's apartment!"
        : 'Closed Apartment 19 front door.',
    extraBuilder: (doorGroup) => {
      const plaque19 = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14, 0.07),
        new THREE.MeshStandardMaterial({ map: createPlaqueTexture('19'), roughness: 0.32, metalness: 0.5 })
      );
      plaque19.position.set(0.032, 1.56, 0.46);
      plaque19.rotation.y = Math.PI / 2;
      doorGroup.add(plaque19);

      const redSide = new THREE.MeshStandardMaterial({ color: '#b9362e', roughness: 0.45 });
      magnaMesh = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.46), [
        redSide,
        magnaMat, // -X interior face
        redSide,
        redSide,
        redSide,
        redSide,
      ]);
      magnaMesh.position.set(-0.042, 1.48, 0.46);
      doorGroup.add(magnaMesh);
    },
  });

  registerInteractable({
    id: 'magna-doodle',
    name: 'Magna Doodle',
    getActionLabel: () => 'Draw new doodle',
    hitMeshes: [magnaMesh],
    focusPoint: new THREE.Vector3(-1.05, 1.48, 0.66),
    onInteract: () => {
      magnaPage = (magnaPage + 1) % 5;
      const oldTex = magnaMat.map;
      magnaMat.map = createMagnaDoodleTexture(magnaPage);
      magnaMat.needsUpdate = true;
      oldTex?.dispose();
      audio.playMarker();
      onCaption('Swiped the Magna Doodle slider — fresh message on Door 19!');
    },
  });

  // ==================== C. FOOSBALL TABLE & L-SHAPED KITCHENETTE ====================
  addContactShadow(-2.35, 1.68, 1.1, 1.65);
  buildDetailedFoosball({
    group,
    colliders,
    x: -2.35,
    y: 0,
    z: 1.68,
    mats,
    updaters,
    registerInteractable,
    audio,
    onCaption,
  });

  // Overhead Dark-Enamel Industrial Dome Pendant over Foosball Table (hides in Dollhouse view)
  const foosCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.74, 8), mats.black);
  foosCord.position.set(-2.35, 2.58, 1.68);
  const foosDome = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.14, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: '#24292e', roughness: 0.4, side: THREE.DoubleSide })
  );
  foosDome.position.set(-2.35, 2.16, 1.68);
  const foosBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#fff4df', emissive: '#ffc970', emissiveIntensity: 1.2 })
  );
  foosBulb.position.set(-2.35, 2.11, 1.68);
  group.add(foosCord, foosDome, foosBulb);
  arch.ceilingMeshes.push(foosCord, foosDome, foosBulb);

  const yellowChairMat = new THREE.MeshStandardMaterial({ color: '#cfa644', roughness: 0.6 });
  for (const [cx, cz, rot] of [
    [-3.06, 1.4, -Math.PI / 2],
    [-3.06, 1.96, -Math.PI / 2],
    [-1.64, 1.4, Math.PI / 2],
    [-1.64, 1.96, Math.PI / 2],
  ]) {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    cg.rotation.y = rot;
    addRoundedBox(0.38, 0.045, 0.38, 0.015, 2, 0, 0.44, 0, yellowChairMat, false, cg);
    addRoundedBox(0.36, 0.05, 0.04, 0.012, 2, 0, 0.84, 0.17, yellowChairMat, false, cg); // top crest rail
    for (const sx of [-0.14, -0.05, 0.05, 0.14]) {
      addStaticBox(0.026, 0.38, 0.026, sx, 0.64, 0.17, yellowChairMat, false, cg);
    }
    for (const [lx, lz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) {
      addStaticBox(0.036, 0.44, 0.036, lx, 0.22, lz, yellowChairMat, false, cg);
    }
    addStaticBox(0.3, 0.022, 0.022, 0, 0.16, 0.15, yellowChairMat, false, cg);
    addStaticBox(0.3, 0.022, 0.022, 0, 0.16, -0.15, yellowChairMat, false, cg);
    group.add(cg);
  }

  addRoundedBox(0.84, 0.72, 0.38, 0.02, 2, -3.65, 0.36, 2.42, mats.walnut, true);
  addCaseworkFronts({ x: -3.65, y: 0.36, z: 2.42, width: 0.84, height: 0.68, depth: 0.38, face: '-z', style: 'cabinets', cols: 2, mat: mats.walnut });
  createLampInteractable({ id: 'apt19-entry-lamp', name: 'Apt 19 Entry Lamp', x: -3.65, y: 0.72, z: 2.42, height: 0.38, baseColor: '#c97848' });
  addPottedPlant(-4.45, 2.35, 0.9);
  // Entry Console Clutter (key dish, mail, blue baseball cap) + Wall Corded Phone + Mini Basketball Hoop + Chick & Duck's Cozy Nest Pen
  const keyDish = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.024, 14), mats.creamTrim);
  keyDish.position.set(-3.92, 0.732, 2.38);
  addStaticBox(0.15, 0.012, 0.1, -3.38, 0.726, 2.38, new THREE.MeshStandardMaterial({ color: '#ece6d8', roughness: 0.82 }));
  const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: '#2b558c', roughness: 0.85 }));
  capDome.position.set(-3.36, 0.725, 2.5);
  const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.008, 12, 1, false, -0.7, 1.4), new THREE.MeshStandardMaterial({ color: '#d8662c', roughness: 0.82 }));
  capBrim.position.set(-3.36, 0.728, 2.5);
  group.add(keyDish, capDome, capBrim);

  // 90s Beige Wall-Mounted Corded Kitchen Phone beside Door 19 & Fridge
  const wpBox = addRoundedBox(0.065, 0.22, 0.14, 0.012, 2, -1.095, 1.42, -0.14, mats.creamTrim);
  const wpReceiver = addRoundedBox(0.044, 0.24, 0.052, 0.012, 2, -1.14, 1.42, -0.14, mats.creamTrim);

  // Mini Indoor Basketball Hoop on East Wall + Floor Basketball
  const hoopBoard = addStaticBox(0.024, 0.44, 0.6, -1.09, 2.04, 1.98, new THREE.MeshStandardMaterial({ color: '#f4f4f6', roughness: 0.35 }));
  addStaticBox(0.01, 0.18, 0.24, -1.104, 1.98, 1.98, new THREE.MeshStandardMaterial({ color: '#cc362e', roughness: 0.4 }));
  const hoopRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 20), new THREE.MeshStandardMaterial({ color: '#d85524', roughness: 0.35 }));
  hoopRim.rotation.x = Math.PI / 2;
  hoopRim.position.set(-1.24, 1.9, 1.98);
  const hoopNet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.085, 0.24, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: '#f0efe9', roughness: 0.9, transparent: true, opacity: 0.72, wireframe: true })
  );
  hoopNet.position.set(-1.24, 1.78, 1.98);
  const bBall = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), new THREE.MeshStandardMaterial({ color: '#c45824', roughness: 0.65 }));
  bBall.position.set(-1.42, 0.115, 2.38);
  group.add(hoopRim, hoopNet, bBall);
  registerInteractable({
    id: 'apt19-hoop',
    name: 'Mini Basketball Hoop',
    getActionLabel: () => 'Shoot a three-pointer',
    hitMeshes: [hoopBoard, hoopRim, bBall],
    focusPoint: new THREE.Vector3(-1.22, 1.85, 1.98),
    onInteract: () => {
      audio.playFoosball();
      onCaption('Swish! Joey and Chandler settled rent chores over a quick indoor hoop shoot.');
    },
  });

  // The Chick & the Duck's Cozy Nest Pen beside Breakfast Bar (ZERO animal faces)
  const penGroup = new THREE.Group();
  penGroup.position.set(-4.28, 0, 1.24);
  group.add(penGroup);
  for (const [px, pz, pw, pd] of [[0, -0.2, 0.52, 0.025], [0, 0.2, 0.52, 0.025], [-0.25, 0, 0.025, 0.42], [0.25, 0, 0.025, 0.42]]) {
    addStaticBox(pw, 0.22, pd, px, 0.11, pz, mats.oak, false, penGroup);
  }
  const penStraw = addRoundedBox(0.46, 0.04, 0.36, 0.015, 2, 0, 0.02, 0, new THREE.MeshStandardMaterial({ color: '#dfc074', roughness: 0.96 }), false, penGroup);
  const foodBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.045, 12), new THREE.MeshStandardMaterial({ color: '#4ea3a6', roughness: 0.35 }));
  foodBowl.position.set(-0.1, 0.06, 0.06);
  const waterBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.042, 12), mats.chrome);
  waterBowl.position.set(0.11, 0.058, -0.04);
  penGroup.add(foodBowl, waterBowl);
  colliders.push({ minX: -4.58, maxX: -3.98, minZ: 0.98, maxZ: 1.5 });
  registerInteractable({
    id: 'chick-duck-pen',
    name: "The Chick & the Duck's Corner",
    getActionLabel: () => 'Check feeding bowls',
    hitMeshes: [penStraw, foodBowl, waterBowl],
    focusPoint: new THREE.Vector3(-4.28, 0.15, 1.24),
    onInteract: () => {
      audio.playChime();
      onCaption("The Chick and the Duck's cozy spot — fresh feed and water bowls kept ready!");
    },
  });

  // L-Shaped Kitchenette
  addStaticBox(0.06, 1.7, 0.66, -1.87, 0.85, -0.78, mats.creamMetal, true);
  addStaticBox(0.06, 1.7, 0.66, -1.17, 0.85, -0.78, mats.creamMetal, true);
  addStaticBox(0.76, 1.7, 0.08, -1.52, 0.85, -1.08, mats.creamMetal, true);
  addStaticBox(0.76, 0.12, 0.66, -1.52, 1.64, -0.78, mats.creamMetal);
  addStaticBox(0.76, 0.12, 0.66, -1.52, 0.06, -0.78, mats.creamMetal);
  for (const sy of [0.48, 0.9, 1.28]) addStaticBox(0.62, 0.02, 0.52, -1.52, sy, -0.8, mats.creamMetal);
  addStaticBox(0.36, 0.06, 0.36, -1.52, 0.53, -0.78, new THREE.MeshStandardMaterial({ color: '#e8e0d0' }));
  // Stacked delivery pizza boxes & ceramic cookie jar atop Apt 19 refrigerator
  for (let p = 0; p < 2; p++) {
    addStaticBox(0.36, 0.042, 0.36, -1.54, 1.721 + p * 0.044, -0.84, new THREE.MeshStandardMaterial({ color: '#ece4d6', roughness: 0.8 }));
  }
  const cookieJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.092, 0.18, 14),
    new THREE.MeshStandardMaterial({ color: '#c45a3e', roughness: 0.35 })
  );
  cookieJar.position.set(-1.32, 1.79, -0.62);
  group.add(cookieJar);

  const f19Pivot = new THREE.Group();
  f19Pivot.userData.dynamic = true;
  f19Pivot.position.set(-1.17, 0, -0.45);
  group.add(f19Pivot);
  const f19DoorMats = [
    mats.creamMetal,
    mats.creamMetal,
    mats.creamMetal,
    mats.creamMetal,
    new THREE.MeshStandardMaterial({ map: createFridgeFrontTexture('apt19'), roughness: 0.3 }),
    mats.creamMetal,
  ];
  const f19Door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.68, 0.06), f19DoorMats);
  f19Door.position.set(-0.36, 0.85, 0);
  const f19UpperHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 10), mats.chrome);
  f19UpperHandle.position.set(-0.63, 1.44, 0.048);
  const f19Handle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 10), mats.chrome);
  f19Handle.position.set(-0.63, 0.86, 0.048);
  const f19SplitSeam = new THREE.Mesh(new THREE.BoxGeometry(0.722, 0.012, 0.064), mats.black);
  f19SplitSeam.position.set(-0.36, 1.24, 0);
  f19Pivot.add(f19Door, f19UpperHandle, f19Handle, f19SplitSeam);
  buildDetailedFridgeHardwareAndInterior({
    group,
    pivot: f19Pivot,
    doorCenterX: -0.36,
    handleX: -0.63,
    interiorX: -1.52,
    interiorZ: -0.78,
    variant: 'apt19',
    mats,
  });

  const f19State = { open: false, angle: 0 };
  updaters.push((dt) => {
    const target = f19State.open ? 1.55 : 0;
    const diff = target - f19State.angle;
    if (Math.abs(diff) > 0.003) {
      f19State.angle += diff * Math.min(1, dt * 8.5);
      f19Pivot.rotation.y = f19State.angle;
      return true;
    }
    f19Pivot.rotation.y = target;
    return false;
  });

  registerInteractable({
    id: 'apt19-fridge',
    name: 'Apt 19 Refrigerator',
    getActionLabel: () => (f19State.open ? 'Close fridge' : 'Open fridge'),
    hitMeshes: [f19Door, f19Handle],
    focusPoint: new THREE.Vector3(-1.52, 0.98, -0.45),
    onInteract: () => {
      f19State.open = !f19State.open;
      audio.playFridge(f19State.open);
      onCaption(f19State.open ? 'Leftover pizza, soda, and expired condiments inside!' : 'Closed Apt 19 fridge.');
    },
  });

  // Apt 19 Vintage Range (4 spider grates, center griddle, raised backguard, control dials, oven window & storage drawer)
  buildDetailedStove({
    group,
    colliders,
    x: -2.35,
    y: 0,
    z: -0.82,
    rotY: 0,
    variant: 'apt19',
    mats,
    withOvenDoor: false,
  });

  addStaticBox(1.15, 0.88, 0.62, -3.28, 0.44, -0.82, mats.oak, true);
  addCaseworkFronts({ x: -3.28, y: 0.44, z: -0.82, width: 1.15, height: 0.84, depth: 0.62, face: '+z', style: 'cabinets', cols: 2, mat: mats.oak });
  addRoundedBox(1.18, 0.05, 0.64, 0.015, 2, -3.28, 0.905, -0.82, mats.creamTrim);

  // Apt 19 Upper Oak Wall Cabinets + Sloped Range Hood
  buildUpperKitchenCabinetsAndHood({ group, mats, addCaseworkFronts });

  // Apt 19 Detailed Microwave (hollow illuminated cavity, spinning turntable + pizza slice, RF mesh glass, LED keypad)
  buildDetailedMicrowave({
    group,
    x: -3.15,
    y: 0.93,
    z: -0.82,
    mats,
    updaters,
    registerInteractable,
    audio,
    onCaption,
  });
  // Lived-in kitchenette counter props (printed Crunch O's cereal box, handled blue mug, paper towel holder)
  const cerealSide = new THREE.MeshStandardMaterial({ color: '#d49a28', roughness: 0.68 });
  const cerealBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.065), [
    cerealSide,
    cerealSide,
    cerealSide,
    cerealSide,
    new THREE.MeshStandardMaterial({ map: createCerealBoxTexture(), roughness: 0.62 }),
    cerealSide,
  ]);
  cerealBox.position.set(-3.58, 1.05, -0.9);
  cerealBox.rotation.y = 0.14;
  group.add(cerealBox);

  const kmMat = new THREE.MeshStandardMaterial({ color: '#3b6ea6', roughness: 0.28 });
  const kMug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.082, 14), kmMat);
  kMug.position.set(-3.56, 0.971, -0.68);
  const kMugRim = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.004, 6, 14), kmMat);
  kMugRim.rotation.x = Math.PI / 2;
  kMugRim.position.set(-3.56, 1.012, -0.68);
  const kMugCoffee = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 12), new THREE.MeshStandardMaterial({ color: '#241108', roughness: 0.42 }));
  kMugCoffee.position.set(-3.56, 1.012, -0.68);
  const kMugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 6, 12, Math.PI), kmMat);
  kMugHandle.rotation.z = -Math.PI / 2;
  kMugHandle.position.set(-3.526, 0.974, -0.68);
  group.add(kMug, kMugRim, kMugCoffee, kMugHandle);

  buildPaperTowelHolder({ group, x: -2.8, y: 0.93, z: -0.96, mats });

  // Breakfast Bar + Recessed Kitchenette Sink + Detailed Green Bar Stools
  addStaticBox(0.62, 0.94, 1.5, -3.72, 0.47, 0.2, mats.creamTrim, true);
  addCaseworkFronts({ x: -3.72, y: 0.47, z: 0.2, width: 0.62, height: 0.9, depth: 1.5, face: '+x', style: 'cabinets', cols: 3, mat: mats.creamTrim });
  addRoundedBox(0.68, 0.05, 1.56, 0.015, 2, -3.72, 0.96, 0.2, new THREE.MeshStandardMaterial({ color: '#d0d4d9', roughness: 0.34 }));
  buildDetailedSink({
    parent: group,
    x: -3.72,
    y: 0.985,
    z: -0.22,
    width: 0.44,
    depth: 0.5,
    rotY: Math.PI / 2,
    isDouble: false,
    style: 'kitchen',
    mats,
  });
  // Chrome 2-slice retro toaster w/ toast & glass blender on breakfast bar
  addRoundedBox(0.14, 0.13, 0.22, 0.02, 2, -3.68, 1.05, 0.56, mats.chrome);
  for (const tx of [-3.7, -3.66]) {
    addRoundedBox(0.014, 0.05, 0.095, 0.004, 2, tx, 1.135, 0.56, new THREE.MeshStandardMaterial({ color: '#b87e3c', roughness: 0.85 }));
  }
  const blBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.11, 14), mats.chrome);
  blBase.position.set(-3.68, 1.04, 0.8);
  const blPitcher = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.052, 0.21, 14),
    new THREE.MeshPhysicalMaterial({ color: '#d8ecef', transparent: true, opacity: 0.55, roughness: 0.1 })
  );
  blPitcher.position.set(-3.68, 1.2, 0.8);
  const blLid = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.02, 14), mats.black);
  blLid.position.set(-3.68, 1.31, 0.8);
  group.add(blBase, blPitcher, blLid);

  const stoolMat = new THREE.MeshStandardMaterial({ color: '#53944f', roughness: 0.72 });
  const barStoolHits = [];
  for (const sz of [-0.1, 0.55]) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.175, 0.07, 18), stoolMat);
    seat.position.set(-4.26, 0.66, sz);
    const piping = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.008, 8, 20), mats.creamTrim);
    piping.rotation.x = Math.PI / 2;
    piping.position.set(-4.26, 0.632, sz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.63, 10), mats.black);
    pole.position.set(-4.26, 0.32, sz);
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.022, 16), mats.chrome);
    basePlate.position.set(-4.26, 0.011, sz);
    const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.01, 8, 18), mats.chrome);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.set(-4.26, 0.24, sz);
    group.add(seat, piping, pole, basePlate, footRing);
    barStoolHits.push(seat);
  }
  colliders.push({ minX: -4.48, maxX: -4.05, minZ: -0.32, maxZ: 0.78 });
  registerInteractable({
    id: 'apt19-stools',
    name: 'Breakfast Bar Stools',
    getActionLabel: () => 'Sit at breakfast bar',
    hitMeshes: barStoolHits,
    focusPoint: new THREE.Vector3(-4.26, 0.66, 0.22),
    isSeat: true,
    onInteract: () => {
      onSit({
        pos: new THREE.Vector3(-4.28, 1.24, 0.22),
        lookAt: new THREE.Vector3(-2.6, 1.1, 0.2),
        caption: 'Perching on the green bar stools. Walk with WASD to hop off.',
      });
    },
  });

  // ==================== D. APT 19 LIVING ROOM (PBR LEATHER RECLINERS, TV, SOFA, PAT) ====================
  const apt19RugTex = createRugTexture('apt19');
  const apt19Rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.014, 3.85),
    new THREE.MeshStandardMaterial({ map: apt19RugTex, roughness: 0.94 })
  );
  apt19Rug.position.set(-6.6, 0.007, 0.65);
  apt19Rug.receiveShadow = true;
  group.add(apt19Rug);

  // Poly Haven brown_leather PBR for both Barcaloungers
  const matLeather = new THREE.MeshPhysicalMaterial({
    map: createLeatherTexture('#a3553a'),
    roughness: 0.46,
    clearcoat: 0.22,
    clearcoatRoughness: 0.42,
  });
  loadPolyHavenPBR('brown_leather', [matLeather], {
    repeatX: 1.5,
    repeatY: 1.5,
    applyDiffuse: true,
    applyNormal: true,
    applyRoughness: true,
    normalScale: 0.6,
    onLoaded: onTextureLoaded,
  });

  function createBarcalounger({ id, name, x, z, rotY, captionVerb }) {
    const rg = new THREE.Group();
    rg.position.set(x, 0, z);
    rg.rotation.y = rotY;
    group.add(rg);
    addContactShadow(x, z, 1.15, 1.15);

    addStaticBox(0.74, 0.04, 0.72, 0, 0.08, 0, mats.black, false, rg);
    const seat = addRoundedBox(0.84, 0.26, 0.8, 0.07, 3, 0, 0.28, 0, matLeather, false, rg);
    addRoundedBox(0.18, 0.44, 0.82, 0.07, 3, -0.4, 0.46, 0, matLeather, false, rg);
    addRoundedBox(0.18, 0.44, 0.82, 0.07, 3, 0.4, 0.46, 0, matLeather, false, rg);
    // Walnut recliner paddle handle + brass pivot pin
    addRoundedBox(0.024, 0.14, 0.034, 0.008, 2, 0.5, 0.36, 0.14, mats.walnut, false, rg);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 8), mats.brass);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0.49, 0.31, 0.14);
    rg.add(pin);

    const backPivot = new THREE.Group();
    backPivot.userData.dynamic = true;
    backPivot.position.set(0, 0.36, -0.34);
    rg.add(backPivot);
    const backMesh = addRoundedBox(0.8, 0.68, 0.22, 0.08, 3, 0, 0.34, 0, matLeather, false, backPivot);
    // Horizontal stitched leather bolster ridges
    addRoundedBox(0.74, 0.18, 0.08, 0.04, 2, 0, 0.52, 0.1, matLeather, false, backPivot);
    addRoundedBox(0.74, 0.2, 0.08, 0.04, 2, 0, 0.28, 0.09, matLeather, false, backPivot);

    const footPivot = new THREE.Group();
    footPivot.userData.dynamic = true;
    footPivot.position.set(0, 0.24, 0.38);
    rg.add(footPivot);
    const footMesh = addRoundedBox(0.68, 0.14, 0.38, 0.05, 2, 0, -0.1, 0.04, matLeather, false, footPivot);
    footMesh.rotation.x = Math.PI / 2;

    colliders.push({ minX: x - 0.52, maxX: x + 0.52, minZ: z - 0.52, maxZ: z + 0.52 });

    const state = { reclined: false, t: 0 };
    updaters.push((dt) => {
      const target = state.reclined ? 1 : 0;
      if (Math.abs(target - state.t) > 0.004) {
        state.t += (target - state.t) * Math.min(1, dt * 8);
        backPivot.rotation.x = -state.t * 0.45;
        footPivot.rotation.x = -state.t * 1.48;
        return true;
      }
      return false;
    });

    registerInteractable({
      id,
      name,
      getActionLabel: () => (state.reclined ? 'Upright & stand' : captionVerb),
      hitMeshes: [seat, backMesh, footMesh],
      focusPoint: new THREE.Vector3(x, 0.55, z),
      isSeat: true,
      onInteract: () => {
        state.reclined = !state.reclined;
        audio.playRecliner();
        if (state.reclined) {
          onSit({
            pos: new THREE.Vector3(x, 1.08, z),
            lookAt: new THREE.Vector3(-8.0, 0.95, 0.95),
            caption: `${name} reclined! Living the Barcalounger dream. Walk with WASD to stand up.`,
          });
        } else {
          onCaption(`${name} snapped back upright.`);
        }
      },
    });
  }

  createBarcalounger({ id: 'recliner-chandler', name: "Chandler's Barcalounger", x: -5.65, z: 1.08, rotY: -2.32, captionVerb: 'Recline & lounge' });
  createBarcalounger({ id: 'recliner-rosita', name: "Rosita (Joey's Barcalounger)", x: -6.58, z: 2.02, rotY: -2.42, captionVerb: 'Recline in Rosita' });

  addStaticBox(0.46, 0.48, 0.46, -6.12, 0.24, 1.56, mats.glassBlue, true);
  createLampInteractable({ id: 'apt19-corner-lamp', name: 'Recliner Side Lamp', x: -5.52, y: 0, z: 2.45, height: 1.4, hasBasePole: true });

  // Recliner Side Table Clutter (coasters, 2 green glass soda bottles, popcorn bowl & TV Guide stack)
  const bottleGlassMat = new THREE.MeshPhysicalMaterial({ color: '#3b6b42', transparent: true, opacity: 0.84, roughness: 0.12 });
  for (const [bx, bz] of [[-6.02, 1.46], [-6.22, 1.48]]) {
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.028, 0.18, 12), bottleGlassMat);
    bt.position.set(bx, 0.57, bz);
    group.add(bt);
  }
  const popBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.075, 14), new THREE.MeshStandardMaterial({ color: '#e6ded0', roughness: 0.38 }));
  popBowl.position.set(-6.12, 0.52, 1.66);
  const popPile = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), new THREE.MeshStandardMaterial({ color: '#f3dfb0', roughness: 0.9 }));
  popPile.scale.set(1, 0.42, 1);
  popPile.position.set(-6.12, 0.555, 1.66);
  addStaticBox(0.18, 0.018, 0.22, -5.96, 0.489, 1.64, new THREE.MeshStandardMaterial({ color: '#c43e36', roughness: 0.7 }));
  group.add(popBowl, popPile);

  // Iconic Mounted Cedar-Strip Wooden Canoe & Crossed Oars on Apt 19 South Wall (hides in Dollhouse view)
  const canoeGroup = new THREE.Group();
  canoeGroup.position.set(-6.45, 2.08, 3.06);
  group.add(canoeGroup);
  const matCedar = new THREE.MeshStandardMaterial({ color: '#9c5c34', roughness: 0.46 });
  const canoeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 2.05, 14), matCedar);
  canoeBody.rotation.z = Math.PI / 2;
  canoeBody.scale.set(0.62, 1, 0.95);
  const gunwale = addStaticBox(2.08, 0.032, 0.34, 0, 0.14, 0, mats.walnut, false, canoeGroup);
  canoeGroup.add(canoeBody);
  arch.southCutawayMeshes.push(canoeBody, gunwale);
  for (const bx of [-0.65, 0.65]) {
    const brk = addStaticBox(0.04, 0.16, 0.22, bx, -0.1, 0.08, mats.black, false, canoeGroup);
    const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.45, 8), mats.oak);
    oar.position.set(0, -0.42, 0.08);
    oar.rotation.z = bx < 0 ? 1.18 : -1.18;
    const blade = addStaticBox(0.32, 0.014, 0.1, bx < 0 ? -0.58 : 0.58, -0.68, 0.08, mats.oak, false, canoeGroup);
    blade.rotation.z = bx < 0 ? -0.39 : 0.39;
    canoeGroup.add(oar);
    arch.southCutawayMeshes.push(brk, oar, blade);
  }
  registerInteractable({
    id: 'apt19-canoe',
    name: "Chandler & Joey's Canoe",
    getActionLabel: () => 'Inspect canoe',
    hitMeshes: [canoeBody, gunwale],
    focusPoint: new THREE.Vector3(-6.45, 2.05, 3.06),
    onInteract: () => {
      audio.playChime();
      onCaption("Their iconic cedar canoe — the only thing the thieves didn't fit out the door!");
    },
  });

  // Apt 19 Iconic Bachelor Pad Wall Art (NYC Map above entry console, Knicks by Chandler door, French Wine north wall)
  addFramedArt(createFramedArtTexture('nycMap'), 0.72, 0.56, -3.65, 1.54, 2.59, Math.PI, arch.southCutawayMeshes);
  addFramedArt(createFramedArtTexture('knicks'), 0.48, 0.62, -8.3, 1.65, -1.78, Math.PI / 2);
  addFramedArt(createFramedArtTexture('frenchWine'), 0.52, 0.68, -5.18, 1.65, -2.31, 0);

  // Joey's Homemade Wooden Entertainment Unit (open cubbies, books, cabinet doors & central TV bay)
  addContactShadow(-7.95, 0.95, 0.72, 2.25);
  colliders.push({ minX: -8.28, maxX: -7.62, minZ: -0.14, maxZ: 2.04 });
  addStaticBox(0.06, 1.96, 2.15, -8.23, 0.98, 0.95, mats.oak); // back panel
  addRoundedBox(0.62, 0.06, 2.18, 0.015, 2, -7.95, 1.96, 0.95, mats.oak); // top cornice
  addRoundedBox(0.62, 0.06, 2.15, 0.015, 2, -7.95, 0.03, 0.95, mats.oak); // plinth base
  // Four vertical stiles creating Left Wing (Z: -0.1..0.48), Center TV Bay (0.48..1.42), Right Wing (1.42..2.0)
  for (const sz of [-0.1, 0.48, 1.42, 2.0]) {
    addStaticBox(0.58, 1.92, 0.05, -7.95, 0.98, sz, mats.oak);
  }
  // Horizontal shelves across wings & TV deck
  addStaticBox(0.58, 0.04, 2.12, -7.95, 0.68, 0.95, mats.oak); // lower cabinet top / TV shelf
  addStaticBox(0.58, 0.04, 2.12, -7.95, 1.36, 0.95, mats.oak); // upper shelf
  // Lower cabinet doors with brass knobs
  for (const cz of [0.19, 0.95, 1.71]) {
    addRoundedBox(0.03, 0.58, 0.54, 0.01, 2, -7.66, 0.36, cz, mats.walnut);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), mats.brass);
    knob.position.set(-7.63, 0.44, cz + 0.18);
    group.add(knob);
  }
  // Varied books, VHS cassettes & brass trophy in side & top cubbies
  const entBooksMat = new THREE.MeshStandardMaterial({ map: createBookSpinesTexture(), roughness: 0.78 });
  for (const [by, bz, bw] of [[0.84, 0.19, 0.38], [0.84, 1.71, 0.44], [1.52, 1.71, 0.36], [1.52, 0.95, 0.62]]) {
    addStaticBox(0.24, 0.24, bw, -7.92, by, bz, entBooksMat);
  }
  // Horizontal stacked books + brass bowling trophy in top-left cubby
  addStaticBox(0.22, 0.035, 0.28, -7.9, 1.4, 0.14, new THREE.MeshStandardMaterial({ color: '#7a2f2b', roughness: 0.72 }));
  addStaticBox(0.2, 0.032, 0.26, -7.9, 1.434, 0.14, new THREE.MeshStandardMaterial({ color: '#2b5470', roughness: 0.72 }));
  const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.024, 0.11, 12), mats.brass);
  trophyCup.position.set(-7.88, 1.48, 0.34);
  const trophyBase = addStaticBox(0.07, 0.04, 0.07, -7.88, 1.40, 0.34, mats.walnut);
  group.add(trophyCup);
  // Black VHS tape stack in center-top cubby right side
  for (let v = 0; v < 3; v++) {
    addStaticBox(0.18, 0.03, 0.12, -7.86, 1.4 + v * 0.032, 1.32, mats.black);
  }
  addStaticBox(0.06, 0.62, 0.86, -7.76, 1.02, 0.95, mats.black);
  const { syncGlow: syncTv19Glow } = buildDetailedCRTAndVCR({
    group,
    x: -7.82,
    y: 0.95,
    z: 0.95,
    rotY: Math.PI / 2,
    screenW: 0.56,
    screenH: 0.4,
    tvController,
    mats,
    id: 'apt19-tv',
    name: 'Apt 19 CRT Television',
    registerInteractable,
    audio,
    onCaption,
    glowPos: new THREE.Vector3(-7.25, 1.02, 0.95),
  });

  // Beveled Yellow Sofa
  const matYellowSofa = new THREE.MeshPhysicalMaterial({
    map: createFabricTexture('yellowSofa'),
    roughness: 0.88,
    sheen: 0.45,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#fff5ea'),
  });
  addContactShadow(-6.65, -1.85, 2.1, 0.95);
  const ySeat = addRoundedBox(1.92, 0.32, 0.82, 0.06, 3, -6.65, 0.24, -1.85, matYellowSofa, true);
  addRoundedBox(1.92, 0.48, 0.2, 0.07, 3, -6.65, 0.56, -2.18, matYellowSofa);
  addRoundedBox(0.2, 0.44, 0.82, 0.07, 3, -7.52, 0.44, -1.85, matYellowSofa);
  addRoundedBox(0.2, 0.44, 0.82, 0.07, 3, -5.78, 0.44, -1.85, matYellowSofa);
  [
    ['plum', -0.14],
    ['terracotta', 0.14],
  ].forEach(([variant, tiltZ], i) => {
    const yp = addRoundedBox(0.32, 0.28, 0.11, 0.04, 2, -7.15 + i * 1.0, 0.54, -1.96, new THREE.MeshStandardMaterial({ map: createThrowPillowTexture(variant), roughness: 0.86 }));
    yp.rotation.x = 0.32;
    yp.rotation.z = tiltZ;
  });
  registerInteractable({
    id: 'apt19-sofa',
    name: 'Yellow Sofa',
    getActionLabel: () => 'Sit on yellow sofa',
    hitMeshes: [ySeat],
    focusPoint: new THREE.Vector3(-6.65, 0.48, -1.85),
    isSeat: true,
    onInteract: () => {
      onSit({
        pos: new THREE.Vector3(-6.65, 1.15, -1.75),
        lookAt: new THREE.Vector3(-6.4, 1.0, 1.2),
        caption: "Sitting on the yellow sofa in Chandler & Joey's living room.",
      });
    },
  });
  addRoundedBox(0.46, 0.52, 0.46, 0.02, 2, -7.95, 0.26, -2.02, mats.walnut, true);
  addCaseworkFronts({ x: -7.95, y: 0.4, z: -2.02, width: 0.46, height: 0.2, depth: 0.46, face: '+z', style: 'drawers', rows: 1, cols: 1, mat: mats.walnut });

  // Light-Blue Glass Coffee Table with black perimeter frame + Pizza Box
  addStaticBox(1.12, 0.03, 0.62, -6.65, 0.425, -0.82, mats.glassBlue, true);
  addStaticBox(1.08, 0.025, 0.58, -6.65, 0.395, -0.82, mats.black);
  for (const [lx, lz] of [[-7.12, -1.06], [-6.18, -1.06], [-7.12, -0.58], [-6.18, -0.58]]) {
    addStaticBox(0.05, 0.39, 0.05, lx, 0.195, lz, mats.black);
  }

  const pizzaBottom = addStaticBox(0.36, 0.04, 0.36, -6.62, 0.46, -0.82, new THREE.MeshStandardMaterial({ color: '#eee7da' }));
  const pizzaPie = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.015, 20),
    new THREE.MeshStandardMaterial({ map: createPizzaTexture(), roughness: 0.58 })
  );
  pizzaPie.position.set(-6.62, 0.485, -0.82);
  // Tiny white 3-legged pizza saver in center
  const pizzaSaver = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 10), mats.creamTrim);
  pizzaSaver.position.set(-6.62, 0.495, -0.82);
  group.add(pizzaPie, pizzaSaver);
  const pizzaLidPivot = new THREE.Group();
  pizzaLidPivot.userData.dynamic = true;
  pizzaLidPivot.position.set(-6.62, 0.48, -1.0);
  group.add(pizzaLidPivot);
  const lidSideMat = new THREE.MeshStandardMaterial({ color: '#efe8db', roughness: 0.78 });
  const lidTopMat = new THREE.MeshStandardMaterial({ map: createPizzaBoxLidTexture(), roughness: 0.72 });
  const pizzaLid = new THREE.Mesh(new THREE.BoxGeometry(0.364, 0.016, 0.364), [
    lidSideMat,
    lidSideMat,
    lidTopMat,
    lidSideMat,
    lidSideMat,
    lidSideMat,
  ]);
  pizzaLid.position.set(0, 0, 0.18);
  pizzaLidPivot.add(pizzaLid);

  // TV remote + 2 printed 90s soda cans on coffee table beside pizza box
  addRoundedBox(0.048, 0.016, 0.15, 0.005, 2, -6.34, 0.448, -0.78, mats.black);
  for (let b = 0; b < 6; b++) {
    addStaticBox(0.008, 0.006, 0.008, -6.352 + (b % 2) * 0.022, 0.457, -0.83 + Math.floor(b / 2) * 0.022, new THREE.MeshStandardMaterial({ color: b === 0 ? '#d83832' : '#9ca2aa' }));
  }
  buildDetailedSodaCan({ group, x: -6.95, y: 0.44, z: -0.72, variant: 'red', mats });
  buildDetailedSodaCan({ group, x: -6.87, y: 0.44, z: -0.84, variant: 'blue', mats });

  const pizzaState = { open: false, angle: 0 };
  updaters.push((dt) => {
    const target = pizzaState.open ? -1.45 : 0;
    const diff = target - pizzaState.angle;
    if (Math.abs(diff) > 0.003) {
      pizzaState.angle += diff * Math.min(1, dt * 10);
      pizzaLidPivot.rotation.x = pizzaState.angle;
      return true;
    }
    pizzaLidPivot.rotation.x = target;
    return false;
  });

  registerInteractable({
    id: 'apt19-pizza',
    name: 'Delivery Pizza Box',
    getActionLabel: () => (pizzaState.open ? 'Close pizza box' : 'Open pizza box'),
    hitMeshes: [pizzaBottom, pizzaLid, pizzaPie],
    focusPoint: new THREE.Vector3(-6.62, 0.48, -0.82),
    onInteract: () => {
      pizzaState.open = !pizzaState.open;
      audio.playDoor(pizzaState.open);
      onCaption(pizzaState.open ? "Hot pepperoni pizza! Remember: JOEY DOESN'T SHARE FOOD!" : 'Closed the pizza box.');
    },
  });

  // Tufted Clover Pouf with bun feet & piping
  buildTuftedPouf({ group, x: -7.25, y: 0, z: -0.15, radius: 0.28, height: 0.32, colorHex: '#dfd092', mats });

  addRoundedBox(0.46, 0.22, 0.46, 0.02, 2, -4.45, 0.11, -1.78, mats.creamTrim, true);
  addRoundedBox(0.4, 0.03, 0.4, 0.01, 2, -4.45, 0.235, -1.78, mats.oak);
  const dogGroup = new THREE.Group();
  dogGroup.position.set(-4.45, 0.25, -1.78);
  dogGroup.rotation.y = -0.6;
  group.add(dogGroup);
  const matCeramic = new THREE.MeshPhysicalMaterial({
    color: '#f8f8fa',
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const dogPlinth = addRoundedBox(0.22, 0.04, 0.36, 0.015, 2, 0, 0.02, 0, matCeramic, false, dogGroup);
  // Seated haunches & arched torso
  const dogHaunchL = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), matCeramic);
  dogHaunchL.scale.set(0.65, 1.1, 1.25);
  dogHaunchL.position.set(-0.048, 0.14, -0.07);
  const dogHaunchR = dogHaunchL.clone();
  dogHaunchR.position.x = 0.048;
  const dogBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 0.34, 14), matCeramic);
  dogBody.position.set(0, 0.24, 0.02);
  dogBody.rotation.x = 0.48;
  // Twin slender front legs + paws
  for (const lx of [-0.046, 0.046]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.32, 10), matCeramic);
    leg.position.set(lx, 0.18, 0.11);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matCeramic);
    paw.scale.set(1, 0.65, 1.45);
    paw.position.set(lx, 0.042, 0.13);
    dogGroup.add(leg, paw);
  }
  const dogNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.066, 0.24, 14), matCeramic);
  dogNeck.position.set(0, 0.44, 0.12);
  dogNeck.rotation.x = 0.2;
  const dogHead = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 14), matCeramic);
  dogHead.position.set(0, 0.54, 0.19);
  dogHead.rotation.x = Math.PI / 2 + 0.12;
  // Swept ceramic ears & curved tail
  for (const ex of [-0.032, 0.032]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.065, 8), matCeramic);
    ear.position.set(ex, 0.585, 0.13);
    ear.rotation.x = -0.85;
    dogGroup.add(ear);
  }
  const dogTail = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 12, Math.PI * 0.7), matCeramic);
  dogTail.rotation.y = Math.PI / 2;
  dogTail.position.set(0, 0.09, -0.14);
  dogGroup.add(dogHaunchL, dogHaunchR, dogBody, dogNeck, dogHead, dogTail);

  registerInteractable({
    id: 'pat-the-dog',
    name: 'Pat the Ceramic Dog',
    getActionLabel: () => 'Pat the dog',
    hitMeshes: [dogPlinth, dogBody, dogNeck, dogHead],
    focusPoint: new THREE.Vector3(-4.45, 0.65, -1.78),
    onInteract: () => {
      audio.playClink();
      onCaption("Pat the white ceramic dog — Joey & Chandler's proudest decorative investment!");
    },
  });
  addPottedPlant(-4.4, -2.35, 0.85);

  // ==================== E. APT 19 BATHROOM ====================
  createHingedDoor({
    id: 'apt19-bath-door',
    name: 'Apt 19 Bathroom Door',
    hingeX: -5.15,
    hingeZ: -2.8,
    width: 0.8,
    height: 2.18,
    axis: 'x',
    dir: 1,
    openDeltaY: 1.48,
    doorMat: mats.creamDoor,
  });

  const tubPorcelain = new THREE.MeshPhysicalMaterial({
    color: '#f6f3ef',
    roughness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const tubBasinPorc = new THREE.MeshStandardMaterial({ color: '#dcd9d2', roughness: 0.22 });
  // Recessed Alcove Bathtub (outer apron, 4 rim ledges, recessed basin, drain, spout, knobs & shower riser)
  const tubFrontApron = addRoundedBox(1.5, 0.48, 0.08, 0.02, 2, -4.35, 0.24, -4.37, tubPorcelain, false);
  addRoundedBox(1.5, 0.48, 0.09, 0.02, 2, -4.35, 0.24, -5.06, tubPorcelain);
  addRoundedBox(0.11, 0.48, 0.78, 0.02, 2, -5.04, 0.24, -4.72, tubPorcelain);
  addRoundedBox(0.11, 0.48, 0.78, 0.02, 2, -3.66, 0.24, -4.72, tubPorcelain);
  const tubFloor = addStaticBox(1.28, 0.14, 0.62, -4.35, 0.07, -4.72, tubBasinPorc);
  colliders.push({ minX: -5.12, maxX: -3.58, minZ: -5.12, maxZ: -4.32 });
  const tubDrain = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 12), mats.chrome);
  tubDrain.position.set(-3.84, 0.145, -4.72);
  const tubSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 10), mats.chrome);
  tubSpout.rotation.z = Math.PI / 2;
  tubSpout.position.set(-3.67, 0.64, -4.72);
  const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.35, 8), mats.chrome);
  showerPipe.position.set(-3.62, 1.32, -4.72);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 0.045, 12), mats.chrome);
  showerHead.position.set(-3.72, 1.94, -4.72);
  showerHead.rotation.z = 0.65;
  const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 10), mats.chrome);
  curtainRod.rotation.z = Math.PI / 2;
  curtainRod.position.set(-4.35, 2.04, -4.36);
  group.add(tubDrain, tubSpout, showerPipe, showerHead, curtainRod);

  // Pleated blue-and-white striped shower curtain hung with chrome rings on west side of rod (east stays open)
  const stripeCurtainMat = new THREE.MeshStandardMaterial({
    map: createShowerCurtainTexture('stripe'),
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 7; i++) {
    const px = -5.06 + i * 0.135;
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.82, 10), stripeCurtainMat);
    fold.position.set(px, 1.12, -4.36 + (i % 2 === 0 ? 0.015 : -0.015));
    fold.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0035, 6, 10), mats.chrome);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(px, 2.04, -4.36);
    group.add(fold, ring);
  }

  // Tub Ledge Toiletries + Chandler's Yellow Plastic Toy Boat
  const sBottle19 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.024, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: '#3b6ea5', roughness: 0.35 })
  );
  sBottle19.position.set(-4.16, 0.54, -4.37);
  addRoundedBox(0.065, 0.02, 0.042, 0.006, 2, -4.06, 0.49, -4.37, new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: 0.45 }));
  addRoundedBox(0.075, 0.036, 0.055, 0.012, 2, -3.98, 0.498, -4.37, new THREE.MeshStandardMaterial({ color: '#5c95c2', roughness: 0.92 }));
  const toyBoatHull = addRoundedBox(0.11, 0.032, 0.052, 0.01, 2, -3.84, 0.496, -4.37, new THREE.MeshStandardMaterial({ color: '#ecc03a', roughness: 0.3 }));
  addStaticBox(0.048, 0.026, 0.036, -3.84, 0.525, -4.37, new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.3 }));
  const boatStack = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.025, 8), new THREE.MeshStandardMaterial({ color: '#cc3d36', roughness: 0.4 }));
  boatStack.position.set(-3.83, 0.548, -4.37);
  group.add(sBottle19, boatStack);

  const water19 = new THREE.Mesh(
    new THREE.PlaneGeometry(1.26, 0.58),
    new THREE.MeshPhysicalMaterial({ color: '#7ed0db', transparent: true, opacity: 0.72, roughness: 0.12 })
  );
  water19.userData.dynamic = true;
  water19.rotation.x = -Math.PI / 2;
  water19.position.set(-4.35, 0.36, -4.72);
  water19.visible = false;
  group.add(water19);
  const tub19State = { filled: false };
  registerInteractable({
    id: 'apt19-tub',
    name: 'Apt 19 Bathtub',
    getActionLabel: () => (tub19State.filled ? 'Drain tub' : 'Fill bathtub'),
    hitMeshes: [tubFrontApron, tubFloor, tubSpout, water19],
    focusPoint: new THREE.Vector3(-4.35, 0.45, -4.72),
    onInteract: () => {
      tub19State.filled = !tub19State.filled;
      water19.visible = tub19State.filled;
      audio.playWater(tub19State.filled);
      onCaption(tub19State.filled ? 'Running the hot water in Apt 19!' : 'Drained the tub.');
    },
  });
  addStaticBox(0.55, 0.012, 0.85, -4.75, 0.006, -4.05, new THREE.MeshStandardMaterial({ color: '#6b94b8', roughness: 0.92 }));

  addRoundedBox(0.46, 0.78, 0.62, 0.03, 2, -3.28, 0.39, -4.45, tubPorcelain, true);
  addCaseworkFronts({ x: -3.28, y: 0.39, z: -4.45, width: 0.46, height: 0.72, depth: 0.62, face: '-x', style: 'doors', cols: 2, mat: tubPorcelain, hardwareMat: mats.chrome });
  buildDetailedSink({
    parent: group,
    x: -3.28,
    y: 0.78,
    z: -4.45,
    width: 0.54,
    depth: 0.42,
    rotY: -Math.PI / 2,
    style: 'bath',
    mats,
  });
  // Towel bar + folded blue hand towel on west bathroom wall
  addStaticBox(0.03, 0.02, 0.44, -5.06, 1.15, -3.65, mats.chrome);
  addRoundedBox(0.04, 0.36, 0.32, 0.012, 2, -5.03, 1.0, -3.65, new THREE.MeshStandardMaterial({ color: '#5882a6', roughness: 0.9 }));

  addStaticBox(0.04, 0.85, 0.62, -3.09, 1.52, -4.45, mats.brass);
  const apt19Mirror = new Reflector(new THREE.PlaneGeometry(0.54, 0.76), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0x9aa2aa,
  });
  apt19Mirror.userData.dynamic = true;
  apt19Mirror.position.set(-3.115, 1.52, -4.45);
  apt19Mirror.rotation.y = -Math.PI / 2;
  group.add(apt19Mirror);

  // Apt 19 Vanity Toiletries, Twin Chrome Vanity Sconces, TP Holder, Trash Can & Canvas Hamper
  const mug19 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.022, 0.072, 10),
    new THREE.MeshStandardMaterial({ color: '#456a8c', roughness: 0.38 })
  );
  mug19.position.set(-3.2, 0.816, -4.23);
  const shaveCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.13, 12),
    new THREE.MeshStandardMaterial({ color: '#d8453c', roughness: 0.32 })
  );
  shaveCan.position.set(-3.18, 0.845, -4.64);
  const soapPump19 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.028, 0.09, 10),
    new THREE.MeshStandardMaterial({ color: '#7ea2b8', roughness: 0.35 })
  );
  soapPump19.position.set(-3.2, 0.825, -4.55);
  group.add(mug19, shaveCan, soapPump19);
  for (const [tz, tc] of [[-4.24, '#d9534f'], [-4.22, '#5bc0de']]) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.105, 6), new THREE.MeshStandardMaterial({ color: tc }));
    br.position.set(-3.2, 0.85, tz);
    br.rotation.x = tz < -4.23 ? -0.15 : 0.15;
    group.add(br);
  }
  const sconceMat19 = new THREE.MeshStandardMaterial({ color: '#f6f3ee', emissive: '#ffe0aa', emissiveIntensity: 0.72, roughness: 0.42, side: THREE.DoubleSide });
  for (const sz of [-4.06, -4.84]) {
    const sBack = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.018, 12), mats.chrome);
    sBack.rotation.z = Math.PI / 2;
    sBack.position.set(-3.095, 1.54, sz);
    const sArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), mats.chrome);
    sArm.rotation.z = Math.PI / 2;
    sArm.position.set(-3.14, 1.54, sz);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.052, 0.095, 12, 1, true), sconceMat19);
    shade.position.set(-3.18, 1.59, sz);
    group.add(sBack, sArm, shade);
  }
  addStaticBox(0.14, 0.02, 0.02, -3.14, 0.62, -3.62, mats.chrome);
  const tpRoll19 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.105, 12), new THREE.MeshStandardMaterial({ color: '#f4f1ec', roughness: 0.88 }));
  tpRoll19.rotation.z = Math.PI / 2;
  tpRoll19.position.set(-3.16, 0.62, -3.62);
  const bathCan19 = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.24, 14), mats.chrome);
  bathCan19.position.set(-3.26, 0.12, -3.02);
  group.add(tpRoll19, bathCan19);
  addRoundedBox(0.32, 0.52, 0.32, 0.02, 2, -5.08, 0.26, -4.02, new THREE.MeshStandardMaterial({ map: createWickerTexture(), roughness: 0.88 }));

  buildDetailedToilet({ group, colliders, x: -3.32, y: 0, z: -3.35, rotY: -Math.PI / 2, mats });

  // ==================== F. CHANDLER'S & JOEY'S BEDROOMS ====================
  createHingedDoor({
    id: 'chandler-door',
    name: "Chandler's Bedroom Door",
    hingeX: -8.4,
    hingeZ: -1.1,
    width: 0.8,
    height: 2.18,
    axis: 'z',
    dir: 1,
    openDeltaY: -1.48,
    doorMat: mats.creamDoor,
    customCaption: (open) =>
      open
        ? "Opened Chandler's bedroom door — still bolted together from when Joey sawed it in half!"
        : "Closed Chandler's sawed-in-half bedroom door.",
    extraBuilder: (doorGroup) => {
      // Iconic S3 "The One With the Cat" sawed-in-half horizontal kerf + twin steel mending plates
      const sawLine = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.014, 0.802), mats.black);
      sawLine.position.set(0, 1.08, 0.4);
      doorGroup.add(sawLine);
      for (const sideX of [-0.034, 0.034]) {
        for (const mz of [0.22, 0.58]) {
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.14, 0.08), mats.chrome);
          plate.position.set(sideX, 1.08, mz);
          doorGroup.add(plate);
        }
      }
    },
  });

  addContactShadow(-10.1, -0.25, 1.85, 2.0);
  addRoundedBox(1.52, 0.32, 1.85, 0.04, 2, -10.1, 0.22, -0.25, mats.walnut, true);
  addRoundedBox(1.58, 0.98, 0.1, 0.03, 2, -10.1, 0.52, -1.16, mats.walnut); // wooden headboard
  addRoundedBox(1.46, 0.16, 1.56, 0.05, 3, -10.1, 0.44, -0.18, new THREE.MeshStandardMaterial({ map: createFabricTexture('chandlerBlue'), roughness: 0.88 }));
  const whitePillowMat = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.85 });
  addRoundedBox(1.42, 0.12, 0.26, 0.03, 2, -10.1, 0.46, -0.96, whitePillowMat);
  for (const px of [-10.42, -9.78]) addRoundedBox(0.52, 0.13, 0.3, 0.045, 2, px, 0.54, -0.94, whitePillowMat);
  addRoundedBox(0.44, 0.52, 0.44, 0.02, 2, -11.15, 0.26, -1.05, mats.walnut, true);
  addCaseworkFronts({ x: -11.15, y: 0.26, z: -1.05, width: 0.44, height: 0.48, depth: 0.44, face: '+z', style: 'drawers', rows: 2, cols: 1, mat: mats.walnut });
  createLampInteractable({ id: 'chandler-lamp', name: "Chandler's Bedside Lamp", x: -11.15, y: 0.52, z: -1.05, height: 0.38, baseColor: '#5c7c99' });

  addRoundedBox(1.15, 0.74, 0.56, 0.02, 2, -10.95, 0.37, 1.78, mats.creamTrim, true);
  addCaseworkFronts({ x: -10.95, y: 0.37, z: 1.78, width: 1.15, height: 0.7, depth: 0.56, face: '-z', style: 'drawers', rows: 3, cols: 2, mat: mats.creamTrim });
  // 90s Swivel Office Chair (5-star base, casters, pole, upholstered seat, backrest, armrests)
  const chairBlueMat = new THREE.MeshStandardMaterial({ color: '#426f9c', roughness: 0.8 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = addStaticBox(0.036, 0.03, 0.24, -10.95 + Math.sin(a) * 0.12, 0.04, 1.15 + Math.cos(a) * 0.12, mats.black);
    arm.rotation.y = a;
  }
  const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.38, 10), mats.black);
  cPole.position.set(-10.95, 0.24, 1.15);
  group.add(cPole);
  addRoundedBox(0.46, 0.08, 0.44, 0.025, 2, -10.95, 0.46, 1.15, chairBlueMat);
  addRoundedBox(0.42, 0.42, 0.07, 0.025, 2, -10.95, 0.72, 0.94, chairBlueMat);
  addStaticBox(0.04, 0.18, 0.06, -10.95, 0.5, 0.94, mats.black);
  for (const ax of [-11.19, -10.71]) addRoundedBox(0.045, 0.03, 0.28, 0.01, 2, ax, 0.62, 1.15, mats.black);

  // Detailed 90s PC Tower (CD-ROM & floppy slots), CRT Monitor + Swivel Stand + Keyboard & Mouse
  const pcTower = addRoundedBox(0.22, 0.38, 0.38, 0.015, 2, -10.55, 0.93, 1.82, mats.creamTrim);
  addStaticBox(0.15, 0.034, 0.01, -10.55, 1.05, 1.628, mats.black); // CD-ROM drive bay
  addStaticBox(0.12, 0.012, 0.01, -10.55, 0.98, 1.628, mats.black); // 3.5" floppy slot
  addStaticBox(0.02, 0.02, 0.012, -10.6, 0.84, 1.628, new THREE.MeshStandardMaterial({ color: '#45d66b', emissive: '#45d66b', emissiveIntensity: 0.7 }));

  const pcMonitor = addRoundedBox(0.42, 0.34, 0.32, 0.025, 2, -10.98, 0.96, 1.84, mats.creamTrim);
  const pcStand = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.045, 16), mats.creamTrim);
  pcStand.position.set(-10.98, 0.765, 1.84);
  group.add(pcStand);
  const pcScreenMat = new THREE.MeshStandardMaterial({
    map: createWenusPcTexture(true),
    emissiveMap: createWenusPcTexture(true),
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.65,
  });
  const pcScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.25), pcScreenMat);
  pcScreen.position.set(-10.98, 0.97, 1.678);
  pcScreen.rotation.y = Math.PI;
  group.add(pcScreen);

  // 90s Mechanical Keyboard & Mouse on blue mousepad
  const kbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.022, 0.16),
    [
      mats.creamTrim,
      mats.creamTrim,
      new THREE.MeshStandardMaterial({ map: createKeyboardTexture(), roughness: 0.55 }),
      mats.creamTrim,
      mats.creamTrim,
      mats.creamTrim,
    ]
  );
  kbMesh.position.set(-11.02, 0.752, 1.59);
  kbMesh.rotation.y = Math.PI;
  addStaticBox(0.2, 0.004, 0.22, -11.34, 0.742, 1.59, new THREE.MeshStandardMaterial({ color: '#2b4f7c', roughness: 0.85 }));
  const mouseMesh = addRoundedBox(0.06, 0.026, 0.1, 0.01, 2, -11.34, 0.756, 1.59, mats.creamTrim);
  group.add(kbMesh);

  const pcState = { on: true };
  registerInteractable({
    id: 'chandler-pc',
    name: "Chandler's 90s PC",
    getActionLabel: () => (pcState.on ? 'Sleep PC' : 'Run WENUS report'),
    hitMeshes: [pcMonitor, pcScreen, pcTower],
    focusPoint: new THREE.Vector3(-10.98, 0.95, 1.72),
    onInteract: () => {
      pcState.on = !pcState.on;
      const oldTex = pcScreenMat.map;
      const newTex = createWenusPcTexture(pcState.on);
      pcScreenMat.map = newTex;
      pcScreenMat.emissiveMap = newTex;
      pcScreenMat.emissiveIntensity = pcState.on ? 0.65 : 0.05;
      pcScreenMat.needsUpdate = true;
      oldTex?.dispose();
      audio.playComputerBeep();
      onCaption(pcState.on ? "W.E.N.U.S. Q4 projection loaded — don't forget the cover sheet!" : 'Monitor put to sleep.');
    },
  });

  addRoundedBox(0.92, 0.82, 0.46, 0.02, 2, -9.55, 0.41, 1.82, mats.walnut, true);
  addCaseworkFronts({ x: -9.55, y: 0.41, z: 1.82, width: 0.92, height: 0.78, depth: 0.46, face: '-z', style: 'drawers', rows: 4, cols: 1, mat: mats.walnut });

  // Chandler's Venetian Blinds, Woven Area Rug, Framed Art, Nightstand Alarm Clock & Desk Mug/Floppies
  const blindMat19 = new THREE.MeshStandardMaterial({ color: '#ece7df', roughness: 0.45 });
  for (const bx of [-10.825, -9.375]) {
    for (let s = 0; s < 10; s++) {
      addStaticBox(0.88, 0.012, 0.024, bx, 0.98 + s * 0.125, -1.33, blindMat19);
    }
  }
  const chRug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.9),
    new THREE.MeshStandardMaterial({ map: apt19RugTex, color: '#9eb2c4', roughness: 0.92 })
  );
  chRug.rotation.x = -Math.PI / 2;
  chRug.position.set(-10.1, 0.006, 0.42);
  chRug.receiveShadow = true;
  group.add(chRug);
  addFramedArt(createFramedArtTexture('knicks'), 0.48, 0.62, -11.71, 1.62, 0.45, Math.PI / 2);
  addFramedArt(createFramedArtTexture('geometric'), 0.42, 0.54, -9.55, 1.64, 2.11, Math.PI);
  addRoundedBox(0.085, 0.055, 0.045, 0.01, 2, -11.02, 0.548, -0.92, mats.black);
  const deskMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.032, 0.085, 12),
    new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 0.35 })
  );
  deskMug.position.set(-10.72, 0.782, 1.62);
  group.add(deskMug);
  for (let d = 0; d < 3; d++) {
    addStaticBox(0.09, 0.006, 0.092, -11.24, 0.743 + d * 0.007, 1.82, mats.black);
  }
  // Pre-war cast-iron radiator under Chandler's north window
  for (let i = 0; i < 7; i++) {
    addRoundedBox(0.042, 0.54, 0.14, 0.012, 2, -11.12 + i * 0.1, 0.28, -1.24, radMat);
  }

  createHingedDoor({
    id: 'joey-door',
    name: "Joey's Bedroom Door",
    hingeX: -8.4,
    hingeZ: 2.4,
    width: 0.8,
    height: 2.18,
    axis: 'z',
    dir: 1,
    openDeltaY: -1.48,
    doorMat: mats.creamDoor,
  });

  addContactShadow(-10.6, 4.05, 2.0, 1.85);
  addRoundedBox(1.85, 0.32, 1.52, 0.04, 2, -10.6, 0.22, 4.05, mats.walnut, true);
  addRoundedBox(0.1, 0.98, 1.58, 0.03, 2, -11.5, 0.52, 4.05, mats.walnut); // wooden headboard
  addRoundedBox(1.56, 0.16, 1.46, 0.05, 3, -10.52, 0.44, 4.05, new THREE.MeshStandardMaterial({ map: createFabricTexture('joeyGold'), roughness: 0.88 }));
  const jPillowMat = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.85 });
  addRoundedBox(0.26, 0.12, 1.42, 0.03, 2, -11.3, 0.46, 4.05, jPillowMat);
  for (const pz of [3.72, 4.38]) addRoundedBox(0.3, 0.13, 0.52, 0.045, 2, -11.28, 0.54, pz, jPillowMat);

  addRoundedBox(0.46, 0.52, 0.46, 0.02, 2, -11.4, 0.26, 3.05, mats.walnut, true);
  addCaseworkFronts({ x: -11.4, y: 0.26, z: 3.05, width: 0.46, height: 0.48, depth: 0.46, face: '+x', style: 'drawers', rows: 2, cols: 1, mat: mats.walnut });
  createLampInteractable({ id: 'joey-lamp', name: "Joey's Bedside Lamp", x: -11.4, y: 0.52, z: 3.05, height: 0.38, baseColor: '#c96844' });

  const hugsyGroup = new THREE.Group();
  hugsyGroup.position.set(-11.2, 0.62, 3.62);
  hugsyGroup.rotation.y = Math.PI / 2;
  group.add(hugsyGroup);
  const hugsyBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), mats.black);
  hugsyBody.scale.set(1, 1.25, 0.9);
  const hugsyBelly = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#f2f2f4', roughness: 0.85 })
  );
  hugsyBelly.position.set(0, -0.02, 0.045);
  const hugsyGoggles = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.04, 0.06),
    new THREE.MeshStandardMaterial({ color: '#d87a32' })
  );
  hugsyGoggles.position.set(0, 0.14, 0.05);
  hugsyGroup.add(hugsyBody, hugsyBelly, hugsyGoggles);

  registerInteractable({
    id: 'hugsy-penguin',
    name: 'Hugsy the Bedtime Penguin',
    getActionLabel: () => 'Check Hugsy',
    hitMeshes: [hugsyBody, hugsyBelly, hugsyGoggles],
    focusPoint: new THREE.Vector3(-11.2, 0.65, 3.62),
    onInteract: () => {
      audio.playChime();
      onCaption("Hugsy, Joey's official bedtime penguin pal!");
    },
  });

  addRoundedBox(1.2, 0.82, 0.44, 0.02, 2, -9.95, 0.41, 2.52, mats.walnut, true);
  addCaseworkFronts({ x: -9.95, y: 0.41, z: 2.52, width: 1.2, height: 0.78, depth: 0.44, face: '+z', style: 'drawers', rows: 3, cols: 2, mat: mats.walnut });
  addRoundedBox(0.46, 0.82, 1.1, 0.02, 2, -8.72, 0.41, 4.0, mats.walnut, true);
  addCaseworkFronts({ x: -8.72, y: 0.41, z: 4.0, width: 0.46, height: 0.78, depth: 1.1, face: '-x', style: 'drawers', rows: 4, cols: 1, mat: mats.walnut });
  // Sculpted Leather Armchair in Joey's bedroom
  const jChairG = new THREE.Group();
  jChairG.position.set(-8.98, 0, 5.15);
  jChairG.rotation.y = -2.35;
  group.add(jChairG);
  addRoundedBox(0.74, 0.24, 0.72, 0.06, 3, 0, 0.24, 0, matLeather, false, jChairG);
  addRoundedBox(0.74, 0.48, 0.18, 0.06, 3, 0, 0.52, -0.28, matLeather, false, jChairG);
  addRoundedBox(0.16, 0.38, 0.72, 0.06, 3, -0.35, 0.38, 0, matLeather, false, jChairG);
  addRoundedBox(0.16, 0.38, 0.72, 0.06, 3, 0.35, 0.38, 0, matLeather, false, jChairG);
  addRoundedBox(0.58, 0.24, 0.12, 0.03, 2, 0, 0.76, -0.28, new THREE.MeshStandardMaterial({ color: '#3b597d', roughness: 0.86 }), false, jChairG);
  colliders.push({ minX: -9.36, maxX: -8.6, minZ: 4.77, maxZ: 5.53 });

  // Joey's Iconic Posters (Scarface, Guinness - ZERO faces), Area Rug, Audition Scripts & Alarm Clock
  addFramedArt(createFramedArtTexture('scarface'), 0.58, 0.78, -9.95, 1.66, 2.29, 0);
  addFramedArt(createFramedArtTexture('guinness'), 0.54, 0.74, -8.49, 1.66, 4.0, -Math.PI / 2);
  const joeyRug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.8),
    new THREE.MeshStandardMaterial({ map: apt19RugTex, color: '#c48066', roughness: 0.92 })
  );
  joeyRug.rotation.x = -Math.PI / 2;
  joeyRug.position.set(-10.15, 0.006, 3.95);
  joeyRug.receiveShadow = true;
  group.add(joeyRug);
  addRoundedBox(0.085, 0.055, 0.045, 0.01, 2, -11.34, 0.548, 3.16, mats.black);
  for (let s = 0; s < 3; s++) {
    const script = addStaticBox(0.22, 0.01, 0.28, -9.95, 0.825 + s * 0.011, 2.52, new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.85 }));
    script.rotation.y = (s - 1) * 0.14;
  }

  addFramedArt(createFramedArtTexture('knicks'), 0.56, 0.7, -4.72, 1.72, 3.0, Math.PI / 2, arch.southCutawayMeshes);
  addFramedArt(createFramedArtTexture('abstract'), 0.64, 0.78, -3.65, 1.74, 2.61, Math.PI, arch.southCutawayMeshes);

  return { apt19Mirror, syncTv19Glow };
}
