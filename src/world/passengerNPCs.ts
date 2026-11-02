import * as THREE from 'three';
import { StationCollisionBox } from './metroStationBuilder';

export interface PassengerNPC {
  group: THREE.Group;
  currentX: number;
  currentZ: number;
  targetX: number;
  targetZ: number;
  speed: number;
  state: 'waiting' | 'walking' | 'boarding' | 'seated';
  assignedDoorZ: number;
  assignedSeatOffset: { x: number; z: number };
  walkCycle: number;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
}

export interface NPCSystem {
  group: THREE.Group;
  update: (delta: number, trainState: string, doorOpenRatio: number) => void;
  getCollisionBoxes: () => StationCollisionBox[];
}

const NPC_COLORS = [
  '#2b4c7e', // Navy business suit
  '#b23b3b', // Crimson jacket
  '#2a6f5e', // Dark teal trench
  '#4a5568', // Charcoal casual
  '#d97706', // Ochre coat
  '#6b21a8', // Violet cardigan
  '#374151', // Dark slate
];

export function createPassengerNPCSystem(): NPCSystem {
  const systemGroup = new THREE.Group();
  systemGroup.name = 'PassengerNPCSystem';

  const npcs: PassengerNPC[] = [];
  const doorPositionsZ = [-38, -19, 0, 19, 38];
  const PLATFORM_Y = -16.75;

  // Create 18 distinct procedural passenger NPCs
  doorPositionsZ.forEach((dz) => {
    // 3 passengers per door queue
    for (let i = 0; i < 3; i++) {
      const npcGroup = new THREE.Group();
      const color = NPC_COLORS[(npcs.length) % NPC_COLORS.length];

      // Procedural stylized passenger figure (6 parts)
      // 1. Torso
      const torsoMat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.26), torsoMat);
      torso.position.set(0, 1.15, 0);
      torso.castShadow = true;
      npcGroup.add(torso);

      // Backpack or shoulder bag
      if (Math.random() > 0.4) {
        const bagMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.8 });
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.16), bagMat);
        bag.position.set(0, 1.18, -0.18);
        npcGroup.add(bag);
      }

      // 2. Head with hair
      const skinMat = new THREE.MeshStandardMaterial({ color: '#f3c5a6', roughness: 0.7 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skinMat);
      head.position.set(0, 1.62, 0);
      npcGroup.add(head);

      const hairMat = new THREE.MeshStandardMaterial({ color: '#1a1816', roughness: 0.9 });
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 8), hairMat);
      hair.position.set(0, 1.66, -0.02);
      npcGroup.add(hair);

      // 3. Legs
      const legMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });
      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.16), legMat);
      leftLeg.position.set(-0.12, 0.42, 0);
      npcGroup.add(leftLeg);

      const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.16), legMat);
      rightLeg.position.set(0.12, 0.42, 0);
      npcGroup.add(rightLeg);

      // 4. Arms
      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.12), torsoMat);
      leftArm.position.set(-0.27, 1.1, 0);
      npcGroup.add(leftArm);

      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.12), torsoMat);
      rightArm.position.set(0.27, 1.1, 0);
      npcGroup.add(rightArm);

      // Initial placement: queueing along Platform near door dz
      // Platform X runs from -7.43 to +7.43. Queue at X = -5.5 to -3.5 facing west (-X) toward Track 1
      const queueX = -4.5 - i * 0.9;
      const queueZ = dz + (i % 2 === 0 ? 0.4 : -0.4);

      npcGroup.position.set(queueX, PLATFORM_Y, queueZ);
      npcGroup.rotation.y = -Math.PI / 2; // Looking toward track
      systemGroup.add(npcGroup);

      npcs.push({
        group: npcGroup,
        currentX: queueX,
        currentZ: queueZ,
        targetX: queueX,
        targetZ: queueZ,
        speed: 1.2 + Math.random() * 0.3,
        state: 'waiting',
        assignedDoorZ: dz,
        assignedSeatOffset: {
          x: -10.5 - 1.0, // Inside train car along wall
          z: dz - 3.0 + i * 2.2,
        },
        walkCycle: Math.random() * Math.PI * 2,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
      });
    }
  });

  // Concourse strolling passengers (Ticket hall)
  for (let c = 0; c < 4; c++) {
    const npcGroup = new THREE.Group();
    const color = NPC_COLORS[c % NPC_COLORS.length];
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.26), new THREE.MeshStandardMaterial({ color }));
    torso.position.set(0, 1.15, 0);
    npcGroup.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: '#f3c5a6' }));
    head.position.set(0, 1.62, 0);
    npcGroup.add(head);

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.16), new THREE.MeshStandardMaterial({ color: '#1f2937' }));
    leftLeg.position.set(-0.12, 0.42, 0);
    npcGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.16), new THREE.MeshStandardMaterial({ color: '#1f2937' }));
    rightLeg.position.set(0.12, 0.42, 0);
    npcGroup.add(rightLeg);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.12), new THREE.MeshStandardMaterial({ color }));
    leftArm.position.set(-0.27, 1.1, 0);
    npcGroup.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.12), new THREE.MeshStandardMaterial({ color }));
    rightArm.position.set(0.27, 1.1, 0);
    npcGroup.add(rightArm);

    const cX = -8 + c * 5;
    const cZ = -52 + (c % 2) * 4;
    npcGroup.position.set(cX, -10.0, cZ);
    systemGroup.add(npcGroup);

    npcs.push({
      group: npcGroup,
      currentX: cX,
      currentZ: cZ,
      targetX: cX,
      targetZ: cZ,
      speed: 0.9,
      state: 'waiting',
      assignedDoorZ: 0,
      assignedSeatOffset: { x: cX, z: cZ },
      walkCycle: Math.random() * Math.PI * 2,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
    });
  }

  function update(delta: number, trainState: string, doorOpenRatio: number) {
    npcs.forEach((npc) => {
      // Logic when train opens doors on platform
      if (doorOpenRatio > 0.8 && (trainState === 'boarding' || trainState === 'doors_opening')) {
        if (npc.state === 'waiting' && npc.group.position.y < -15) {
          npc.state = 'boarding';
          // Target: pass through door threshold into train interior
          npc.targetX = -10.5; // Inside car center aisle
          npc.targetZ = npc.assignedDoorZ;
        }
      } else if (trainState === 'departing' || trainState === 'distant') {
        if (npc.state === 'seated' || npc.state === 'boarding') {
          // Reset for next train cycle
          npc.state = 'waiting';
          npc.targetX = -4.5;
          npc.targetZ = npc.assignedDoorZ;
        }
      }

      // Movement step
      const dx = npc.targetX - npc.currentX;
      const dz = npc.targetZ - npc.currentZ;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.1) {
        const step = Math.min(dist, npc.speed * delta);
        npc.currentX += (dx / dist) * step;
        npc.currentZ += (dz / dist) * step;
        npc.group.position.x = npc.currentX;
        npc.group.position.z = npc.currentZ;

        // Face movement direction
        npc.group.rotation.y = Math.atan2(dx, dz);

        // Walking limb swing animation
        npc.walkCycle += delta * 8;
        npc.leftLeg.rotation.x = Math.sin(npc.walkCycle) * 0.5;
        npc.rightLeg.rotation.x = -Math.sin(npc.walkCycle) * 0.5;
        npc.leftArm.rotation.x = -Math.sin(npc.walkCycle) * 0.4;
        npc.rightArm.rotation.x = Math.sin(npc.walkCycle) * 0.4;
      } else {
        // Arrived at intermediate target
        if (npc.state === 'boarding') {
          // Now walk to assigned seat inside the carriage
          npc.targetX = npc.assignedSeatOffset.x;
          npc.targetZ = npc.assignedSeatOffset.z;
          npc.state = 'seated';
        } else {
          // Idle stance
          npc.leftLeg.rotation.x = 0;
          npc.rightLeg.rotation.x = 0;
          npc.leftArm.rotation.x = 0;
          npc.rightArm.rotation.x = 0;
        }
      }
    });
  }

  function getCollisionBoxes(): StationCollisionBox[] {
    // Generate live collision boxes around each NPC for player physics
    return npcs.map((npc) => ({
      minX: npc.currentX - 0.4,
      maxX: npc.currentX + 0.4,
      minY: npc.group.position.y,
      maxY: npc.group.position.y + 1.8,
      minZ: npc.currentZ - 0.4,
      maxZ: npc.currentZ + 0.4,
    }));
  }

  return {
    group: systemGroup,
    update,
    getCollisionBoxes,
  };
}
