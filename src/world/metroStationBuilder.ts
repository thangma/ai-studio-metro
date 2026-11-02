import * as THREE from 'three';
import { StationMaterials } from './materials';
import { createSignboardTexture } from './textures';

export interface StationCollisionBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface StationRamp {
  minZ: number;
  maxZ: number;
  minX: number;
  maxX: number;
  startY: number;
  endY: number;
}

export interface MetroStationBuildResult {
  group: THREE.Group;
  collisionBoxes: StationCollisionBox[];
  ramps: StationRamp[];
  psdDoorsLeft: { group: THREE.Group; leftDoor: THREE.Mesh; rightDoor: THREE.Mesh; z: number }[];
  psdDoorsRight: { group: THREE.Group; leftDoor: THREE.Mesh; rightDoor: THREE.Mesh; z: number }[];
  pidsScreens: THREE.Mesh[];
  turnstiles: THREE.Group[];
  lights: THREE.Light[];
}

export function buildMetroStation(materials: StationMaterials): MetroStationBuildResult {
  const stationGroup = new THREE.Group();
  stationGroup.name = 'MetroStationRoot';

  const collisionBoxes: StationCollisionBox[] = [];
  const ramps: StationRamp[] = [];
  const psdDoorsLeft: MetroStationBuildResult['psdDoorsLeft'] = [];
  const psdDoorsRight: MetroStationBuildResult['psdDoorsRight'] = [];
  const pidsScreens: THREE.Mesh[] = [];
  const turnstiles: THREE.Group[] = [];
  const lights: THREE.Light[] = [];

  // ==========================================
  // 1. STREET LEVEL (Y = 0.000m, Entrance +0.600m to +5.000m)
  // ==========================================
  const streetGroup = new THREE.Group();
  streetGroup.name = 'StreetLevel';

  // 8-lane road (32m wide, 240m long)
  const roadGeo = new THREE.PlaneGeometry(36, 260);
  const roadMesh = new THREE.Mesh(roadGeo, materials.asphalt);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, 0);
  roadMesh.receiveShadow = true;
  streetGroup.add(roadMesh);

  // East sidewalk (solid across entire street)
  const sidewalkEast = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 260), materials.sidewalk);
  sidewalkEast.position.set(30, 0.15, 0);
  sidewalkEast.receiveShadow = true;
  streetGroup.add(sidewalkEast);

  // West sidewalk with OPEN VOID CHASM for entrance stairwell (X in [-26, -16], Z in [-74, -46])
  // 1. North section: Z from -130 to -74 (length 56m, center Z = -102)
  const sidewalkWestNorth = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 56), materials.sidewalk);
  sidewalkWestNorth.position.set(-30, 0.15, -102);
  sidewalkWestNorth.receiveShadow = true;
  streetGroup.add(sidewalkWestNorth);

  // 2. South section: Z from -46 to +130 (length 176m, center Z = 42)
  const sidewalkWestSouth = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 176), materials.sidewalk);
  sidewalkWestSouth.position.set(-30, 0.15, 42);
  sidewalkWestSouth.receiveShadow = true;
  streetGroup.add(sidewalkWestSouth);

  // 3. West outer walkway behind pavilion (X from -42 to -25.5, width 16.5m, Z from -74 to -46)
  const sidewalkWestOuter = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.3, 28), materials.sidewalk);
  sidewalkWestOuter.position.set(-33.75, 0.15, -60);
  sidewalkWestOuter.receiveShadow = true;
  streetGroup.add(sidewalkWestOuter);

  // 4. East curb walkway between pavilion and road (X from -18 to -16.5, width 1.5m, Z from -74 to -46)
  const sidewalkWestInner = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 28), materials.sidewalk);
  sidewalkWestInner.position.set(-17.25, 0.15, -60);
  sidewalkWestInner.receiveShadow = true;
  streetGroup.add(sidewalkWestInner);

  // Street curbs
  const curbGeo = new THREE.BoxGeometry(0.4, 0.35, 260);
  const curbWest = new THREE.Mesh(curbGeo, materials.streetCurb);
  curbWest.position.set(-18, 0.175, 0);
  streetGroup.add(curbWest);

  const curbEast = new THREE.Mesh(curbGeo, materials.streetCurb);
  curbEast.position.set(18, 0.175, 0);
  streetGroup.add(curbEast);

  // Modern streetlights
  for (let z = -110; z <= 110; z += 35) {
    [-19, 19].forEach((x) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7.5, 8), materials.steelStructure);
      pole.position.set(x, 3.75, z);
      pole.castShadow = true;
      streetGroup.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.2), materials.steelStructure);
      arm.position.set(x > 0 ? x - 0.8 : x + 0.8, 7.4, z);
      streetGroup.add(arm);

      const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.35), materials.trainHeadlightEmissive);
      lampHead.position.set(x > 0 ? x - 1.6 : x + 1.6, 7.3, z);
      streetGroup.add(lampHead);
    });
  }

  // Street Trees in modern planters
  for (let z = -90; z <= 90; z += 30) {
    [-24, 24].forEach((x) => {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 2.4), materials.structuralColumn);
      planter.position.set(x, 0.3, z);
      streetGroup.add(planter);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.5, 6), materials.trackBallast);
      trunk.position.set(x, 2.0, z);
      streetGroup.add(trunk);

      const foliage = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.6, 1),
        new THREE.MeshStandardMaterial({ color: '#2d6a4f', roughness: 0.9 })
      );
      foliage.position.set(x, 4.2, z);
      streetGroup.add(foliage);

      collisionBoxes.push({
        minX: x - 1.2, maxX: x + 1.2,
        minY: 0, maxY: 4.5,
        minZ: z - 1.2, maxZ: z + 1.2,
      });
    });
  }

  // Ventilation Shafts (Trục thoát gió 15m x 15m at corners)
  const ventCorners = [
    { x: -25, z: -85 },
    { x: 25, z: -85 },
    { x: -25, z: 85 },
    { x: 25, z: 85 },
  ];
  ventCorners.forEach((v) => {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.2, 6.5), materials.concreteWall);
    vent.position.set(v.x, 2.1, v.z);
    vent.castShadow = true;
    streetGroup.add(vent);

    // Louver panel
    const louver = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.4, 2.0), materials.steelStructure);
    louver.position.set(v.x, 2.2, v.z);
    streetGroup.add(louver);

    collisionBoxes.push({
      minX: v.x - 3.3, maxX: v.x + 3.3,
      minY: 0, maxY: 4.5,
      minZ: v.z - 3.3, maxZ: v.z + 3.3,
    });
  });

  // ==========================================
  // GLASS SUBWAY ENTRANCE PAVILION (Lối xuống ga at +0.600m to +5.000m)
  // Matching image_1, image_2, image_3 at Z = -45m
  // ==========================================
  const pavilionGroup = new THREE.Group();
  pavilionGroup.name = 'EntrancePavilion';

  const pavX = -21; // West entrance shaft center X
  const pavZ = -82; // Entrance podium center

  // 1. Raised Entrance Podium Slab (+0.600m deck, Z from -90 to -74)
  const podiumWidth = 10.5;
  const podiumLength = 16.0;
  const podiumMesh = new THREE.Mesh(new THREE.BoxGeometry(podiumWidth, 0.6, podiumLength), materials.sidewalk);
  podiumMesh.position.set(pavX, 0.3, pavZ);
  podiumMesh.receiveShadow = true;
  pavilionGroup.add(podiumMesh);

  // Steps leading up to +0.60m from street (at Z = -90 to -92)
  for (let s = 1; s <= 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(podiumWidth, 0.2, 0.6), materials.sidewalk);
    step.position.set(pavX, (s - 0.5) * 0.2, -90 - (s * 0.6));
    pavilionGroup.add(step);
  }

  // Yellow tactile warning band at podium edge (Z = -74) right where the downward stairs begin
  const topTactile = new THREE.Mesh(new THREE.BoxGeometry(podiumWidth - 1, 0.02, 0.8), materials.tactilePaving);
  topTactile.position.set(pavX, 0.61, -74.4);
  pavilionGroup.add(topTactile);

  // 2. Modern Glass & Steel Entrance Pavilion Canopy (+5.000m)
  // Spans from Z = -92 to -46 (length 46m), covering the podium and open stairwell
  const canopyLength = 46;
  const canopyWidth = 11.5;
  const canopyMidZ = (-92 + -46) / 2; // -69

  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(canopyWidth, 0.35, canopyLength), materials.steelStructure);
  canopyRoof.position.set(pavX, 5.0, canopyMidZ);
  canopyRoof.castShadow = true;
  pavilionGroup.add(canopyRoof);

  // Glass skylight strip in canopy center
  const canopyGlass = new THREE.Mesh(new THREE.BoxGeometry(canopyWidth - 2.5, 0.1, canopyLength - 4), materials.glassBalustrade);
  canopyGlass.position.set(pavX, 5.05, canopyMidZ);
  pavilionGroup.add(canopyGlass);

  // Vertical structural portal posts supporting canopy
  for (let cz = -90; cz <= -48; cz += 8) {
    [-canopyWidth / 2 + 0.3, canopyWidth / 2 - 0.3].forEach((cx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.8, 0.35), materials.structuralColumn);
      post.position.set(pavX + cx, 2.6, cz);
      post.castShadow = true;
      pavilionGroup.add(post);
    });
  }

  // Safety Glass Balustrades above ground around the stairwell pit
  // West side above-ground balustrade (X = pavX - 4.5, from Z = -74 to -46)
  const pitBalWest = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 28), materials.glassBalustrade);
  pitBalWest.position.set(pavX - 4.5, 0.6 + 0.6, -60);
  pavilionGroup.add(pitBalWest);

  const pitRailWest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 28), materials.structuralColumn);
  pitRailWest.position.set(pavX - 4.5, 0.6 + 1.2, -60);
  pavilionGroup.add(pitRailWest);

  // East side above-ground balustrade (X = pavX + 4.5, from Z = -74 to -46)
  const pitBalEast = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 28), materials.glassBalustrade);
  pitBalEast.position.set(pavX + 4.5, 0.6 + 0.6, -60);
  pavilionGroup.add(pitBalEast);

  const pitRailEast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 28), materials.structuralColumn);
  pitRailEast.position.set(pavX + 4.5, 0.6 + 1.2, -60);
  pavilionGroup.add(pitRailEast);

  // South side above-ground railing behind the stairs (Z = -46, X from pavX - 4.5 to + 4.5)
  const pitBalSouth = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.2, 0.1), materials.glassBalustrade);
  pitBalSouth.position.set(pavX, 0.6 + 0.6, -46);
  pavilionGroup.add(pitBalSouth);

  // Entrance Signage Totem ("METRO HÀ NỘI / HANOI METRO • GA TRUNG TÂM")
  const totem = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.8, 0.6), materials.structuralColumn);
  totem.position.set(pavX - 4.5, 2.4, -88);
  pavilionGroup.add(totem);

  const totemSignTex = createSignboardTexture('LỐI XUỐNG GA', 'METRO ENTRANCE • LINE 3', 'arrow_down', '#0072b2');
  const totemSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: totemSignTex }));
  totemSign.position.set(pavX, 4.4, -87.4);
  pavilionGroup.add(totemSign);

  // Pavilion boundary collisions
  collisionBoxes.push({
    minX: pavX - 5.5, maxX: pavX - 4.8,
    minY: 0, maxY: 5.5,
    minZ: -92, maxZ: -46,
  });
  collisionBoxes.push({
    minX: pavX + 4.8, maxX: pavX + 5.5,
    minY: 0, maxY: 5.5,
    minZ: -92, maxZ: -46,
  });
  collisionBoxes.push({
    minX: pavX - 4.8, maxX: pavX + 4.8,
    minY: 0, maxY: 5.5,
    minZ: -46.2, maxZ: -45.5,
  });

  streetGroup.add(pavilionGroup);
  stationGroup.add(streetGroup);

  // ==========================================
  // 2. ENTRANCE STAIRS & ESCALATORS DOWN TO CONCOURSE (+0.60m to -10.00m)
  // Z runs from -44 to -18 (length 26m, vertical drop 10.6m)
  // ==========================================
  const entranceRampGroup = new THREE.Group();
  entranceRampGroup.name = 'EntranceStairway';

  const STAIR_START_Z = -74;
  const STAIR_END_Z = -48;
  const STAIR_RUN_Z = STAIR_END_Z - STAIR_START_Z; // 26m
  const STAIR_START_Y = 0.60;
  const STAIR_END_Y = -10.00;
  const STAIR_DROP_Y = STAIR_START_Y - STAIR_END_Y; // 10.60m

  // Enclosure Shaft Walls
  // West shaft wall at X = pavX - 4.5 = -25.5
  const shaftWallWest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 14, 27), materials.concreteWall);
  shaftWallWest.position.set(pavX - 4.5, -4.7, -61);
  entranceRampGroup.add(shaftWallWest);

  // East shaft wall at X = pavX + 4.5 = -16.5
  const shaftWallEast = new THREE.Mesh(new THREE.BoxGeometry(0.6, 14, 27), materials.concreteWall);
  shaftWallEast.position.set(pavX + 4.5, -4.7, -61);
  entranceRampGroup.add(shaftWallEast);

  // Advertisements and Hanoi Metro Map posters along shaft walls
  [-68, -58].forEach((pz) => {
    const mapPosterMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), materials.mapPoster);
    mapPosterMesh.position.set(pavX - 4.15, -3.5 - (pz + 68) * 0.35, pz);
    mapPosterMesh.rotation.y = Math.PI / 2;
    entranceRampGroup.add(mapPosterMesh);
  });

  // Section A: WIDE GRANITE STAIRCASE (X from pavX - 4.2 to pavX - 0.2, width 4.0m)
  const stairXCenter = pavX - 2.2;
  const stairWidth = 4.0;
  const NUM_STEPS = 32;

  for (let i = 0; i < NUM_STEPS; i++) {
    const stepProgress = i / NUM_STEPS;
    const stepZ = STAIR_START_Z + stepProgress * STAIR_RUN_Z;
    const stepY = STAIR_START_Y - stepProgress * STAIR_DROP_Y;
    const stepDepth = (STAIR_RUN_Z / NUM_STEPS) * 1.15;
    const stepHeight = STAIR_DROP_Y / NUM_STEPS;

    // Horizontal Tread with non-slip yellow nosing
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, 0.08, stepDepth),
      materials.stairTread
    );
    tread.position.set(stairXCenter, stepY, stepZ + stepDepth / 2);
    tread.receiveShadow = true;
    entranceRampGroup.add(tread);

    // Vertical Riser
    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, stepHeight, 0.08),
      materials.steelStructure
    );
    riser.position.set(stairXCenter, stepY - stepHeight / 2, stepZ);
    entranceRampGroup.add(riser);
  }

  // Stainless Handrails along staircase (Center handrail, West wall handrail)
  const stairRampLength = Math.hypot(STAIR_RUN_Z, STAIR_DROP_Y);
  const stairAngle = Math.atan2(STAIR_DROP_Y, STAIR_RUN_Z);
  const stairMidY = (STAIR_START_Y + STAIR_END_Y) / 2;
  const stairMidZ = (STAIR_START_Z + STAIR_END_Z) / 2;

  // Center handrail with upright posts
  const centerRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, stairRampLength), materials.structuralColumn);
  centerRail.position.set(stairXCenter, stairMidY + 0.9, stairMidZ);
  centerRail.rotation.x = stairAngle;
  entranceRampGroup.add(centerRail);

  // Center rail support posts
  for (let pz = STAIR_START_Z + 2; pz <= STAIR_END_Z - 2; pz += 4) {
    const prog = (pz - STAIR_START_Z) / STAIR_RUN_Z;
    const py = STAIR_START_Y - prog * STAIR_DROP_Y;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), materials.structuralColumn);
    post.position.set(stairXCenter, py + 0.45, pz);
    entranceRampGroup.add(post);
  }

  // Wall handrail along West wall with under-rail LED glow strip
  const wallRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, stairRampLength), materials.structuralColumn);
  wallRail.position.set(pavX - 4.15, stairMidY + 0.9, stairMidZ);
  wallRail.rotation.x = stairAngle;
  entranceRampGroup.add(wallRail);

  // Section B: DUAL ESCALATOR BANK (X from pavX + 0.4 to pavX + 4.0, width 3.6m)
  const escXCenter = pavX + 2.2;
  const escPairWidth = 3.6;

  // Escalator truss housing base
  const escBase = new THREE.Mesh(
    new THREE.BoxGeometry(escPairWidth, 0.5, stairRampLength),
    materials.steelStructure
  );
  escBase.position.set(escXCenter, stairMidY - 0.25, stairMidZ);
  escBase.rotation.x = stairAngle;
  entranceRampGroup.add(escBase);

  // Individual Escalator step treads (ridged metal with yellow safety borders)
  const NUM_ESC_STEPS = 28;
  for (let e = 0; e < NUM_ESC_STEPS; e++) {
    const prog = e / NUM_ESC_STEPS;
    const ez = STAIR_START_Z + prog * STAIR_RUN_Z;
    const ey = STAIR_START_Y - prog * STAIR_DROP_Y;
    const edepth = (STAIR_RUN_Z / NUM_ESC_STEPS) * 1.1;

    [-0.9, 0.9].forEach((ox) => {
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.06, edepth),
        materials.escalatorStep
      );
      stepMesh.position.set(escXCenter + ox, ey + 0.03, ez + edepth / 2);
      entranceRampGroup.add(stepMesh);
    });
  }

  // Escalator Glass Balustrades with moving black handrails
  [-1.75, 0, 1.75].forEach((hx) => {
    const bal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, stairRampLength), materials.glassBalustrade);
    bal.position.set(escXCenter + hx, stairMidY + 0.55, stairMidZ);
    bal.rotation.x = stairAngle;
    entranceRampGroup.add(bal);

    const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, stairRampLength), materials.escalatorHandrail);
    handrail.position.set(escXCenter + hx, stairMidY + 1.05, stairMidZ);
    handrail.rotation.x = stairAngle;
    entranceRampGroup.add(handrail);
  });

  // Top and bottom chrome comb plates
  [-0.9, 0.9].forEach((ox) => {
    const topComb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 1.2), materials.railSteel);
    topComb.position.set(escXCenter + ox, STAIR_START_Y + 0.02, STAIR_START_Z - 0.6);
    entranceRampGroup.add(topComb);

    const btmComb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 1.2), materials.railSteel);
    btmComb.position.set(escXCenter + ox, STAIR_END_Y + 0.02, STAIR_END_Z + 0.6);
    entranceRampGroup.add(btmComb);
  });

  // Slanted Ceiling above stairs with linear LED troffers
  const stairCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.3, stairRampLength),
    materials.ceilingLED
  );
  stairCeiling.position.set(pavX, stairMidY + 3.6, stairMidZ);
  stairCeiling.rotation.x = stairAngle;
  entranceRampGroup.add(stairCeiling);

  // Bright warm lighting fixtures down the stairs
  for (let lz = STAIR_START_Z + 4; lz <= STAIR_END_Z - 2; lz += 6) {
    const prog = (lz - STAIR_START_Z) / STAIR_RUN_Z;
    const ly = STAIR_START_Y - prog * STAIR_DROP_Y + 3.0;
    const stairP = new THREE.PointLight('#fff3e0', 2.4, 16);
    stairP.position.set(pavX, ly, lz);
    entranceRampGroup.add(stairP);
    lights.push(stairP);
  }

  // Connecting Corridor Floor between foot of stairs (Z = -48) and station box (Z = -44)
  const landingFloor = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, 0.8, 6.0),
    materials.floor
  );
  landingFloor.position.set(pavX, -10.4, -45);
  landingFloor.receiveShadow = true;
  entranceRampGroup.add(landingFloor);

  // Grand Entrance Portal Archway (Framing the opening into concourse, Z = -52 to -44)
  const portalArchNorth = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.5, 0.6), materials.structuralColumn);
  portalArchNorth.position.set(-15.9, -7.25, -52);
  entranceRampGroup.add(portalArchNorth);

  const portalArchSouth = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.5, 0.6), materials.structuralColumn);
  portalArchSouth.position.set(-15.9, -7.25, -44);
  entranceRampGroup.add(portalArchSouth);

  const portalLintel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 8.6), materials.structuralColumn);
  portalLintel.position.set(-15.9, -4.5, -48);
  entranceRampGroup.add(portalLintel);

  // Illuminated Signboard over the portal entering concourse:
  const portalSignTex = createSignboardTexture('LỐI VÀO SẢNH', 'CONCOURSE & TICKET HALL', 'arrow_straight', '#0f4c81');
  const portalSign = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 6.5), new THREE.MeshBasicMaterial({ map: portalSignTex }));
  portalSign.position.set(-16.4, -5.2, -48);
  portalSign.rotation.y = Math.PI / 2;
  entranceRampGroup.add(portalSign);

  // Add ramp for FPS navigation
  ramps.push({
    minX: -26,
    maxX: -16,
    minZ: STAIR_START_Z,
    maxZ: STAIR_END_Z,
    startY: STAIR_START_Y,
    endY: STAIR_END_Y,
  });

  stationGroup.add(entranceRampGroup);

  // ==========================================
  // 3. MEZZANINE / CONCOURSE LEVEL (Y = -10.000m, S=5,600m2)
  // Overall Station Box: 190m length (-95m to +95m), 30m width (-15m to +15m)
  // ==========================================
  const concourseGroup = new THREE.Group();
  concourseGroup.name = 'ConcourseLevel';

  // Station Concrete Box Outer Walls
  const stationWallNorth = new THREE.Mesh(new THREE.BoxGeometry(32, 22, 1.8), materials.concreteWall);
  stationWallNorth.position.set(0, -9.5, -95.9);
  concourseGroup.add(stationWallNorth);

  const stationWallSouth = new THREE.Mesh(new THREE.BoxGeometry(32, 22, 1.8), materials.concreteWall);
  stationWallSouth.position.set(0, -9.5, 95.9);
  concourseGroup.add(stationWallSouth);

  // WEST WALL SPLIT: Leaves Z in [-52, -44] completely open for the Entrance Portal!
  const stationWallWestNorth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 22, 44), materials.concreteWall);
  stationWallWestNorth.position.set(-15.9, -9.5, -74);
  concourseGroup.add(stationWallWestNorth);

  const stationWallWestSouth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 22, 140), materials.concreteWall);
  stationWallWestSouth.position.set(-15.9, -9.5, 26);
  concourseGroup.add(stationWallWestSouth);

  const stationWallWestTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 6.0, 8.0), materials.concreteWall);
  stationWallWestTop.position.set(-15.9, -1.5, -48);
  concourseGroup.add(stationWallWestTop);

  const stationWallEast = new THREE.Mesh(new THREE.BoxGeometry(1.8, 22, 192), materials.concreteWall);
  stationWallEast.position.set(15.9, -9.5, 0);
  concourseGroup.add(stationWallEast);

  // Exterior station boundary collisions (Opening at Z in [-52, -44] on west wall)
  collisionBoxes.push({ minX: -17, maxX: -14.8, minY: -21, maxY: 1, minZ: -97, maxZ: -52 });
  collisionBoxes.push({ minX: -17, maxX: -14.8, minY: -21, maxY: 1, minZ: -44, maxZ: 97 });
  collisionBoxes.push({ minX: 14.8, maxX: 17, minY: -21, maxY: 1, minZ: -97, maxZ: 97 });
  collisionBoxes.push({ minX: -16, maxX: 16, minY: -21, maxY: 1, minZ: -97, maxZ: -94.8 });
  collisionBoxes.push({ minX: -16, maxX: 16, minY: -21, maxY: 1, minZ: 94.8, maxZ: 97 });

  // Concourse Ceiling (-4.500m)
  const concourseCeiling = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 190), materials.ceilingLED);
  concourseCeiling.position.set(0, -4.5, 0);
  concourseGroup.add(concourseCeiling);

  // Concourse Floor Slabs with the CENTRAL OPEN VOID (Thông tầng S=800m2)
  // Blueprint: Void length = 95m (Z = -35m to +60m), width = 12.86m (X = -6.43m to +6.43m)
  // Surrounding concourse walkways on West and East: width 4.67m each side (-15m to -6.43m and +6.43m to +15m)
  // North Ticket Hall ("Sảnh"): from Z = -95m to -35m (full 30m width!)
  // South Concourse Hall: from Z = +60m to +95m (full 30m width!)

  // North Ticket Hall Floor (-95m to -35m)
  const ticketHallFloor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 60), materials.floor);
  ticketHallFloor.position.set(0, -10.4, -65);
  ticketHallFloor.receiveShadow = true;
  concourseGroup.add(ticketHallFloor);

  // South Concourse Floor (+60m to +95m)
  const southFloor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 35), materials.floor);
  southFloor.position.set(0, -10.4, 77.5);
  southFloor.receiveShadow = true;
  concourseGroup.add(southFloor);

  // West Walkway alongside Void (X = -10.7m, width 8.5m, Z = -35 to +60m)
  const westWalkwayFloor = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.8, 95), materials.floor);
  westWalkwayFloor.position.set(-10.75, -10.4, 12.5);
  westWalkwayFloor.receiveShadow = true;
  concourseGroup.add(westWalkwayFloor);

  // East Walkway alongside Void (X = +10.7m, width 8.5m, Z = -35 to +60m)
  const eastWalkwayFloor = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.8, 95), materials.floor);
  eastWalkwayFloor.position.set(10.75, -10.4, 12.5);
  eastWalkwayFloor.receiveShadow = true;
  concourseGroup.add(eastWalkwayFloor);

  // Central Void Safety Glass Balustrades (Railing 1.2m height)
  // West side railing (X = -6.43m, Z = -35 to +60)
  const balustradeWest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 95), materials.glassBalustrade);
  balustradeWest.position.set(-6.43, -9.4, 12.5);
  concourseGroup.add(balustradeWest);

  const handrailWest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 95), materials.structuralColumn);
  handrailWest.position.set(-6.43, -8.76, 12.5);
  concourseGroup.add(handrailWest);

  // East side railing (X = +6.43m, Z = -35 to +60)
  const balustradeEast = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 95), materials.glassBalustrade);
  balustradeEast.position.set(6.43, -9.4, 12.5);
  concourseGroup.add(balustradeEast);

  const handrailEast = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 95), materials.structuralColumn);
  handrailEast.position.set(6.43, -8.76, 12.5);
  concourseGroup.add(handrailEast);

  // North end railing of Void (Z = -35m, except central escalator opening)
  const balustradeNorthLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 0.12), materials.glassBalustrade);
  balustradeNorthLeft.position.set(-4.3, -9.4, -35);
  concourseGroup.add(balustradeNorthLeft);

  const balustradeNorthRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 0.12), materials.glassBalustrade);
  balustradeNorthRight.position.set(4.3, -9.4, -35);
  concourseGroup.add(balustradeNorthRight);

  // South end railing of Void (Z = +60m)
  const balustradeSouth = new THREE.Mesh(new THREE.BoxGeometry(13, 1.2, 0.12), materials.glassBalustrade);
  balustradeSouth.position.set(0, -9.4, 60);
  concourseGroup.add(balustradeSouth);

  // Add collision for void balustrades so player doesn't fall accidentally unless jumping
  collisionBoxes.push({ minX: -6.6, maxX: -6.2, minY: -10, maxY: -8, minZ: -35, maxZ: 60 });
  collisionBoxes.push({ minX: 6.2, maxX: 6.6, minY: -10, maxY: -8, minZ: -35, maxZ: 60 });
  collisionBoxes.push({ minX: -6.5, maxX: 6.5, minY: -10, maxY: -8, minZ: 59.8, maxZ: 60.2 });

  // Ticket Hall Furniture & Turnstiles (Sảnh at Z = -50m to -40m)
  // Customer Service Counter ("Quầy vé")
  const ticketOffice = new THREE.Mesh(new THREE.BoxGeometry(8, 3.2, 4), materials.structuralColumn);
  ticketOffice.position.set(-9.5, -8.4, -58);
  concourseGroup.add(ticketOffice);

  const counterSignTex = createSignboardTexture('QUẦY VÉ & THÔNG TIN', 'CUSTOMER SERVICE & TICKETS', 'train', '#0f4c81');
  const counterSign = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.0), new THREE.MeshBasicMaterial({ map: counterSignTex }));
  counterSign.position.set(-9.5, -6.4, -55.9);
  concourseGroup.add(counterSign);

  collisionBoxes.push({ minX: -13.5, maxX: -5.5, minY: -10, maxY: -6.5, minZ: -60, maxZ: -56 });

  // Ticket Vending Machines (TVMs)
  for (let tvm = 0; tvm < 4; tvm++) {
    const xPos = 6 + tvm * 2.2;
    const tvmMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 1.2), materials.steelStructure);
    tvmMesh.position.set(xPos, -8.8, -65);
    concourseGroup.add(tvmMesh);

    // Screen
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.9),
      new THREE.MeshBasicMaterial({ color: '#00d084' })
    );
    screen.position.set(xPos, -8.3, -64.38);
    concourseGroup.add(screen);

    collisionBoxes.push({ minX: xPos - 0.9, maxX: xPos + 0.9, minY: -10, maxY: -7, minZ: -65.7, maxZ: -64.3 });
  }

  // AFC Turnstiles (Check In / Check Out gates) at Z = -40m
  // 8 gates across X = -10m to +10m
  const gateZ = -40;
  for (let g = -5; g <= 5; g++) {
    const gx = g * 2.0;
    const turnstilePod = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 1.8), materials.turnstileMetal);
    turnstilePod.position.set(gx, -9.45, gateZ);
    concourseGroup.add(turnstilePod);

    // Green arrow indicator
    const ledIndicator = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), materials.ledIndicatorGreen);
    ledIndicator.position.set(gx, -8.85, gateZ - 0.7);
    concourseGroup.add(ledIndicator);

    // Barrier flap (keep center gate g=0 open with retracted flaps for smooth walkthrough)
    if (g < 5) {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.06), materials.turnstileGlassGate);
      if (g === 0 || g === -1) {
        // Open gate: flap swung open alongside the turnstile pod
        flap.position.set(gx + (g === 0 ? 0.2 : 1.8), -9.5, gateZ);
        flap.rotation.y = Math.PI / 2;
      } else {
        flap.position.set(gx + 1.0, -9.5, gateZ);
      }
      concourseGroup.add(flap);
    }
  }

  // Overhead Signboard above Turnstiles
  const checkinSignTex = createSignboardTexture('CỬA SOÁT VÉ', 'TICKET GATES • CHECK IN', 'arrow_straight', '#059669');
  const checkinSign = new THREE.Mesh(new THREE.BoxGeometry(12, 1.2, 0.2), new THREE.MeshBasicMaterial({ map: checkinSignTex }));
  checkinSign.position.set(0, -6.2, gateZ);
  concourseGroup.add(checkinSign);

  // Concourse Columns (1.2m x 0.8m) on structural bay grid
  for (let cz = -80; cz <= 80; cz += 20) {
    [-11, 11].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.5, 0.8), materials.structuralColumn);
      col.position.set(cx, -7.25, cz);
      col.castShadow = true;
      concourseGroup.add(col);

      collisionBoxes.push({ minX: cx - 0.7, maxX: cx + 0.7, minY: -10, maxY: -4.5, minZ: cz - 0.5, maxZ: cz + 0.5 });
    });
  }

  // Warm LED downlights along Concourse
  for (let lz = -75; lz <= 75; lz += 25) {
    [-10, 0, 10].forEach((lx) => {
      const pLight = new THREE.PointLight('#fff2de', 1.8, 22);
      pLight.position.set(lx, -5.2, lz);
      concourseGroup.add(pLight);
      lights.push(pLight);
    });
  }

  stationGroup.add(concourseGroup);

  // ==========================================
  // 4. CENTRAL ESCALATORS / STAIRS (Concourse -10.00m down to Platform -16.75m)
  // Located in Void from Z = -35m to -9m (Length 26m matching blueprint!)
  // ==========================================
  const centralEscalatorGroup = new THREE.Group();
  centralEscalatorGroup.name = 'CentralEscalatorBank';

  const escZStart = -35;
  const escZEnd = -9;
  const escLength = Math.hypot(26, 6.75);
  const escAngle = Math.atan2(6.75, 26);
  const escMidY = (-10.0 + -16.75) / 2;
  const escMidZ = (escZStart + escZEnd) / 2;

  // Escalators / Stairs bank (width 4.8m)
  // Base truss housing (positioned cleanly underneath the 3D steps)
  const escSurface = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.35, escLength),
    materials.steelStructure
  );
  escSurface.position.set(0, escMidY - 0.28, escMidZ);
  escSurface.rotation.x = escAngle;
  centralEscalatorGroup.add(escSurface);

  // Modeled 3D Steps for Center Staircase (X in [-0.7, 0.7], width 1.4m)
  const NUM_CENTRAL_STEPS = 28;
  const centralRunZ = escZEnd - escZStart;
  const centralDropY = 6.75;
  for (let s = 0; s < NUM_CENTRAL_STEPS; s++) {
    const prog = s / NUM_CENTRAL_STEPS;
    const sz = escZStart + prog * centralRunZ;
    const sy = -10.0 - prog * centralDropY;
    const sdepth = (centralRunZ / NUM_CENTRAL_STEPS) * 1.15;
    const sheight = centralDropY / NUM_CENTRAL_STEPS;

    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, sdepth), materials.stairTread);
    tread.position.set(0, sy, sz + sdepth / 2);
    tread.receiveShadow = true;
    centralEscalatorGroup.add(tread);

    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.4, sheight, 0.08), materials.steelStructure);
    riser.position.set(0, sy - sheight / 2, sz);
    centralEscalatorGroup.add(riser);
  }

  // Dual Escalators (Left at X = -1.5m, Right at X = +1.5m, width 1.5m each)
  const NUM_CENTRAL_ESC = 26;
  for (let e = 0; e < NUM_CENTRAL_ESC; e++) {
    const prog = e / NUM_CENTRAL_ESC;
    const ez = escZStart + prog * centralRunZ;
    const ey = -10.0 - prog * centralDropY;
    const edepth = (centralRunZ / NUM_CENTRAL_ESC) * 1.1;

    [-1.5, 1.5].forEach((ox) => {
      const escStep = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, edepth), materials.escalatorStep);
      escStep.position.set(ox, ey + 0.03, ez + edepth / 2);
      centralEscalatorGroup.add(escStep);
    });
  }

  // Comb plates at landings
  [-1.5, 1.5].forEach((ox) => {
    const topC = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 1.2), materials.railSteel);
    topC.position.set(ox, -10.0 + 0.02, escZStart - 0.6);
    centralEscalatorGroup.add(topC);

    const btmC = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 1.2), materials.railSteel);
    btmC.position.set(ox, -16.75 + 0.02, escZEnd + 0.6);
    centralEscalatorGroup.add(btmC);
  });

  // Four glass balustrades with continuous black moving handrails sloping downwards
  [-2.35, -0.75, 0.75, 2.35].forEach((hx) => {
    const escBal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, escLength), materials.glassBalustrade);
    escBal.position.set(hx, escMidY + 0.55, escMidZ);
    escBal.rotation.x = escAngle;
    centralEscalatorGroup.add(escBal);

    const escRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, escLength), materials.escalatorHandrail);
    escRail.position.set(hx, escMidY + 1.05, escMidZ);
    escRail.rotation.x = escAngle;
    centralEscalatorGroup.add(escRail);
  });

  // Structural truss support beneath escalators
  const escTruss = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, escLength - 2), materials.steelStructure);
  escTruss.position.set(0, escMidY - 0.8, escMidZ);
  escTruss.rotation.x = escAngle;
  centralEscalatorGroup.add(escTruss);

  // Escalator Ramp for FPS Player Navigation
  ramps.push({
    minX: -2.6,
    maxX: 2.6,
    minZ: escZStart,
    maxZ: escZEnd,
    startY: -10.0,
    endY: -16.75,
  });

  stationGroup.add(centralEscalatorGroup);

  // ==========================================
  // 5. ISLAND PLATFORM LEVEL (Y = -16.750m, S=5,200m2)
  // Blueprint: 110m length (-55m to +55m), 14.86m width (-7.43m to +7.43m)
  // Track 1 on X = -10.5m, Track 2 on X = +10.5m
  // Invert bottom slab at Y = -19.500m (2.75m below platform)
  // ==========================================
  const platformGroup = new THREE.Group();
  platformGroup.name = 'IslandPlatform';

  // Main Island Platform Floor Slab (-16.75m)
  const platformFloorGeo = new THREE.BoxGeometry(14.86, 0.8, 110);
  const platformFloorMesh = new THREE.Mesh(platformFloorGeo, materials.platformFloor);
  platformFloorMesh.position.set(0, -17.15, 0);
  platformFloorMesh.receiveShadow = true;
  platformGroup.add(platformFloorMesh);

  // Platform Edge Tactile Warning Strips (Yellow ribbed pavers along both edges)
  const tactileWest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 110), materials.tactilePaving);
  tactileWest.position.set(-7.13, -16.74, 0);
  platformGroup.add(tactileWest);

  const tactileEast = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 110), materials.tactilePaving);
  tactileEast.position.set(7.13, -16.74, 0);
  platformGroup.add(tactileEast);

  // Bottom Invert Slab / Track Bed (-19.500m)
  const trackBedGeo = new THREE.BoxGeometry(32, 0.8, 220);
  const trackBed = new THREE.Mesh(trackBedGeo, materials.trackBallast);
  trackBed.position.set(0, -19.9, 0);
  trackBed.receiveShadow = true;
  platformGroup.add(trackBed);

  // Steel Rails for Track 1 (West, X = -10.5m) and Track 2 (East, X = +10.5m)
  const railGeo = new THREE.BoxGeometry(0.08, 0.16, 220);
  [-11.2, -9.8, 9.8, 11.2].forEach((rx) => {
    const rail = new THREE.Mesh(railGeo, materials.railSteel);
    rail.position.set(rx, -19.42, 0);
    platformGroup.add(rail);
  });

  // Concrete Railroad Ties / Sleepers along tracks
  for (let tz = -100; tz <= 100; tz += 1.2) {
    [-10.5, 10.5].forEach((tx) => {
      const sleeper = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.28), materials.concreteWall);
      sleeper.position.set(tx, -19.47, tz);
      platformGroup.add(sleeper);
    });
  }

  // PLATFORM SCREEN DOORS (PSD)
  // Continuous glass wall partition along X = -7.43m (Track 1) and X = +7.43m (Track 2)
  // Height 3.2m (from -16.75m to -13.55m)
  // Matching Alstom Metropolis 5-car train door positions (doors every 19m: Z = -38, -19, 0, +19, +38)
  const doorPositionsZ = [-38, -19, 0, 19, 38];

  function buildPSDWall(side: 'left' | 'right') {
    const xPos = side === 'left' ? -7.43 : 7.43;
    const doorCollection = side === 'left' ? psdDoorsLeft : psdDoorsRight;

    // Header casing along entire platform
    const headerCasing = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 110), materials.structuralColumn);
    headerCasing.position.set(xPos, -13.8, 0);
    platformGroup.add(headerCasing);

    // Fixed glass panels between doors
    let lastZ = -55;
    for (let i = 0; i < doorPositionsZ.length; i++) {
      const dz = doorPositionsZ[i];
      const fixedSpanZ = dz - 1.4;
      const spanLength = fixedSpanZ - lastZ;
      if (spanLength > 0.5) {
        const midZ = (lastZ + fixedSpanZ) / 2;
        const fixedGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, spanLength), materials.glassPSD);
        fixedGlass.position.set(xPos, -15.4, midZ);
        platformGroup.add(fixedGlass);

        // Mullion posts
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 0.2), materials.structuralColumn);
        mullion.position.set(xPos, -15.15, fixedSpanZ);
        platformGroup.add(mullion);

        // Collision for fixed glass
        collisionBoxes.push({
          minX: xPos - 0.25, maxX: xPos + 0.25,
          minY: -16.75, maxY: -13.55,
          minZ: lastZ, maxZ: fixedSpanZ,
        });
      }

      // Automated Sliding Door Pair (Left & Right leaf, 1.2m each)
      const doorUnitGroup = new THREE.Group();
      doorUnitGroup.position.set(xPos, -15.4, dz);

      const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.65, 1.2), materials.glassPSD);
      leftLeaf.position.set(0, 0, -0.6);
      doorUnitGroup.add(leftLeaf);

      const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.65, 1.2), materials.glassPSD);
      rightLeaf.position.set(0, 0, 0.6);
      doorUnitGroup.add(rightLeaf);

      // Door indicator lamp
      const doorLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.25), materials.ledIndicatorGreen);
      doorLamp.position.set(0, 1.45, 0);
      doorUnitGroup.add(doorLamp);

      platformGroup.add(doorUnitGroup);

      doorCollection.push({
        group: doorUnitGroup,
        leftDoor: leftLeaf,
        rightDoor: rightLeaf,
        z: dz,
      });

      lastZ = dz + 1.4;
    }

    // Trailing fixed span
    if (55 - lastZ > 0.5) {
      const midZ = (lastZ + 55) / 2;
      const fixedGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 55 - lastZ), materials.glassPSD);
      fixedGlass.position.set(xPos, -15.4, midZ);
      platformGroup.add(fixedGlass);

      collisionBoxes.push({
        minX: xPos - 0.25, maxX: xPos + 0.25,
        minY: -16.75, maxY: -13.55,
        minZ: lastZ, maxZ: 55,
      });
    }
  }

  buildPSDWall('left');
  buildPSDWall('right');

  // Structural Columns on Platform down the center
  for (let pz = -45; pz <= 45; pz += 18) {
    if (pz > -36 && pz < -8) continue; // Don't block escalator landing

    const col = new THREE.Mesh(new THREE.BoxGeometry(1.2, 7.0, 0.9), materials.structuralColumn);
    col.position.set(0, -13.25, pz);
    col.castShadow = true;
    platformGroup.add(col);

    // Station Name Plaque on Column
    const colSignTex = createSignboardTexture('GA TRUNG TÂM', 'CENTRAL STATION • LINE 3', 'train', '#0f4c81');
    const colSign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: colSignTex }));
    colSign.position.set(0, -14.8, pz + 0.46);
    platformGroup.add(colSign);

    const colSignRev = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: colSignTex }));
    colSignRev.position.set(0, -14.8, pz - 0.46);
    colSignRev.rotation.y = Math.PI;
    platformGroup.add(colSignRev);

    collisionBoxes.push({ minX: -0.7, maxX: 0.7, minY: -16.75, maxY: -10, minZ: pz - 0.55, maxZ: pz + 0.55 });
  }

  // Passenger Information Displays (PIDS) suspended above platform waiting areas (away from escalator)
  [5, 35].forEach((pz) => {
    const pidsFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 0.3), materials.steelStructure);
    pidsFrame.position.set(0, -13.2, pz);
    platformGroup.add(pidsFrame);

    const pidsTex = createSignboardTexture('TÀU KẾ TIẾP: 00:45', 'NEXT: NHỔN (05 MIN)', 'train', '#101419');
    const pidsScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.95), new THREE.MeshBasicMaterial({ map: pidsTex }));
    pidsScreen.position.set(0, -13.2, pz - 0.16);
    pidsScreen.rotation.y = Math.PI;
    platformGroup.add(pidsScreen);
    pidsScreens.push(pidsScreen);

    const pidsScreenRev = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.95), new THREE.MeshBasicMaterial({ map: pidsTex }));
    pidsScreenRev.position.set(0, -13.2, pz + 0.16);
    platformGroup.add(pidsScreenRev);
  });

  // Stainless Platform Benches
  [2, 18, 38].forEach((bz) => {
    [-3.2, 3.2].forEach((bx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 3.2), materials.structuralColumn);
      bench.position.set(bx, -16.5, bz);
      platformGroup.add(bench);

      collisionBoxes.push({ minX: bx - 0.6, maxX: bx + 0.6, minY: -16.75, maxY: -15.8, minZ: bz - 1.7, maxZ: bz + 1.7 });
    });
  });

  // Platform Linear LED Lights along ceiling
  for (let lz = -50; lz <= 50; lz += 20) {
    [-4.5, 4.5].forEach((lx) => {
      const pLight = new THREE.PointLight('#e6f2ff', 2.2, 24);
      pLight.position.set(lx, -12.5, lz);
      platformGroup.add(pLight);
      lights.push(pLight);
    });
  }

  // Cylindrical Feature Artwork Sculpture at Z = 35m (marked on blueprint image_2 & image_6!)
  const artPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.3, 32), materials.structuralColumn);
  artPedestal.position.set(0, -16.6, 35);
  platformGroup.add(artPedestal);

  const artSculpture = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.9, 0.28, 64, 16),
    new THREE.MeshStandardMaterial({ color: '#00a39b', metalness: 0.9, roughness: 0.1 })
  );
  artSculpture.position.set(0, -14.8, 35);
  platformGroup.add(artSculpture);

  collisionBoxes.push({ minX: -1.9, maxX: 1.9, minY: -16.75, maxY: -13.0, minZ: 33.1, maxZ: 36.9 });

  stationGroup.add(platformGroup);

  return {
    group: stationGroup,
    collisionBoxes,
    ramps,
    psdDoorsLeft,
    psdDoorsRight,
    pidsScreens,
    turnstiles,
    lights,
  };
}
