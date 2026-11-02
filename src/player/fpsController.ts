import * as THREE from 'three';
import { StationCollisionBox, StationRamp } from '../world/metroStationBuilder';
import { sound } from '../audio/soundEngine';

export interface FPSPlayerController {
  camera: THREE.PerspectiveCamera;
  flashlight: THREE.SpotLight;
  update: (
    delta: number,
    staticColliders: StationCollisionBox[],
    npcColliders: StationCollisionBox[],
    ramps: StationRamp[],
    doorOpenRatio: number,
    trainZ?: number,
    trainSpeed?: number,
    isInsideTrain?: boolean
  ) => void;
  teleportTo: (x: number, y: number, z: number, yaw?: number) => void;
  getPosition: () => THREE.Vector3;
  getYawPitch: () => { yaw: number; pitch: number };
  getElevationText: () => string;
  getZoneName: () => string;
  getActiveMilestoneIndex: () => number;
  toggleFlashlight: () => void;
  isFlashlightOn: () => boolean;
  isPlayerSeated: () => boolean;
  toggleSitDown: (trainZ?: number) => void;
  setSeated: (val: boolean, trainZ?: number) => void;
  dispose: () => void;
}

export function createFPSController(domElement: HTMLElement): FPSPlayerController {
  // 90 FOV as specified in prompt
  const camera = new THREE.PerspectiveCamera(90, window.innerWidth / window.innerHeight, 0.1, 400);

  // Player position & physics state
  const position = new THREE.Vector3(-21, 0.6, -90); // Spawn near street entrance pavilion facing pavilion
  const velocity = new THREE.Vector3();
  let yaw = Math.PI; // Facing south (+Z) towards entrance pavilion
  let pitch = 0;
  let isGrounded = true;
  let isCrouching = false;
  let isSprinting = false;
  let flashlightOn = false;

  const EYE_HEIGHT = 1.7;
  const CROUCH_HEIGHT = 1.1;
  const PLAYER_RADIUS = 0.35;
  const GRAVITY = -24.0;
  const WALK_SPEED = 4.6;
  const SPRINT_SPEED = 7.8;
  const CROUCH_SPEED = 2.4;
  const JUMP_VELOCITY = 7.2;

  // Flashlight attached to camera
  const flashlight = new THREE.SpotLight(0xfffaed, 0, 35, Math.PI / 5, 0.3, 1.2);
  flashlight.castShadow = false;

  // Key tracking
  const keys: Record<string, boolean> = {};

  const onKeyDown = (e: KeyboardEvent) => {
    sound.init(); // User gesture initializes Web Audio
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
    if (e.code === 'KeyF') {
      flashlightOn = !flashlightOn;
      flashlight.intensity = flashlightOn ? 3.5 : 0;
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = false;
  };

  // Mouse look
  let isPointerLocked = false;
  let isDragging = false;
  let prevMouseX = 0;
  let prevMouseY = 0;

  const onPointerLockChange = () => {
    isPointerLocked = document.pointerLockElement === domElement;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (isPointerLocked) {
      const sensitivity = 0.0022;
      yaw -= e.movementX * sensitivity;
      pitch -= e.movementY * sensitivity;
      pitch = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, pitch));
    } else if (isDragging) {
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      const sensitivity = 0.0035;
      yaw -= deltaX * sensitivity;
      pitch -= deltaY * sensitivity;
      pitch = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, pitch));
    }
  };

  const onMouseDown = (e: MouseEvent) => {
    sound.init();
    if (e.button === 0) {
      if (!isPointerLocked) {
        isDragging = true;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    }
  };

  const onMouseUp = () => {
    isDragging = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  // Footstep sound cadence
  let footstepTimer = 0;
  let passedTurnstilesBeeped = false;
  let enteredConvenienceStoreChimed = false;

  // Seated state inside train
  let isSeated = false;
  let seatedRelativeZ = 2.5;

  function toggleSitDown(currentTrainZ = 0) {
    if (isSeated) {
      // Stand up into the aisle
      isSeated = false;
      position.x = -10.5;
      position.y = -16.75;
      position.z = currentTrainZ + seatedRelativeZ;
      camera.position.set(position.x, position.y + EYE_HEIGHT, position.z);
    } else {
      // Sit down at panoramic window seat
      isSeated = true;
      position.x = -11.45;
      position.y = -16.75;
      position.z = currentTrainZ + seatedRelativeZ;
      yaw = Math.PI / 2; // Look west directly out the panoramic nature window!
      pitch = 0.05;
      camera.position.set(position.x, position.y + 1.15, position.z);
    }
  }

  function setSeated(val: boolean, currentTrainZ = 0) {
    if (isSeated === val) return;
    if (val) {
      isSeated = true;
      position.x = -11.45;
      position.y = -16.75;
      position.z = currentTrainZ + seatedRelativeZ;
      yaw = Math.PI / 2; // Facing the west window
      pitch = 0.05;
      camera.position.set(position.x, position.y + 1.15, position.z);
    } else {
      isSeated = false;
      position.x = -10.5;
      position.y = -16.75;
      position.z = currentTrainZ + seatedRelativeZ;
      camera.position.set(position.x, position.y + EYE_HEIGHT, position.z);
    }
  }

  // Elevation calculation helper
  function getGroundHeightAt(x: number, z: number, currentY: number, ramps: StationRamp[]): number {
    // 1. Check if inside any slope ramps (entrance stairs, central escalators, or next station ramps)
    for (const ramp of ramps) {
      if (x >= ramp.minX && x <= ramp.maxX && z >= ramp.minZ && z <= ramp.maxZ) {
        const ratio = (z - ramp.minZ) / (ramp.maxZ - ramp.minZ);
        return ramp.startY + ratio * (ramp.endY - ramp.startY);
      }
    }

    // 2. Street Level of Ga Cầu Giấy (Z >= 495)
    if (z >= 495) {
      return 0.3; // Sidewalk top surface
    }

    // 3. Concourse Level of Ga Cầu Giấy & Metro Mart (Z between 415 and 498)
    if (z >= 415 && z < 498) {
      return -10.0;
    }

    // 4. Platform Level of Ga Cầu Giấy (Z between 310 and 415)
    if (z >= 310 && z < 415) {
      if (Math.abs(x) <= 7.43) return -16.75;
      if (x >= -12.0 && x <= -9.0) return -16.75; // Inside train at next station
      return -19.5; // Track pit
    }

    // 5. Initial Station Street Level (Z outside station entrance stairs, Y near 0)
    if (currentY > -4.0 && z < 100) {
      // Podium at entrance pavilion
      if (x >= -26 && x <= -16 && z >= -92 && z <= -74) {
        return 0.6;
      }
      return 0.15; // Sidewalk
    }

    // 6. Initial Station Concourse Level (-10.000m)
    if (currentY <= -4.0 && currentY > -13.5 && z < 100) {
      // Over central void opening (-35m to +60m, X -6.43m to +6.43m)
      if (z > -35 && z < 60 && Math.abs(x) < 6.43) {
        return -16.75;
      }
      return -10.0;
    }

    // 7. Initial Station Platform Level (-16.750m) vs Track bed (-19.500m)
    if (currentY <= -13.5) {
      // Island platform
      if (Math.abs(x) <= 7.43 && Math.abs(z) <= 55) {
        return -16.75;
      }
      // Inside train carriage (X from -12m to -9m)
      if (x >= -12.0 && x <= -9.0) {
        return -16.75;
      }
      return -19.5;
    }

    return 0.15;
  }

  // AABB collision check
  function checkCollision(px: number, py: number, pz: number, colliders: StationCollisionBox[]): boolean {
    for (const box of colliders) {
      if (
        px + PLAYER_RADIUS > box.minX &&
        px - PLAYER_RADIUS < box.maxX &&
        pz + PLAYER_RADIUS > box.minZ &&
        pz - PLAYER_RADIUS < box.maxZ &&
        py + 0.2 < box.maxY &&
        py + 1.8 > box.minY
      ) {
        return true;
      }
    }
    return false;
  }

  function update(
    delta: number,
    staticColliders: StationCollisionBox[],
    npcColliders: StationCollisionBox[],
    ramps: StationRamp[],
    doorOpenRatio: number,
    trainZ = 0,
    trainSpeed = 0,
    isInsideTrain = false
  ) {
    const dt = Math.min(delta, 0.05);

    // [E] key toggle to sit down / stand up when near or inside the train
    if (keys['KeyE']) {
      keys['KeyE'] = false; // consume key
      if (isInsideTrain || isSeated || (Math.abs(position.x - -10.5) < 3.0 && Math.abs(position.z - trainZ) < 45)) {
        toggleSitDown(trainZ);
      }
    }

    // If seated: player is locked into the window seat and enjoys the scenic view!
    if (isSeated) {
      position.x = -11.45;
      position.y = -16.75;
      position.z = trainZ + seatedRelativeZ;
      velocity.set(0, 0, 0);

      // Camera positioned at window seat eye level (~1.15m above floor)
      // Slight gentle train sway vibration during movement
      const sway = Math.abs(trainSpeed) > 1 ? Math.sin(Date.now() * 0.008) * 0.015 : 0;
      camera.position.set(position.x, position.y + 1.15 + sway, position.z);

      // Camera rotation
      const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      // Flashlight follows camera
      flashlight.position.copy(camera.position);
      const lightDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      flashlight.target.position.copy(camera.position).add(lightDir.multiplyScalar(10));
      return;
    }

    // If inside train and train is moving, carry player along with train
    if (isInsideTrain && Math.abs(trainSpeed) > 0.1) {
      position.z += trainSpeed * dt;
    }

    isSprinting = !!(keys['ShiftLeft'] || keys['ShiftRight']);
    isCrouching = !!(keys['KeyC'] || keys['ControlLeft'] || keys['ControlRight']);

    let currentSpeed = WALK_SPEED;
    if (isSprinting && !isCrouching) currentSpeed = SPRINT_SPEED;
    if (isCrouching) currentSpeed = CROUCH_SPEED;

    // Optional keyboard view turning (Q / Delete / PageDown)
    if (keys['KeyQ'] || keys['Delete']) {
      yaw += 2.2 * dt;
    }
    if (keys['PageDown']) {
      yaw -= 2.2 * dt;
    }

    // Movement direction vector (WASD + Arrow Keys like Counter-Strike)
    const isForward = !!(keys['KeyW'] || keys['ArrowUp']);
    const isBackward = !!(keys['KeyS'] || keys['ArrowDown']);
    const isStrafeLeft = !!(keys['KeyA'] || keys['ArrowLeft']);
    const isStrafeRight = !!(keys['KeyD'] || keys['ArrowRight']);

    const moveZ = (isForward ? 1 : 0) - (isBackward ? 1 : 0);
    const moveX = (isStrafeRight ? 1 : 0) - (isStrafeLeft ? 1 : 0);

    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    const wishDir = new THREE.Vector3();
    wishDir.addScaledVector(forward, moveZ);
    wishDir.addScaledVector(right, moveX);

    if (wishDir.lengthSq() > 0.001) {
      wishDir.normalize();
    }

    // Horizontal velocity
    velocity.x = wishDir.x * currentSpeed;
    velocity.z = wishDir.z * currentSpeed;

    // Jump (Space or Numpad0 or Insert)
    if ((keys['Space'] || keys['Numpad0'] || keys['Insert']) && isGrounded) {
      velocity.y = JUMP_VELOCITY;
      isGrounded = false;
    }

    // Apply gravity
    velocity.y += GRAVITY * dt;

    // Combine all colliders
    const allColliders = [...staticColliders, ...npcColliders];

    // If PSD doors are open, allow passage into train
    const activeColliders = doorOpenRatio > 0.65
      ? allColliders.filter((b) => !(b.minX < -7.0 && b.maxX > -7.8))
      : allColliders;

    // Move along X with collision
    const nextX = position.x + velocity.x * dt;
    if (!checkCollision(nextX, position.y, position.z, activeColliders)) {
      position.x = nextX;
    } else {
      velocity.x = 0;
    }

    // Move along Z with collision
    const nextZ = position.z + velocity.z * dt;
    if (!checkCollision(position.x, position.y, nextZ, activeColliders)) {
      position.z = nextZ;
    } else {
      velocity.z = 0;
    }

    // Vertical physics & floor grounding
    position.y += velocity.y * dt;
    const groundY = getGroundHeightAt(position.x, position.z, position.y, ramps);

    if (position.y <= groundY) {
      position.y = groundY;
      velocity.y = 0;
      isGrounded = true;
    } else {
      isGrounded = false;
    }

    // Update Camera Transform
    const currentEyeHeight = isCrouching ? CROUCH_HEIGHT : EYE_HEIGHT;
    camera.position.set(position.x, position.y + currentEyeHeight, position.z);

    // Camera rotation using Euler angles
    const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

    // Update Flashlight
    flashlight.position.copy(camera.position);
    const lightDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    flashlight.target.position.copy(camera.position).add(lightDir.multiplyScalar(10));

    // Turnstile check-in beep milestone trigger
    if (position.y < -8 && position.y > -12 && position.z > -42 && position.z < -38 && !passedTurnstilesBeeped) {
      sound.playTurnstileBeep();
      passedTurnstilesBeeped = true;
    }

    // Convenience store entrance chime trigger
    if (position.x > 4.5 && position.x < 17.5 && position.z > 435 && position.z < 465 && position.y < -7.0 && !enteredConvenienceStoreChimed) {
      sound.playConvenienceStoreChime();
      enteredConvenienceStoreChimed = true;
    } else if (position.x < 4.0 || position.z < 430 || position.z > 470) {
      enteredConvenienceStoreChimed = false;
    }

    // Footstep audio when moving and grounded
    const moveDist = Math.hypot(velocity.x, velocity.z);
    if (moveDist > 0.4 && isGrounded) {
      footstepTimer += dt * (isSprinting ? 2.8 : 2.0);
      if (footstepTimer > 1.0) {
        footstepTimer = 0;
        let surface: 'concrete' | 'metal' | 'train' = 'concrete';
        if (position.x < -18 && position.z > -75 && position.z < -48) {
          surface = 'metal'; // Entrance stairs
        } else if (position.x >= -12 && position.x <= -9) {
          surface = 'train'; // Train cabin floor
        }
        sound.playFootstep(surface);
      }
    }
  }

  function teleportTo(x: number, y: number, z: number, newYaw?: number) {
    isSeated = false;
    position.set(x, y, z);
    velocity.set(0, 0, 0);
    if (newYaw !== undefined) {
      yaw = newYaw;
      pitch = 0;
    }
    camera.position.set(x, y + EYE_HEIGHT, z);
  }

  function getZoneName(): string {
    if (isSeated) {
      if (position.z > 65 && position.z < 300) {
        return 'TÀU ĐANG CHẠY QUA THUNG LŨNG THIÊN NHIÊN (NGỒI CẠNH CỬA SỔ)';
      }
      return 'BÊN TRONG TÀU (GHẾ NGỒI CỬA SỔ)';
    }
    // Ga Cầu Giấy sections
    if (position.z >= 495) {
      return 'MẶT ĐẤT • ĐƯỜNG CẦU GIẤY (±0.000m)';
    }
    if (position.x >= 4.5 && position.x <= 17.5 && position.z >= 435 && position.z <= 465 && position.y < -7.0) {
      return 'CỬA HÀNG TIỆN ÍCH METRO MART 24/7';
    }
    if (position.z >= 415 && position.z < 498) {
      return 'GA CẦU GIẤY • TẦNG TRUNG CHUYỂN (-10.000m)';
    }
    if (position.z >= 310 && position.z < 415) {
      if (position.x <= -9.0 && position.x >= -12.0) {
        return 'BÊN TRONG TÀU ALSTOM (GA CẦU GIẤY)';
      }
      return 'GA CẦU GIẤY • SÀN KÈ GA (-16.750m)';
    }
    // Nature valley track
    if (position.z >= 65 && position.z < 310) {
      return 'CẦU CẠN ĐƯỜNG SẮT • THUNG LŨNG THIÊN NHIÊN';
    }
    // Initial station sections
    if (position.y >= 0.0) return 'VỈA HÈ / STREET LEVEL';
    if (position.y < 0.0 && position.y > -8.0) return 'CẦU THANG XUỐNG / ENTRANCE STAIRS';
    if (position.y <= -8.0 && position.y > -12.0) {
      if (position.z > -35 && position.z < 60 && Math.abs(position.x) < 7.5) {
        return 'THÔNG TẦNG / CENTRAL VOID';
      }
      return 'TẦNG TRUNG CHUYỂN / CONCOURSE';
    }
    if (position.y <= -12.0) {
      if (position.x <= -9.0 && position.x >= -12.0) {
        return 'BÊN TRONG TÀU ALSTOM / TRAIN CABIN';
      }
      return 'KÈ GA / ISLAND PLATFORM';
    }
    return 'GA TRUNG TÂM';
  }

  function getElevationText(): string {
    const yVal = position.y;
    if (yVal >= 0.5) return '+0.600m';
    if (yVal >= -0.1) return '±0.000m';
    if (yVal <= -16.5) return '-16.750m';
    if (yVal <= -9.5 && yVal > -11) return '-10.000m';
    return `${yVal.toFixed(2)}m`;
  }

  function getActiveMilestoneIndex(): number {
    if (position.z >= 495) return 9; // Street Level Ga Cầu Giấy
    if (position.x >= 4.5 && position.x <= 17.5 && position.z >= 435 && position.z <= 465) return 8; // Metro Mart
    if (position.z >= 415) return 8; // Concourse Ga Cầu Giấy
    if (position.z >= 310) return 7; // Ga Cầu Giấy Platform
    if (isSeated || (position.z > 65 && position.z < 310)) return 6; // Scenic Nature Journey
    if (position.x <= -9.0 && position.x >= -12.0 && position.y <= -16.0) return 5; // Inside train
    if (position.y <= -16.0) return 4; // On platform
    if (position.y <= -9.0 && position.z > -35) return 3; // Void overlook & central escalator
    if (position.y <= -9.0 && position.z > -40) return 2; // Passed turnstiles
    if (position.y <= -4.0) return 1; // Down stairs
    return 0; // Street level
  }

  function dispose() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
  }

  return {
    camera,
    flashlight,
    update,
    teleportTo,
    getPosition: () => position.clone(),
    getYawPitch: () => ({ yaw, pitch }),
    getElevationText,
    getZoneName,
    getActiveMilestoneIndex,
    toggleFlashlight: () => {
      flashlightOn = !flashlightOn;
      flashlight.intensity = flashlightOn ? 3.5 : 0;
    },
    isFlashlightOn: () => flashlightOn,
    isPlayerSeated: () => isSeated,
    toggleSitDown,
    setSeated,
    dispose,
  };
}
