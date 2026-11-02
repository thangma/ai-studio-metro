import * as THREE from 'three';
import { StationMaterials } from './materials';
import { TrainState } from '../types';
import { sound } from '../audio/soundEngine';

export interface AlstomTrainController {
  group: THREE.Group;
  update: (delta: number, playerX: number, playerZ: number) => void;
  getState: () => TrainState;
  getDoorOpenRatio: () => number;
  triggerArrival: () => void;
  toggleDoors: () => void;
  isPlayerInsideTrain: (px: number, py: number, pz: number) => boolean;
  getDoorPositionsWorld: () => THREE.Vector3[];
  getTrainZ: () => number;
  getTrainSpeed: () => number;
  startScenicJourney: () => void;
  resetToInitialStation: () => void;
  isAtNextStation: () => boolean;
}

export function createAlstomMetropolisTrain(materials: StationMaterials): AlstomTrainController {
  const trainGroup = new THREE.Group();
  trainGroup.name = 'AlstomMetropolis5Car';

  // Track 1 position: X = -10.5m
  const TRACK_X = -10.5;
  const PLATFORM_Y = -16.75;

  let trainZ = -140; // Starts far in north tunnel
  let trainSpeed = 0; // m/s
  let state: TrainState = 'distant';
  let stateTimer = 0;
  let doorOpenProgress = 0; // 0 = closed, 1 = fully open

  // Target stopped position where doors align with PSD at Z = [-38, -19, 0, 19, 38]
  const TARGET_STOP_Z = 0;

  // Collection of animated door meshes
  const doorLeafs: { left: THREE.Mesh; right: THREE.Mesh; baseZ: number }[] = [];
  const doorWorldPositions: THREE.Vector3[] = [];

  // Headlights
  const headlightBeamLeft = new THREE.SpotLight(0xfff5e6, 8.0, 60, Math.PI / 6, 0.4, 1.2);
  const headlightBeamRight = new THREE.SpotLight(0xfff5e6, 8.0, 60, Math.PI / 6, 0.4, 1.2);

  // Build the 5-car train assembly
  // Car offsets relative to train center: [-38, -19, 0, 19, 38]
  const carPositionsZ = [-38, -19, 0, 19, 38];

  const carLength = 18.2;
  const carWidth = 3.1;
  const carHeight = 3.4;

  // Panoramic side-window band (sill kept low so seated passengers see the valley)
  const WINDOW_SILL_Y = 0.8;
  const WINDOW_HEAD_Y = 2.6;
  const WINDOW_BAND_H = WINDOW_HEAD_Y - WINDOW_SILL_Y;

  /**
   * Builds one exterior car side as a proper windowed wall: lower skirt,
   * upper fascia, structural end pillars, mullions and clear glass panes.
   * `outward` is the X direction pointing away from the carriage (-1 west,
   * +1 east) so the glass sits on the outer skin and the trim faces the aisle.
   */
  function buildWindowedSideWall(
    parent: THREE.Group,
    x: number,
    zMin: number,
    zMax: number,
    outward: number,
    windowCount: number,
    endPillar: number,
    mullion: number
  ) {
    const wallLength = zMax - zMin;
    const wallMidZ = (zMin + zMax) / 2;
    const wallThickness = 0.15;

    // Lower skirt below the window band
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, WINDOW_SILL_Y, wallLength),
      materials.trainLivery
    );
    skirt.position.set(x, PLATFORM_Y + WINDOW_SILL_Y / 2, wallMidZ);
    skirt.castShadow = true;
    parent.add(skirt);

    // Upper fascia above the window band
    const fasciaHeight = carHeight - WINDOW_HEAD_Y;
    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, fasciaHeight, wallLength),
      materials.trainLivery
    );
    fascia.position.set(x, PLATFORM_Y + WINDOW_HEAD_Y + fasciaHeight / 2, wallMidZ);
    fascia.castShadow = true;
    parent.add(fascia);

    // Distribute the windows evenly between end pillars and mullions
    const windowSpan = (wallLength - 2 * endPillar - (windowCount - 1) * mullion) / windowCount;
    const pillars: { z: number; width: number }[] = [];
    const windowCenters: number[] = [];

    let cursor = zMin;
    pillars.push({ z: zMin + endPillar / 2, width: endPillar });
    cursor += endPillar;

    for (let i = 0; i < windowCount; i++) {
      windowCenters.push(cursor + windowSpan / 2);
      cursor += windowSpan;
      if (i < windowCount - 1) {
        pillars.push({ z: cursor + mullion / 2, width: mullion });
        cursor += mullion;
      }
    }
    pillars.push({ z: zMax - endPillar / 2, width: endPillar });

    // Structural pillars / mullions spanning the window band
    pillars.forEach((pillar) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness + 0.02, WINDOW_BAND_H, pillar.width),
        materials.trainLivery
      );
      mesh.position.set(
        x,
        PLATFORM_Y + WINDOW_SILL_Y + WINDOW_BAND_H / 2,
        pillar.z
      );
      mesh.castShadow = true;
      parent.add(mesh);
    });

    // Light interior sill and header trim
    [WINDOW_SILL_Y, WINDOW_HEAD_Y].forEach((trimY) => {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.06, wallLength),
        materials.trainInteriorWall
      );
      trim.position.set(x - outward * 0.08, PLATFORM_Y + trimY, wallMidZ);
      parent.add(trim);
    });

    // Clear glass panes set into the outer skin
    windowCenters.forEach((windowZ) => {
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, WINDOW_BAND_H - 0.06, windowSpan - 0.04),
        materials.trainWindowGlass
      );
      glass.position.set(
        x + outward * 0.055,
        PLATFORM_Y + (WINDOW_SILL_Y + WINDOW_HEAD_Y) / 2,
        windowZ
      );
      parent.add(glass);
    });
  }

  carPositionsZ.forEach((carZ, carIndex) => {
    const isLeadCar = carIndex === carPositionsZ.length - 1; // Facing forward (+Z)
    const isTailCar = carIndex === 0;

    const carGroup = new THREE.Group();
    carGroup.position.set(0, 0, carZ);

    // 1. Car Floor (-16.75m)
    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(carWidth, 0.3, carLength),
      materials.trainFloor
    );
    floorMesh.position.set(0, PLATFORM_Y - 0.15, 0);
    floorMesh.receiveShadow = true;
    carGroup.add(floorMesh);

    // 2. Car Roof (-13.4m)
    const roofMesh = new THREE.Mesh(
      new THREE.BoxGeometry(carWidth, 0.35, carLength),
      materials.steelStructure
    );
    roofMesh.position.set(0, PLATFORM_Y + carHeight - 0.15, 0);
    roofMesh.castShadow = true;
    carGroup.add(roofMesh);

    // Roof HVAC unit
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 4.2), materials.structuralColumn);
    hvac.position.set(0, PLATFORM_Y + carHeight + 0.22, 0);
    carGroup.add(hvac);

    // 3. West Wall (Left wall, X = -carWidth/2) - panoramic nature-view windows
    // Four wide clear panes run the length of each car so seated passengers
    // look straight out over the river, hills and trees.
    buildWindowedSideWall(carGroup, -carWidth / 2, -carLength / 2, carLength / 2, -1, 4, 0.7, 0.3);

    // 4. Platform-side Wall (Right wall, X = +carWidth/2)
    // Has a door opening in the center (Z = 0 of the car) and matching
    // window panes on both wall segments beside the doors.
    buildWindowedSideWall(carGroup, carWidth / 2, -carLength / 2, -1.2, 1, 2, 0.5, 0.25);
    buildWindowedSideWall(carGroup, carWidth / 2, 1.2, carLength / 2, 1, 2, 0.5, 0.25);

    // Header above door (meets the window head band at +2.6m)
    const doorHeader = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 1.0, 2.4),
      materials.trainLivery
    );
    doorHeader.position.set(carWidth / 2, PLATFORM_Y + carHeight - 0.5, 0);
    carGroup.add(doorHeader);

    // Animated sliding door leaves (Left & Right)
    const doorLeafL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 1.15), materials.structuralColumn);
    doorLeafL.position.set(carWidth / 2 - 0.05, PLATFORM_Y + 1.2, -0.6);
    carGroup.add(doorLeafL);

    const doorLeafR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 1.15), materials.structuralColumn);
    doorLeafR.position.set(carWidth / 2 - 0.05, PLATFORM_Y + 1.2, 0.6);
    carGroup.add(doorLeafR);

    doorLeafs.push({ left: doorLeafL, right: doorLeafR, baseZ: carZ });

    // 5. Interior Details
    // Longitudinal ergonomic seats along left wall
    const seatNorth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 6.5), materials.trainSeat);
    seatNorth.position.set(-carWidth / 2 + 0.4, PLATFORM_Y + 0.25, -4.5);
    carGroup.add(seatNorth);

    const seatSouth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 6.5), materials.trainSeat);
    seatSouth.position.set(-carWidth / 2 + 0.4, PLATFORM_Y + 0.25, 4.5);
    carGroup.add(seatSouth);

    // Grab poles (Vertical stainless tubes)
    [-3.0, 3.0].forEach((pz) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, carHeight - 0.4, 8), materials.structuralColumn);
      pole.position.set(0, PLATFORM_Y + carHeight / 2, pz);
      carGroup.add(pole);
    });

    // Interior Warm LED Ceiling Strip
    const interiorLight = new THREE.PointLight('#fff4e6', 1.6, 12);
    interiorLight.position.set(0, PLATFORM_Y + carHeight - 0.4, 0);
    carGroup.add(interiorLight);

    // 6. Bogies & Steel Wheels resting on tracks (-19.42m)
    [-6.0, 6.0].forEach((bz) => {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 3.0), materials.steelStructure);
      bogie.position.set(0, -18.8, bz);
      carGroup.add(bogie);

      // Wheels
      [-1.1, 1.1].forEach((wx) => {
        [-0.9, 0.9].forEach((wz) => {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16), materials.railSteel);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, -19.05, bz + wz);
          carGroup.add(wheel);
        });
      });
    });

    // 7. Lead Car Aerodynamic Nose & Headlights (image_4 Alstom Metropolis Cab)
    if (isLeadCar) {
      const noseGroup = new THREE.Group();
      noseGroup.position.set(0, 0, carLength / 2);

      // Hollow driver's cab shell (instead of a solid block) so passengers
      // looking down the aisle see through the windshield and out over the
      // track ahead rather than staring at the back of the nose.
      const cabSidePanels = [-1, 1];
      cabSidePanels.forEach((side) => {
        const sidePanel = new THREE.Mesh(
          new THREE.BoxGeometry(0.15, carHeight, 3.2),
          materials.trainLivery
        );
        sidePanel.position.set(side * carWidth / 2, PLATFORM_Y + carHeight / 2, 1.6);
        sidePanel.castShadow = true;
        noseGroup.add(sidePanel);
      });

      // Cab floor, roof and front panels frame the windshield opening
      const cabFloor = new THREE.Mesh(
        new THREE.BoxGeometry(carWidth, 0.3, 3.2),
        materials.trainFloor
      );
      cabFloor.position.set(0, PLATFORM_Y - 0.15, 1.6);
      cabFloor.receiveShadow = true;
      noseGroup.add(cabFloor);

      const cabRoof = new THREE.Mesh(
        new THREE.BoxGeometry(carWidth, 0.35, 3.2),
        materials.steelStructure
      );
      cabRoof.position.set(0, PLATFORM_Y + carHeight - 0.15, 1.6);
      cabRoof.castShadow = true;
      noseGroup.add(cabRoof);

      const frontLowerPanel = new THREE.Mesh(
        new THREE.BoxGeometry(carWidth, 0.9, 0.15),
        materials.trainLivery
      );
      frontLowerPanel.position.set(0, PLATFORM_Y + 0.45, 3.2);
      frontLowerPanel.castShadow = true;
      noseGroup.add(frontLowerPanel);

      const frontUpperPanel = new THREE.Mesh(
        new THREE.BoxGeometry(carWidth, 0.65, 0.15),
        materials.trainLivery
      );
      frontUpperPanel.position.set(0, PLATFORM_Y + 3.075, 3.2);
      frontUpperPanel.castShadow = true;
      noseGroup.add(frontUpperPanel);

      // Panoramic windshield filling the opening between the front panels.
      // Full car width so it tucks behind the cab side panels with no gaps.
      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(carWidth, 1.85, 0.06),
        materials.trainWindowGlass
      );
      windshield.position.set(0, PLATFORM_Y + 1.825, 3.22);
      noseGroup.add(windshield);

      // Driver console kept below the windshield sight-line
      const cabConsole = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.3, 0.8),
        materials.steelStructure
      );
      cabConsole.position.set(0, PLATFORM_Y + 0.7, 2.65);
      noseGroup.add(cabConsole);

      // Soft cab fill light so the driver area reads as an interior space
      const cabLight = new THREE.PointLight('#fff4e6', 0.8, 7);
      cabLight.position.set(0, PLATFORM_Y + 2.7, 1.3);
      noseGroup.add(cabLight);

      // Glowing LED Headlights
      [-0.9, 0.9].forEach((hx) => {
        const lampMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16), materials.trainHeadlightEmissive);
        lampMesh.rotation.x = Math.PI / 2;
        lampMesh.position.set(hx, PLATFORM_Y + 0.9, 3.25);
        noseGroup.add(lampMesh);
      });

      // Destination Screen ("GA TRUNG TÂM / LINE 3")
      const destMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), materials.trainDestinationScreen);
      destMesh.position.set(0, PLATFORM_Y + 2.9, 3.25);
      noseGroup.add(destMesh);

      // High-power forward spotlights
      headlightBeamLeft.position.set(-0.9, PLATFORM_Y + 0.9, 3.3);
      headlightBeamLeft.target.position.set(-0.9, PLATFORM_Y, 40);
      noseGroup.add(headlightBeamLeft);
      noseGroup.add(headlightBeamLeft.target);

      headlightBeamRight.position.set(0.9, PLATFORM_Y + 0.9, 3.3);
      headlightBeamRight.target.position.set(0.9, PLATFORM_Y, 40);
      noseGroup.add(headlightBeamRight);
      noseGroup.add(headlightBeamRight.target);

      carGroup.add(noseGroup);
    }

    trainGroup.add(carGroup);
  });

  trainGroup.position.set(TRACK_X, 0, trainZ);

  const TARGET_NEXT_STOP_Z = 365; // Ga Cầu Giấy island platform center
  let railClickTimer = 0;

  // Helper to start the arrival sequence at first station (Ga Trung Tâm)
  function triggerArrival() {
    if (state === 'docked' || state === 'boarding') return;
    trainZ = -135;
    trainSpeed = 22; // ~80 km/h
    state = 'approaching';
    doorOpenProgress = 0;
    sound.playTrainBrake();
  }

  function startScenicJourney() {
    if (state === 'boarding' || state === 'docked') {
      state = 'doors_closing';
      stateTimer = 0;
      sound.playDoorChime();
    }
  }

  function resetToInitialStation() {
    trainZ = -135;
    trainSpeed = 22;
    state = 'approaching';
    doorOpenProgress = 0;
    stateTimer = 0;
  }

  function toggleDoors() {
    if (doorOpenProgress > 0.5) {
      state = 'doors_closing';
      sound.playDoorChime();
    } else {
      state = 'doors_opening';
      sound.playDoorChime();
    }
  }

  // Pre-trigger first arrival automatically after brief load
  triggerArrival();

  function update(delta: number, playerX: number, playerZ: number) {
    stateTimer += delta;

    // Sound engine train rumble tracking
    const distToPlayer = Math.hypot(TRACK_X - playerX, trainZ - playerZ);
    sound.setTrainSound(Math.abs(trainSpeed) / 25, distToPlayer / 80);

    // State Machine
    switch (state) {
      case 'approaching': {
        trainZ += trainSpeed * delta;
        // Start braking when approaching initial station
        if (trainZ > -70) {
          state = 'braking';
        }
        break;
      }
      case 'braking': {
        const remainingDist = TARGET_STOP_Z - trainZ;
        if (remainingDist > 0.1) {
          // Smooth deceleration to stop exactly at TARGET_STOP_Z
          trainSpeed = Math.max(1.5, remainingDist * 0.85);
          trainZ += trainSpeed * delta;
        } else {
          trainZ = TARGET_STOP_Z;
          trainSpeed = 0;
          state = 'docked';
          stateTimer = 0;
          sound.playAirRelease();
          sound.playStationJingle();
        }
        break;
      }
      case 'docked': {
        if (stateTimer > 1.2) {
          state = 'doors_opening';
          stateTimer = 0;
          sound.playDoorChime();
        }
        break;
      }
      case 'doors_opening': {
        doorOpenProgress = Math.min(1.0, doorOpenProgress + delta * 0.9);
        if (doorOpenProgress >= 1.0) {
          state = 'boarding';
          stateTimer = 0;
        }
        break;
      }
      case 'boarding': {
        // Passengers queue & board, player can enter and sit down
        // If left alone for 35s, automatically begins the scenic journey!
        if (stateTimer > 35) {
          state = 'doors_closing';
          stateTimer = 0;
          sound.playDoorChime();
        }
        break;
      }
      case 'doors_closing': {
        doorOpenProgress = Math.max(0.0, doorOpenProgress - delta * 0.9);
        if (doorOpenProgress <= 0.0) {
          state = 'departing';
          stateTimer = 0;
        }
        break;
      }
      case 'departing': {
        // Accelerating out of Ga Trung Tâm south tunnel into the daylight nature valley
        trainSpeed = Math.min(18.5, trainSpeed + delta * 4.5);
        trainZ += trainSpeed * delta;

        // At Z = 65, the train emerges into the open scenic nature valley!
        if (trainZ >= 65) {
          state = 'cruising_nature';
        }
        break;
      }
      case 'cruising_nature': {
        // Cruising across the elevated viaduct bridge over the river and green hills
        trainSpeed = 19.5; // ~70 km/h cruising pace
        trainZ += trainSpeed * delta;

        // Rhythmic dual-rail clicks
        railClickTimer += delta;
        if (railClickTimer > 0.85) {
          railClickTimer = 0;
          sound.playRailClick();
        }

        // When nearing Ga Cầu Giấy (Z = 295), begin smooth braking
        if (trainZ >= 295) {
          state = 'braking_next';
          sound.playTrainBrake();
        }
        break;
      }
      case 'braking_next': {
        const remainingToNext = TARGET_NEXT_STOP_Z - trainZ;
        if (remainingToNext > 0.2) {
          trainSpeed = Math.max(1.8, remainingToNext * 0.7);
          trainZ += trainSpeed * delta;
        } else {
          trainZ = TARGET_NEXT_STOP_Z;
          trainSpeed = 0;
          state = 'arrived_next';
          stateTimer = 0;
          sound.playAirRelease();
          sound.playStationJingle();
          // Open doors at Ga Cầu Giấy!
          doorOpenProgress = 0;
        }
        break;
      }
      case 'arrived_next': {
        // Open doors at Ga Cầu Giấy for player and passengers to disembark
        doorOpenProgress = Math.min(1.0, doorOpenProgress + delta * 0.9);
        break;
      }
      case 'distant': {
        if (stateTimer > 4) {
          triggerArrival();
        }
        break;
      }
    }

    trainGroup.position.z = trainZ;

    // Animate sliding doors based on doorOpenProgress
    const doorSlideDist = 0.95 * doorOpenProgress;
    doorLeafs.forEach((leaf) => {
      leaf.left.position.z = -0.6 - doorSlideDist;
      leaf.right.position.z = 0.6 + doorSlideDist;
    });

    // Compute live world door positions for NPCs & player guidance
    doorWorldPositions.length = 0;
    carPositionsZ.forEach((dz) => {
      doorWorldPositions.push(new THREE.Vector3(TRACK_X + 1.55, PLATFORM_Y, trainZ + dz));
    });
  }

  function isPlayerInsideTrain(px: number, py: number, pz: number): boolean {
    if (py < PLATFORM_Y - 0.5 || py > PLATFORM_Y + 3.0) return false;
    const relX = px - TRACK_X;
    const relZ = pz - trainZ;
    return Math.abs(relX) < 1.45 && Math.abs(relZ) < 48;
  }

  return {
    group: trainGroup,
    update,
    getState: () => state,
    getDoorOpenRatio: () => doorOpenProgress,
    triggerArrival,
    toggleDoors,
    isPlayerInsideTrain,
    getDoorPositionsWorld: () => doorWorldPositions,
    getTrainZ: () => trainZ,
    getTrainSpeed: () => trainSpeed,
    startScenicJourney,
    resetToInitialStation,
    isAtNextStation: () => state === 'arrived_next' || trainZ > 340,
  };
}
