import * as THREE from 'three';
import { StationMaterials } from './materials';

export interface StairBankConfig {
  materials: StationMaterials;
  /** Z of the lower/start landing (always smaller than endZ). */
  startZ: number;
  /** Z of the upper/end landing. */
  endZ: number;
  /** Y at startZ (may be above or below endY). */
  startY: number;
  /** Y at endZ. */
  endY: number;
  /** X centre of the central pedestrian staircase. */
  stairCenterX?: number;
  /** Width of the central pedestrian staircase. */
  stairWidth?: number;
  /** X centres of each escalator lane. */
  escalatorCentersX: number[];
  /** Width of a single escalator lane. */
  escalatorWidth: number;
  /** Width of the escalator truss housing. */
  trussWidth: number;
  /** Number of pedestrian treads (defaults to a realistic ~0.19m rise). */
  stepCount?: number;
  /** Number of escalator step plates. */
  escalatorStepCount?: number;
  /** Adds an overhead slanted LED ceiling above the bank. */
  addCeiling?: boolean;
}

export interface StairBankResult {
  rampLength: number;
  angle: number;
  midY: number;
  midZ: number;
}

/**
 * Builds a fully detailed staircase + escalator bank.
 *
 * This mirrors the construction language of the main street-to-concourse
 * entrance stairs (granite treads with steel risers, stainless handrails,
 * an escalator truss with ridged step plates, glass balustrades, black moving
 * handrails and chrome comb plates) so every stair in the station looks and
 * reads as the same "type" of stair.
 */
export function buildStairBank(
  parent: THREE.Group,
  config: StairBankConfig
): StairBankResult {
  const {
    materials,
    startZ,
    endZ,
    startY,
    endY,
    stairCenterX = 0,
    stairWidth = 2.2,
    escalatorCentersX,
    escalatorWidth,
    trussWidth,
    stepCount = Math.max(14, Math.round(Math.abs(endY - startY) / 0.19)),
    escalatorStepCount = Math.max(14, Math.round(Math.abs(endY - startY) / 0.24)),
    addCeiling = false,
  } = config;

  const runZ = endZ - startZ;
  const riseY = endY - startY;
  const rampLength = Math.hypot(runZ, riseY);
  const angle = Math.atan2(riseY, runZ);
  const midY = (startY + endY) / 2;
  const midZ = (startZ + endZ) / 2;

  const bankCenterX =
    escalatorCentersX.reduce((sum, x) => sum + x, 0) /
    Math.max(1, escalatorCentersX.length);

  const stepHeight = Math.abs(riseY) / stepCount;
  const treadDepth = (Math.abs(runZ) / stepCount) * 1.15;

  // ---------------------------------------------------------------------
  // 1. Escalator truss housing base
  // ---------------------------------------------------------------------
  const truss = new THREE.Mesh(
    new THREE.BoxGeometry(trussWidth, 0.5, rampLength),
    materials.steelStructure
  );
  truss.position.set(bankCenterX, midY - 0.26, midZ);
  truss.rotation.x = -angle;
  truss.castShadow = true;
  parent.add(truss);

  // ---------------------------------------------------------------------
  // 2. Central pedestrian staircase: granite treads + steel risers
  // ---------------------------------------------------------------------
  for (let i = 0; i < stepCount; i++) {
    const progress = i / stepCount;
    const stepZ = startZ + progress * runZ;
    const stepY = startY + progress * riseY;

    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, 0.08, treadDepth),
      materials.stairTread
    );
    tread.position.set(stairCenterX, stepY, stepZ + treadDepth / 2);
    tread.receiveShadow = true;
    parent.add(tread);

    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, stepHeight, 0.08),
      materials.steelStructure
    );
    riser.position.set(stairCenterX, stepY - stepHeight / 2, stepZ);
    parent.add(riser);
  }

  // ---------------------------------------------------------------------
  // 3. Stainless handrails on both sides of the pedestrian staircase
  // ---------------------------------------------------------------------
  const railHeight = 0.95;
  const railInset = 0.1;
  const handrailOffsets = [
    stairCenterX - stairWidth / 2 + railInset,
    stairCenterX + stairWidth / 2 - railInset,
  ];

  handrailOffsets.forEach((railX) => {
    const handrail = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.1, rampLength),
      materials.structuralColumn
    );
    handrail.position.set(railX, midY + railHeight, midZ);
    handrail.rotation.x = -angle;
    parent.add(handrail);

    // Support posts every ~4m down the flight
    for (let pz = startZ + 2; pz <= endZ - 2; pz += 4) {
      const progress = (pz - startZ) / runZ;
      const groundY = startY + progress * riseY;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, railHeight, 8),
        materials.structuralColumn
      );
      post.position.set(railX, groundY + railHeight / 2, pz);
      parent.add(post);
    }
  });

  // ---------------------------------------------------------------------
  // 4. Escalator step plates
  // ---------------------------------------------------------------------
  const escStepDepth = (Math.abs(runZ) / escalatorStepCount) * 1.1;

  escalatorCentersX.forEach((escX) => {
    for (let s = 0; s < escalatorStepCount; s++) {
      const progress = s / escalatorStepCount;
      const stepZ = startZ + progress * runZ;
      const stepY = startY + progress * riseY;

      const step = new THREE.Mesh(
        new THREE.BoxGeometry(escalatorWidth, 0.06, escStepDepth),
        materials.escalatorStep
      );
      step.position.set(escX, stepY + 0.03, stepZ + escStepDepth / 2);
      step.receiveShadow = true;
      parent.add(step);
    }
  });

  // ---------------------------------------------------------------------
  // 5. Glass balustrades + black moving handrails
  // ---------------------------------------------------------------------
  const balustradeEdges: number[] = [];
  escalatorCentersX.forEach((escX) => {
    [escX - escalatorWidth / 2 - 0.04, escX + escalatorWidth / 2 + 0.04].forEach(
      (edgeX) => {
        if (!balustradeEdges.some((existing) => Math.abs(existing - edgeX) < 0.12)) {
          balustradeEdges.push(edgeX);
        }
      }
    );
  });
  balustradeEdges.sort((a, b) => a - b);

  balustradeEdges.forEach((edgeX) => {
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.95, rampLength),
      materials.glassBalustrade
    );
    glass.position.set(edgeX, midY + 0.55, midZ);
    glass.rotation.x = -angle;
    parent.add(glass);

    const handrail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, rampLength),
      materials.escalatorHandrail
    );
    handrail.position.set(edgeX, midY + 1.05, midZ);
    handrail.rotation.x = -angle;
    parent.add(handrail);
  });

  // ---------------------------------------------------------------------
  // 6. Chrome comb plates at both landings
  // ---------------------------------------------------------------------
  escalatorCentersX.forEach((escX) => {
    const bottomComb = new THREE.Mesh(
      new THREE.BoxGeometry(escalatorWidth, 0.04, 1.2),
      materials.railSteel
    );
    bottomComb.position.set(escX, startY + 0.02, startZ - 0.6);
    parent.add(bottomComb);

    const topComb = new THREE.Mesh(
      new THREE.BoxGeometry(escalatorWidth, 0.04, 1.2),
      materials.railSteel
    );
    topComb.position.set(escX, endY + 0.02, endZ + 0.6);
    parent.add(topComb);
  });

  // ---------------------------------------------------------------------
  // 7. Optional slanted LED ceiling (same as the main entrance stairs)
  // ---------------------------------------------------------------------
  if (addCeiling) {
    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(trussWidth + 2.4, 0.3, rampLength),
      materials.ceilingLED
    );
    ceiling.position.set(bankCenterX, midY + 3.4, midZ);
    ceiling.rotation.x = -angle;
    parent.add(ceiling);

    for (let lz = startZ + 5; lz <= endZ - 3; lz += 8) {
      const progress = (lz - startZ) / runZ;
      const groundY = startY + progress * riseY;
      const light = new THREE.PointLight('#fff3e0', 1.6, 14);
      light.position.set(bankCenterX, groundY + 2.9, lz);
      parent.add(light);
    }
  }

  return { rampLength, angle, midY, midZ };
}
