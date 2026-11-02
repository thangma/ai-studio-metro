import * as THREE from 'three';
import { StationMaterials } from './materials';
import { StationCollisionBox, StationRamp } from './metroStationBuilder';
import { createSignboardTexture } from './textures';
import { buildStairBank } from './stairBankBuilder';

export interface JourneyExtensionResult {
  group: THREE.Group;
  collisionBoxes: StationCollisionBox[];
  ramps: StationRamp[];
  psdDoorsNextStation: { leftDoor: THREE.Mesh; rightDoor: THREE.Mesh; z: number }[];
  storeTriggerBounds: { minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number };
}

export function buildJourneyExtension(materials: StationMaterials): JourneyExtensionResult {
  const group = new THREE.Group();
  group.name = 'JourneyExtensionRoot';

  const collisionBoxes: StationCollisionBox[] = [];
  const ramps: StationRamp[] = [];
  const psdDoorsNextStation: JourneyExtensionResult['psdDoorsNextStation'] = [];

  // =========================================================================
  // SECTION 1: SCENIC NATURE RAIL VIADUCT & LANDSCAPE (Z = 65m to Z = 315m)
  // =========================================================================
  const natureGroup = new THREE.Group();
  natureGroup.name = 'ScenicNatureValley';

  // 1. Concrete Tunnel Portal Arch at Z = 65m (Exit from underground into sunlight)
  // Real opening (piers + lintel) instead of a solid block, so the train and
  // the forward view pass cleanly through the portal.
  [-1, 1].forEach((side) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.0, 16.0, 4.0), materials.concreteWall);
    pier.position.set(side * 15.5, -12.5, 65);
    natureGroup.add(pier);
  });

  const portalLintel = new THREE.Mesh(new THREE.BoxGeometry(34.0, 7.0, 4.0), materials.concreteWall);
  portalLintel.position.set(0, -8.0, 65);
  natureGroup.add(portalLintel);

  // Left & right portal retaining walls
  const wingWallL = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 18), materials.concreteWall);
  wingWallL.position.set(-20, -11.0, 72);
  wingWallL.rotation.y = 0.2;
  natureGroup.add(wingWallL);

  const wingWallR = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 18), materials.concreteWall);
  wingWallR.position.set(20, -11.0, 72);
  wingWallR.rotation.y = -0.2;
  natureGroup.add(wingWallR);

  // 2. Elevated Railway Viaduct Bridge (Y = -18.8m trackbed, Z from 65 to 315m)
  // Track 1 viaduct deck (Where player's train runs at X = -10.5m)
  const bridgeLength = 250;
  const viaductDeck = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 1.2, bridgeLength),
    materials.concreteWall
  );
  viaductDeck.position.set(-10.5, -19.4, 65 + bridgeLength / 2);
  viaductDeck.receiveShadow = true;
  natureGroup.add(viaductDeck);

  // Track 2 viaduct deck (Opposite track at X = +10.5m)
  const viaductDeck2 = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 1.2, bridgeLength),
    materials.concreteWall
  );
  viaductDeck2.position.set(10.5, -19.4, 65 + bridgeLength / 2);
  viaductDeck2.receiveShadow = true;
  natureGroup.add(viaductDeck2);

  // Viaduct Ballast & Steel Rails
  [-10.5, 10.5].forEach((tx) => {
    // Ballast
    const bal = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.25, bridgeLength), materials.trackBallast);
    bal.position.set(tx, -18.7, 65 + bridgeLength / 2);
    natureGroup.add(bal);

    // Twin rails
    [-0.7175, 0.7175].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, bridgeLength), materials.railSteel);
      rail.position.set(tx + rx, -18.5, 65 + bridgeLength / 2);
      natureGroup.add(rail);
    });

    // Viaduct Bridge Steel Safety Parapets / Railings
    const parapetOuter = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, bridgeLength), materials.steelStructure);
    parapetOuter.position.set(tx < 0 ? tx - 3.4 : tx + 3.4, -18.3, 65 + bridgeLength / 2);
    natureGroup.add(parapetOuter);
  });

  // Tall Concrete Bridge Piers down into the valley floor / river (Y = -28m)
  for (let pz = 85; pz <= 300; pz += 30) {
    [-10.5, 10.5].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 10.0, 3.2), materials.concreteWall);
      pier.position.set(px, -24.4, pz);
      pier.castShadow = true;
      natureGroup.add(pier);
    });
  }

  // Overhead Catenary Gantries & Contact Wires along the viaduct
  for (let gz = 80; gz <= 310; gz += 28) {
    const gantry = new THREE.Group();
    gantry.position.set(0, -18.8, gz);

    // Left & right gantry poles
    [-14.5, 14.5].forEach((gx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 7.5, 8), materials.steelStructure);
      pole.position.set(gx, 3.75, 0);
      gantry.add(pole);
    });

    // Horizontal crossbeam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(29.5, 0.25, 0.25), materials.steelStructure);
    beam.position.set(0, 6.8, 0);
    gantry.add(beam);

    // Dropper brackets over tracks
    [-10.5, 10.5].forEach((tx) => {
      const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), materials.steelStructure);
      drop.position.set(tx, 6.0, 0);
      gantry.add(drop);
    });

    natureGroup.add(gantry);
  }

  // Overhead wire spans (Continuous copper wire along track)
  [-10.5, 10.5].forEach((tx) => {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, bridgeLength, 4), materials.railSteel);
    wire.rotation.x = Math.PI / 2;
    wire.position.set(tx, -13.5, 65 + bridgeLength / 2);
    natureGroup.add(wire);
  });

  // 3. Shimmering River / Lake (Z = 120m to 220m, Y = -27.2m)
  const riverGeo = new THREE.PlaneGeometry(360, 110);
  const riverMesh = new THREE.Mesh(riverGeo, materials.water);
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, -27.2, 170);
  riverMesh.receiveShadow = true;
  natureGroup.add(riverMesh);

  // Sandy riverbanks
  const bankNorth = new THREE.Mesh(new THREE.BoxGeometry(360, 1.2, 16), materials.sidewalk);
  bankNorth.position.set(0, -26.8, 114);
  natureGroup.add(bankNorth);

  const bankSouth = new THREE.Mesh(new THREE.BoxGeometry(360, 1.2, 16), materials.sidewalk);
  bankSouth.position.set(0, -26.8, 226);
  natureGroup.add(bankSouth);

  // 4. Rolling Green Mountains & Natural Hillsides
  // Valley floor terrain
  const valleyFloor = new THREE.Mesh(new THREE.PlaneGeometry(380, 260), materials.grass);
  valleyFloor.rotation.x = -Math.PI / 2;
  valleyFloor.position.set(0, -28.0, 190);
  valleyFloor.receiveShadow = true;
  natureGroup.add(valleyFloor);

  // West Mountain Ridge (Layered hills visible prominently from train's left windows)
  const hillProfiles = [
    { x: -55, y: -16, z: 95, sx: 38, sy: 22, sz: 55 },
    { x: -75, y: -10, z: 145, sx: 50, sy: 34, sz: 70 },
    { x: -60, y: -12, z: 205, sx: 44, sy: 28, sz: 65 },
    { x: -70, y: -8, z: 265, sx: 52, sy: 38, sz: 75 },
    { x: -45, y: -15, z: 295, sx: 35, sy: 24, sz: 50 },
    // East Hills (visible across track)
    { x: 50, y: -15, z: 100, sx: 36, sy: 24, sz: 55 },
    { x: 70, y: -11, z: 155, sx: 48, sy: 32, sz: 65 },
    { x: 65, y: -13, z: 220, sx: 46, sy: 30, sz: 70 },
    { x: 55, y: -14, z: 280, sx: 40, sy: 26, sz: 60 },
  ];

  hillProfiles.forEach((hp) => {
    // Green lush hill body
    const hill = new THREE.Mesh(new THREE.ConeGeometry(hp.sx, hp.sy, 9), materials.grass);
    hill.position.set(hp.x, hp.y + hp.sy / 2 - 28, hp.z);
    hill.scale.set(1.0, 0.7, hp.sz / hp.sx);
    hill.castShadow = true;
    hill.receiveShadow = true;
    natureGroup.add(hill);

    // Rocky peak accent
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(hp.sx * 0.35, 1), materials.mountainRock);
    rock.position.set(hp.x + 3, hp.y + hp.sy * 0.7 - 28, hp.z - 2);
    natureGroup.add(rock);
  });

  // 5. Stylized 3D Pine & Leafy Trees along Hillsides & Riverbanks
  const treePositions: { x: number; z: number; scale: number; type: 'pine' | 'leafy' }[] = [];
  // Populate tree positions naturally
  for (let z = 75; z <= 305; z += 12) {
    // West hillside trees
    treePositions.push({ x: -28 - (z % 15), z, scale: 0.9 + ((z * 7) % 5) * 0.15, type: z % 2 === 0 ? 'pine' : 'leafy' });
    treePositions.push({ x: -44 - ((z * 3) % 20), z: z + 4, scale: 1.2 + ((z * 4) % 4) * 0.2, type: 'leafy' });
    treePositions.push({ x: -62 - ((z * 5) % 18), z: z - 3, scale: 1.4, type: 'pine' });
    // East hillside trees
    treePositions.push({ x: 28 + (z % 14), z, scale: 0.9 + ((z * 5) % 4) * 0.15, type: 'leafy' });
    treePositions.push({ x: 42 + ((z * 2) % 22), z: z + 5, scale: 1.3, type: 'pine' });
  }

  treePositions.forEach((tp) => {
    const tree = new THREE.Group();
    tree.position.set(tp.x, -27.5, tp.z);
    tree.scale.setScalar(tp.scale);

    // Trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 4.0, 7), materials.woodTrunk);
    trunk.position.y = 2.0;
    trunk.castShadow = true;
    tree.add(trunk);

    if (tp.type === 'pine') {
      // 3 conical tiers
      [3.5, 5.0, 6.2].forEach((ty, idx) => {
        const radius = 2.2 - idx * 0.55;
        const tier = new THREE.Mesh(new THREE.ConeGeometry(radius, 2.2, 7), materials.pineFoliage);
        tier.position.y = ty;
        tier.castShadow = true;
        tree.add(tier);
      });
    } else {
      // Round lush leafy crown
      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 1), materials.foliageGreen);
      crown1.position.y = 4.8;
      crown1.scale.set(1.1, 0.9, 1.1);
      crown1.castShadow = true;
      tree.add(crown1);

      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 1), materials.foliageGreen);
      crown2.position.set(0.4, 6.2, -0.3);
      tree.add(crown2);
    }

    natureGroup.add(tree);
  });

  // 6. Fluffy Low-Poly Clouds Floating in Sunny Sky
  const cloudData = [
    { x: -60, y: 32, z: 110, s: 1.2 },
    { x: 30, y: 38, z: 150, s: 1.5 },
    { x: -40, y: 28, z: 200, s: 1.1 },
    { x: 50, y: 35, z: 250, s: 1.4 },
    { x: -20, y: 40, z: 290, s: 1.3 },
  ];

  cloudData.forEach((cd) => {
    const cloud = new THREE.Group();
    cloud.position.set(cd.x, cd.y, cd.z);
    cloud.scale.setScalar(cd.s);

    [-4, 0, 4].forEach((cx, idx) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(3.5 - Math.abs(cx) * 0.3, 1), materials.cloudWhite);
      puff.position.set(cx, idx === 1 ? 1.0 : 0, (idx % 2) * 1.5);
      cloud.add(puff);
    });

    natureGroup.add(cloud);
  });

  group.add(natureGroup);

  // =========================================================================
  // SECTION 2: GA CẦU GIẤY (NEXT STATION) - PLATFORM & CONCOURSE
  // =========================================================================
  const stationGroup = new THREE.Group();
  stationGroup.name = 'GaCauGiayStation';

  // 1. Station Arrival Portal & Canopy (Z = 315m to 420m)
  // Island Platform at Y = -16.75m (Same standard metro depth!)
  // Length 95m (Z from 315 to 410m, center Z = 362.5m), Width 14.8m (X in [-7.4, +7.4])
  const nextPlatGeo = new THREE.BoxGeometry(14.8, 0.4, 95);
  const nextPlatMesh = new THREE.Mesh(nextPlatGeo, materials.platformFloor);
  nextPlatMesh.position.set(0, -16.75 - 0.2, 362.5);
  nextPlatMesh.receiveShadow = true;
  stationGroup.add(nextPlatMesh);

  // Platform tactile yellow warning paver lines
  [-7.0, 7.0].forEach((tx) => {
    const tac = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 95), materials.tactilePaving);
    tac.position.set(tx, -16.72, 362.5);
    stationGroup.add(tac);
  });

  // Track bed for Next Station (Y = -19.50m)
  const trackBedNext = new THREE.Mesh(new THREE.BoxGeometry(32, 0.5, 105), materials.trackBallast);
  trackBedNext.position.set(0, -19.5, 365);
  stationGroup.add(trackBedNext);

  // Rails for Track 1 & Track 2 in Ga Cầu Giấy
  [-10.5, 10.5].forEach((tx) => {
    [-0.7175, 0.7175].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 105), materials.railSteel);
      rail.position.set(tx + rx, -19.2, 365);
      stationGroup.add(rail);
    });
  });

  // Station Glass Skylight Roof Canopy
  // The platform→concourse stair bank rises through this roof. Split the
  // canopy around a stairwell opening (Z = 394..410) so the upper steps have
  // full headroom instead of a low ceiling the player would walk into.
  const stairWellMinX = -4.2;
  const stairWellMaxX = 4.2;
  const stairWellMinZ = 394;
  const stairWellMaxZ = 410;
  const canopyMinZ = 315;
  const canopyMaxZ = 410;

  // West and east canopy strips beside the stairwell
  [-1, 1].forEach((side) => {
    const stripWidth = 13 - Math.abs(stairWellMaxX);
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(stripWidth, 0.4, canopyMaxZ - canopyMinZ),
      materials.steelStructure
    );
    strip.position.set(
      side * (Math.abs(stairWellMaxX) + stripWidth / 2),
      -10.2,
      (canopyMinZ + canopyMaxZ) / 2
    );
    stationGroup.add(strip);
  });

  // North canopy strip between the platform and the stairwell opening
  const northCanopyLength = stairWellMinZ - canopyMinZ;
  const northCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(stairWellMaxX - stairWellMinX, 0.4, northCanopyLength),
    materials.steelStructure
  );
  northCanopy.position.set(0, -10.2, canopyMinZ + northCanopyLength / 2);
  stationGroup.add(northCanopy);

  // Structural trim framing the stairwell opening
  [stairWellMinX, stairWellMaxX].forEach((x) => {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.55, stairWellMaxZ - stairWellMinZ),
      materials.structuralColumn
    );
    trim.position.set(x, -10.2, (stairWellMinZ + stairWellMaxZ) / 2);
    stationGroup.add(trim);
  });
  const trimNorth = new THREE.Mesh(
    new THREE.BoxGeometry(stairWellMaxX - stairWellMinX, 0.55, 0.25),
    materials.structuralColumn
  );
  trimNorth.position.set(0, -10.2, stairWellMinZ);
  stationGroup.add(trimNorth);

  // Glass skylight strips in the remaining roof (stop at the stairwell)
  [-4, 4].forEach((rx) => {
    const skylightLength = stairWellMinZ - 317.5;
    const skylight = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.1, skylightLength),
      materials.glassBalustrade
    );
    skylight.position.set(rx, -10.0, 317.5 + skylightLength / 2);
    stationGroup.add(skylight);
  });

  // Structural Columns on Platform
  for (let cz = 325; cz <= 380; cz += 18) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.0, 6.5, 0.8), materials.structuralColumn);
    col.position.set(0, -13.5, cz);
    col.castShadow = true;
    stationGroup.add(col);

    // Signboard on column: "GA CẦU GIẤY"
    const colSignTex = createSignboardTexture('GA CẦU GIẤY', 'CAU GIAY STATION • LINE 3', 'train', '#00a39b');
    const colSign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: colSignTex }));
    colSign.position.set(0, -14.8, cz + 0.42);
    stationGroup.add(colSign);

    const colSignRev = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: colSignTex }));
    colSignRev.position.set(0, -14.8, cz - 0.42);
    colSignRev.rotation.y = Math.PI;
    stationGroup.add(colSignRev);

    collisionBoxes.push({ minX: -0.6, maxX: 0.6, minY: -16.75, maxY: -10, minZ: cz - 0.5, maxZ: cz + 0.5 });
  }

  // Platform Screen Doors (PSD) along Track 1 at X = -7.43m (Where train docks!)
  // Door positions matching 5-car train stopped with center at Z = 365m:
  // offsets: [-38, -19, 0, 19, 38] -> [327, 346, 365, 384, 403]
  const nextDoorZ = [327, 346, 365, 384, 403];
  let lastDoorZ = 315;
  nextDoorZ.forEach((dz) => {
    const span = dz - 1.4 - lastDoorZ;
    if (span > 0.5) {
      const fixedGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, span), materials.glassPSD);
      fixedGlass.position.set(-7.43, -15.4, (lastDoorZ + dz - 1.4) / 2);
      stationGroup.add(fixedGlass);

      collisionBoxes.push({
        minX: -7.6, maxX: -7.2,
        minY: -16.75, maxY: -13.5,
        minZ: lastDoorZ, maxZ: dz - 1.4,
      });
    }

    // Sliding Door Pair
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.65, 1.2), materials.glassPSD);
    leftDoor.position.set(-7.43, -15.4, dz - 0.6);
    stationGroup.add(leftDoor);

    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.65, 1.2), materials.glassPSD);
    rightDoor.position.set(-7.43, -15.4, dz + 0.6);
    stationGroup.add(rightDoor);

    psdDoorsNextStation.push({ leftDoor, rightDoor, z: dz });
    lastDoorZ = dz + 1.4;
  });

  // Trailing PSD glass
  const trailSpan = 410 - lastDoorZ;
  if (trailSpan > 0.5) {
    const fixedGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, trailSpan), materials.glassPSD);
    fixedGlass.position.set(-7.43, -15.4, (lastDoorZ + 410) / 2);
    stationGroup.add(fixedGlass);

    collisionBoxes.push({
      minX: -7.6, maxX: -7.2,
      minY: -16.75, maxY: -13.5,
      minZ: lastDoorZ, maxZ: 410,
    });
  }

  // Right side platform barrier wall (X = +7.43m)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 95), materials.glassPSD);
  rightWall.position.set(7.43, -15.15, 362.5);
  stationGroup.add(rightWall);
  collisionBoxes.push({ minX: 7.3, maxX: 7.6, minY: -16.75, maxY: -13.0, minZ: 315, maxZ: 410 });

  // 2. Escalators / Stairs from Platform (-16.75m) to Concourse (-10.00m)
  // Located at Z = 385m to 415m (Length 30m, rise 6.75m)
  // Built with the exact same staircase/escalator language as the main
  // street entrance descent (treads + risers, handrails, truss, balustrades).
  const rampZStart = 385;
  const rampZEnd = 415;
  const rampStartY = -16.75;
  const rampEndY = -10.0;

  buildStairBank(stationGroup, {
    materials,
    startZ: rampZStart,
    endZ: rampZEnd,
    startY: rampStartY,
    endY: rampEndY,
    stairCenterX: 0,
    stairWidth: 1.6,
    escalatorCentersX: [-1.6, 1.6],
    escalatorWidth: 1.4,
    trussWidth: 5.0,
  });

  // Register physical ramp
  ramps.push({
    minX: -2.6,
    maxX: 2.6,
    minZ: rampZStart,
    maxZ: rampZEnd,
    startY: rampStartY,
    endY: rampEndY,
  });

  // 3. Concourse Level of Ga Cầu Giấy (Y = -10.00m, Z from 415m to 495m)
  // Concourse Floor
  const concourseLength = 80;
  const concourseWidth = 36;
  const concourseFloor = new THREE.Mesh(
    new THREE.BoxGeometry(concourseWidth, 0.4, concourseLength),
    materials.floor
  );
  concourseFloor.position.set(0, -10.0 - 0.2, 415 + concourseLength / 2);
  concourseFloor.receiveShadow = true;
  stationGroup.add(concourseFloor);

  // Concourse Ceiling (-5.0m) split around the exit stairwell so the
  // ascending stair never clips through the slab.
  const exitWellMinX = -3.6;
  const exitWellMaxX = 3.6;
  const exitWellMinZ = 468;
  const concourseEndZ = 415 + concourseLength;

  // West and east ceiling slabs beside the stairwell
  [-1, 1].forEach((side) => {
    const slabWidth = concourseWidth / 2 - Math.abs(exitWellMinX);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(slabWidth, 0.3, concourseLength),
      materials.ceilingLED
    );
    slab.position.set(
      side * (Math.abs(exitWellMinX) + slabWidth / 2),
      -5.0,
      415 + concourseLength / 2
    );
    stationGroup.add(slab);
  });

  // Ceiling strip between the turnstiles and the stairwell opening
  const northCeilingLength = exitWellMinZ - 415;
  const northCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(exitWellMaxX - exitWellMinX, 0.3, northCeilingLength),
    materials.ceilingLED
  );
  northCeiling.position.set(0, -5.0, 415 + northCeilingLength / 2);
  stationGroup.add(northCeiling);

  // Slim trim around the stairwell opening
  const openingTrimMat = materials.structuralColumn;
  [exitWellMinX, exitWellMaxX].forEach((trimX) => {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.35, concourseEndZ - exitWellMinZ),
      openingTrimMat
    );
    trim.position.set(trimX, -5.0, (exitWellMinZ + concourseEndZ) / 2);
    stationGroup.add(trim);
  });

  // Concourse Outer Boundary Walls
  // West wall
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.0, concourseLength), materials.concreteWall);
  westWall.position.set(-concourseWidth / 2, -7.5, 415 + concourseLength / 2);
  stationGroup.add(westWall);
  collisionBoxes.push({
    minX: -concourseWidth / 2 - 0.3, maxX: -concourseWidth / 2 + 0.3,
    minY: -10, maxY: -5,
    minZ: 415, maxZ: 495,
  });

  // East wall (Behind convenience store)
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.0, concourseLength), materials.concreteWall);
  eastWall.position.set(concourseWidth / 2, -7.5, 415 + concourseLength / 2);
  stationGroup.add(eastWall);
  collisionBoxes.push({
    minX: concourseWidth / 2 - 0.3, maxX: concourseWidth / 2 + 0.3,
    minY: -10, maxY: -5,
    minZ: 415, maxZ: 495,
  });

  // Concourse lighting
  for (let lz = 425; lz <= 485; lz += 15) {
    [-6, 0, 6].forEach((lx) => {
      const pLight = new THREE.PointLight('#fff5e6', 1.6, 20);
      pLight.position.set(lx, -5.5, lz);
      stationGroup.add(pLight);
    });
  }

  // Concourse Exit Gates / Turnstiles at Z = 428m
  const turnstileGateZ = 428;
  for (let gx = -6; gx <= 2; gx += 1.4) {
    const turnstileStanchion = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 1.6), materials.turnstileMetal);
    turnstileStanchion.position.set(gx, -9.475, turnstileGateZ);
    stationGroup.add(turnstileStanchion);

    // Center gate open for walk-through
    if (Math.abs(gx + 2.0) > 0.8) {
      collisionBoxes.push({ minX: gx - 0.25, maxX: gx + 0.25, minY: -10, maxY: -8, minZ: turnstileGateZ - 0.8, maxZ: turnstileGateZ + 0.8 });
    }
  }

  // Overhead Signboard above Exit Turnstiles
  const exitGateSignTex = createSignboardTexture('CỬA SOÁT VÉ RA', 'CHECK-OUT GATES • EXIT', 'arrow_straight', '#059669');
  const exitGateSign = new THREE.Mesh(new THREE.BoxGeometry(10, 1.1, 0.2), new THREE.MeshBasicMaterial({ map: exitGateSignTex }));
  exitGateSign.position.set(-2, -6.5, turnstileGateZ);
  stationGroup.add(exitGateSign);

  // Directional signs towards Metro Mart & Street
  const dirSignTex = createSignboardTexture('CỬA HÀNG TIỆN ÍCH 24/7', 'METRO MART & LỐI RA 1', 'exit', '#0284c7');
  const dirSign = new THREE.Mesh(new THREE.BoxGeometry(8, 1.0, 0.2), new THREE.MeshBasicMaterial({ map: dirSignTex }));
  dirSign.position.set(6, -6.5, 432);
  stationGroup.add(dirSign);

  // =========================================================================
  // SECTION 3: AUTHENTIC CONVENIENCE STORE ("METRO MART 24/7")
  // Located at X in [4.5, 17.5], Z in [435, 465], Y = -10.00m
  // =========================================================================
  const storeGroup = new THREE.Group();
  storeGroup.name = 'MetroMartConvenienceStore';

  const STORE_MIN_X = 4.5;
  const STORE_MAX_X = 17.5;
  const STORE_MIN_Z = 435;
  const STORE_MAX_Z = 465;

  // Store floor: pristine glossy white tile
  const storeFloor = new THREE.Mesh(
    new THREE.BoxGeometry(STORE_MAX_X - STORE_MIN_X, 0.05, STORE_MAX_Z - STORE_MIN_Z),
    materials.floor
  );
  storeFloor.position.set((STORE_MIN_X + STORE_MAX_X) / 2, -9.97, (STORE_MIN_Z + STORE_MAX_Z) / 2);
  storeFloor.receiveShadow = true;
  storeGroup.add(storeFloor);

  // Store ceiling with ultra-bright convenience store panels
  const storeCeil = new THREE.Mesh(
    new THREE.BoxGeometry(STORE_MAX_X - STORE_MIN_X, 0.2, STORE_MAX_Z - STORE_MIN_Z),
    materials.ceilingLED
  );
  storeCeil.position.set((STORE_MIN_X + STORE_MAX_X) / 2, -5.2, (STORE_MIN_Z + STORE_MAX_Z) / 2);
  storeGroup.add(storeCeil);

  // Store Interior Warm Lighting Rig
  [440, 450, 460].forEach((sz) => {
    [8, 14].forEach((sx) => {
      const sLight = new THREE.PointLight('#fffbeb', 2.0, 14);
      sLight.position.set(sx, -5.8, sz);
      storeGroup.add(sLight);
    });
  });

  // Store Frontage at X = 4.5m:
  // Illuminated Header Signboard ("METRO MART 24/7")
  const storeSign = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 28), materials.convenienceSign);
  storeSign.position.set(STORE_MIN_X - 0.1, -5.9, 450);
  storeSign.rotation.y = Math.PI / 2;
  storeGroup.add(storeSign);

  // Glass Frontage & Sliding Door Opening at Z in [446, 451]
  // North glass wall: Z from 435 to 446
  const frontGlassNorth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 11), materials.glassPSD);
  frontGlassNorth.position.set(STORE_MIN_X, -8.3, 440.5);
  storeGroup.add(frontGlassNorth);
  collisionBoxes.push({ minX: STORE_MIN_X - 0.15, maxX: STORE_MIN_X + 0.15, minY: -10, maxY: -6.5, minZ: 435, maxZ: 446 });

  // South glass wall: Z from 451 to 465
  const frontGlassSouth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 14), materials.glassPSD);
  frontGlassSouth.position.set(STORE_MIN_X, -8.3, 458);
  storeGroup.add(frontGlassSouth);
  collisionBoxes.push({ minX: STORE_MIN_X - 0.15, maxX: STORE_MIN_X + 0.15, minY: -10, maxY: -6.5, minZ: 451, maxZ: 465 });

  // Glass door frame posts at entrance opening
  [-0.1, 5.1].forEach((oz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 0.18), materials.steelStructure);
    post.position.set(STORE_MIN_X, -8.3, 446 + oz);
    storeGroup.add(post);
  });

  // North partition wall (Z = 435)
  const storeWallNorth = new THREE.Mesh(new THREE.BoxGeometry(13, 4.8, 0.3), materials.concreteWall);
  storeWallNorth.position.set(11, -7.5, STORE_MIN_Z);
  storeGroup.add(storeWallNorth);
  collisionBoxes.push({ minX: STORE_MIN_X, maxX: STORE_MAX_X, minY: -10, maxY: -5, minZ: STORE_MIN_Z - 0.2, maxZ: STORE_MIN_Z + 0.2 });

  // South partition wall (Z = 465)
  const storeWallSouth = new THREE.Mesh(new THREE.BoxGeometry(13, 4.8, 0.3), materials.concreteWall);
  storeWallSouth.position.set(11, -7.5, STORE_MAX_Z);
  storeGroup.add(storeWallSouth);
  collisionBoxes.push({ minX: STORE_MIN_X, maxX: STORE_MAX_X, minY: -10, maxY: -5, minZ: STORE_MAX_Z - 0.2, maxZ: STORE_MAX_Z + 0.2 });

  // STORE INTERIOR FIXTURES:
  // 1. Double-sided Snack Gondola Shelves (Rows at X = 8.8m and X = 12.8m, Z from 439 to 460m)
  [8.8, 12.8].forEach((gx) => {
    const gondola = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 19), materials.snackShelf);
    gondola.position.set(gx, -8.95, 450);
    gondola.castShadow = true;
    storeGroup.add(gondola);

    // Endcap promotional displays
    [-9.6, 9.6].forEach((ez) => {
      const endcap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.8, 0.8), materials.snackShelf);
      endcap.position.set(gx, -9.1, 450 + ez);
      storeGroup.add(endcap);
    });

    // Gondola shelf collision
    collisionBoxes.push({
      minX: gx - 0.7, maxX: gx + 0.7,
      minY: -10, maxY: -7.5,
      minZ: 439.5, maxZ: 460.5,
    });
  });

  // 2. Chilled Drink Wall Cooler along East Wall (X = 17.0m, Z from 438 to 462m)
  const drinkCoolerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.6, 22), materials.drinkCooler);
  drinkCoolerMesh.position.set(16.8, -8.7, 450);
  drinkCoolerMesh.rotation.y = -Math.PI / 2;
  storeGroup.add(drinkCoolerMesh);

  // Cooler top illumination strip
  const coolerLight = new THREE.PointLight('#38bdf8', 1.8, 12);
  coolerLight.position.set(15.5, -7.5, 450);
  storeGroup.add(coolerLight);

  collisionBoxes.push({
    minX: 16.2, maxX: 17.5,
    minY: -10, maxY: -6.5,
    minZ: 437, maxZ: 463,
  });

  // 3. Checkout Cashier Counter (L-shaped counter at entrance: X in [5.5, 7.5], Z in [437, 442])
  const checkoutCounter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 4.0), materials.structuralColumn);
  checkoutCounter.position.set(6.4, -9.475, 439.5);
  checkoutCounter.castShadow = true;
  storeGroup.add(checkoutCounter);

  // POS Touch Monitor on counter
  const posMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.08), materials.trainDestinationScreen);
  posMonitor.position.set(6.4, -8.75, 440);
  posMonitor.rotation.y = -0.3;
  storeGroup.add(posMonitor);

  // Food Warmer Display Case (Bánh bao / xúc xích nóng)
  const foodWarmer = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.7), materials.glassPSD);
  foodWarmer.position.set(6.4, -8.65, 438.2);
  storeGroup.add(foodWarmer);

  const warmerGlow = new THREE.PointLight('#f59e0b', 1.4, 4);
  warmerGlow.position.set(6.4, -8.65, 438.2);
  storeGroup.add(warmerGlow);

  // Cashier counter collision
  collisionBoxes.push({
    minX: 5.4, maxX: 7.4,
    minY: -10, maxY: -8.2,
    minZ: 437.2, maxZ: 441.8,
  });

  stationGroup.add(storeGroup);

  // =========================================================================
  // SECTION 4: EXIT ESCALATORS & STAIRS UP TO STREET LEVEL (Z = 468m to 498m)
  // Ascending from Concourse (Y = -10.00m) to Street Level (Y = 0.00m)
  // =========================================================================
  const exitStairsZStart = 468;
  const exitStairsZEnd = 498;
  const exitStairsStartY = -10.0;
  const exitStairsEndY = 0.3; // Meets the street sidewalk top (+0.300m)

  // Matching staircase + dual escalator bank, identical in construction to
  // the ground-level entrance descent so the whole route feels consistent.
  buildStairBank(stationGroup, {
    materials,
    startZ: exitStairsZStart,
    endZ: exitStairsZEnd,
    startY: exitStairsStartY,
    endY: exitStairsEndY,
    stairCenterX: 0,
    stairWidth: 2.2,
    escalatorCentersX: [-2.0, 2.0],
    escalatorWidth: 1.6,
    trussWidth: 6.4,
  });

  // Register physical ramp for climbing to street level
  ramps.push({
    minX: -3.5,
    maxX: 3.5,
    minZ: exitStairsZStart,
    maxZ: exitStairsZEnd,
    startY: exitStairsStartY,
    endY: exitStairsEndY,
  });

  // Overhead exit portal sign
  const exitPortalSignTex = createSignboardTexture('LỐI RA 1 • ĐƯỜNG CẦU GIẤY', 'EXIT 1 • CAU GIAY ROAD', 'arrow_straight', '#10b981');
  const exitPortalSign = new THREE.Mesh(new THREE.BoxGeometry(8, 1.2, 0.2), new THREE.MeshBasicMaterial({ map: exitPortalSignTex }));
  exitPortalSign.position.set(0, -7.5, exitStairsZStart + 2);
  stationGroup.add(exitPortalSign);

  // =========================================================================
  // SECTION 5: STREET LEVEL OF GA CẦU GIẤY (Y = 0.00m, Z from 498m to 560m)
  // Outdoor sunny environment with road, sidewalks, trees & streetlamps
  // =========================================================================
  const streetNextGroup = new THREE.Group();
  streetNextGroup.name = 'StreetLevelGaCauGiay';

  // Outdoor Glass Canopy Pavilion covering the exit stairs (Z from 496 to 516m)
  const pavilionRoof = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 20), materials.steelStructure);
  pavilionRoof.position.set(0, 4.2, 506);
  streetNextGroup.add(pavilionRoof);

  // Glass sides
  [-5.9, 5.9].forEach((px) => {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.0, 20), materials.glassBalustrade);
    sideGlass.position.set(px, 2.0, 506);
    streetNextGroup.add(sideGlass);

    collisionBoxes.push({
      minX: px - 0.2, maxX: px + 0.2,
      minY: 0, maxY: 4.5,
      minZ: 496, maxZ: 516,
    });
  });

  // Tall Metro Station Entrance Totem
  const totem = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.0, 1.2), materials.steelStructure);
  totem.position.set(-8, 3.0, 514);
  streetNextGroup.add(totem);

  const totemSignTex = createSignboardTexture('GA CẦU GIẤY', 'LỐI RA 1 / EXIT 1', 'exit', '#00a39b');
  const totemSign = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.6, 1.25), new THREE.MeshBasicMaterial({ map: totemSignTex }));
  totemSign.position.set(-8, 5.0, 514);
  streetNextGroup.add(totemSign);
  collisionBoxes.push({ minX: -8.8, maxX: -7.2, minY: 0, maxY: 6, minZ: 513.2, maxZ: 514.8 });

  // Wide Sidewalk Paving (top at Y = +0.300m) with an opening cut around
  // the exit stairwell so the ascending stair emerges cleanly at grade.
  const sidewalkStartZ = 495.5;
  const sidewalkEndZ = 560.5;
  const stairWellOpeningEndZ = exitStairsZEnd;
  const sidewalkY = 0.15;
  const sidewalkThickness = 0.3;

  [-1, 1].forEach((side) => {
    const stripWidth = 20 - Math.abs(exitWellMinX);
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(stripWidth, sidewalkThickness, sidewalkEndZ - sidewalkStartZ),
      materials.sidewalk
    );
    strip.position.set(
      side * (Math.abs(exitWellMinX) + stripWidth / 2),
      sidewalkY,
      (sidewalkStartZ + sidewalkEndZ) / 2
    );
    strip.receiveShadow = true;
    streetNextGroup.add(strip);
  });

  const northSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(
      exitWellMaxX - exitWellMinX,
      sidewalkThickness,
      sidewalkEndZ - stairWellOpeningEndZ
    ),
    materials.sidewalk
  );
  northSidewalk.position.set(
    0,
    sidewalkY,
    (stairWellOpeningEndZ + sidewalkEndZ) / 2
  );
  northSidewalk.receiveShadow = true;
  streetNextGroup.add(northSidewalk);

  // Multi-lane Cầu Giấy Avenue (Asphalt road at X in [-40, -18])
  const roadNext = new THREE.Mesh(new THREE.PlaneGeometry(24, 70), materials.asphalt);
  roadNext.rotation.x = -Math.PI / 2;
  roadNext.position.set(-28, 0.02, 528);
  roadNext.receiveShadow = true;
  streetNextGroup.add(roadNext);

  // Curbs
  const curbNext = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 70), materials.streetCurb);
  curbNext.position.set(-16.2, 0.175, 528);
  streetNextGroup.add(curbNext);

  // Roadside Trees along the sidewalk
  for (let tz = 502; tz <= 554; tz += 13) {
    [-12, 14].forEach((tx) => {
      const sTree = new THREE.Group();
      sTree.position.set(tx, 0.3, tz);

      // Trunk
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.5, 8), materials.woodTrunk);
      trunk.position.y = 1.75;
      sTree.add(trunk);

      // Leafy crown
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), materials.foliageGreen);
      crown.position.y = 4.2;
      sTree.add(crown);

      streetNextGroup.add(sTree);
      collisionBoxes.push({ minX: tx - 0.4, maxX: tx + 0.4, minY: 0, maxY: 3.5, minZ: tz - 0.4, maxZ: tz + 0.4 });
    });
  }

  // Modern Street Lamps
  for (let lz = 508; lz <= 550; lz += 20) {
    const lamp = new THREE.Group();
    lamp.position.set(-15, 0.3, lz);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.0, 8), materials.steelStructure);
    pole.position.y = 3.0;
    lamp.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.1), materials.steelStructure);
    arm.position.set(-0.8, 5.8, 0);
    lamp.add(arm);

    const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.3), materials.ceilingLED);
    lampBulb.position.set(-1.6, 5.75, 0);
    lamp.add(lampBulb);

    const streetLight = new THREE.PointLight('#fffbeb', 1.8, 18);
    streetLight.position.set(-1.6, 5.6, 0);
    lamp.add(streetLight);

    streetNextGroup.add(lamp);
    collisionBoxes.push({ minX: -15.4, maxX: -14.6, minY: 0, maxY: 6, minZ: lz - 0.4, maxZ: lz + 0.4 });
  }

  stationGroup.add(streetNextGroup);
  group.add(stationGroup);

  return {
    group,
    collisionBoxes,
    ramps,
    psdDoorsNextStation,
    storeTriggerBounds: {
      minX: STORE_MIN_X,
      maxX: STORE_MAX_X,
      minZ: STORE_MIN_Z,
      maxZ: STORE_MAX_Z,
      minY: -10.5,
      maxY: -6.0,
    },
  };
}
