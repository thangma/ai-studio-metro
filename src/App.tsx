/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createStationMaterials } from './world/materials';
import { buildMetroStation } from './world/metroStationBuilder';
import { buildJourneyExtension } from './world/journeyExtensionBuilder';
import { createAlstomMetropolisTrain, AlstomTrainController } from './world/alstomTrain';
import { createPassengerNPCSystem, NPCSystem } from './world/passengerNPCs';
import { createFPSController, FPSPlayerController } from './player/fpsController';
import { createAutoTourController, AutoTourController } from './world/autoTourController';
import { HUD } from './components/HUD';
import { BlueprintOverlay } from './components/BlueprintOverlay';
import { sound } from './audio/soundEngine';
import { CameraMode, TrainState } from './types';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);

  // UI state
  const [currentElevation, setCurrentElevation] = useState<string>('±0.000m');
  const [currentZone, setCurrentZone] = useState<string>('VỈA HÈ / STREET LEVEL');
  const [milestoneIndex, setMilestoneIndex] = useState<number>(0);
  const [cameraMode, setCameraMode] = useState<CameraMode>('fps');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFlashlightOn, setIsFlashlightOn] = useState<boolean>(false);
  const [isBlueprintOpen, setIsBlueprintOpen] = useState<boolean>(false);
  const [trainState, setTrainState] = useState<TrainState>('distant');
  const [doorOpenRatio, setDoorOpenRatio] = useState<number>(0);
  const [isPlayerSeated, setIsPlayerSeated] = useState<boolean>(false);

  // References to running controllers
  const fpsRef = useRef<FPSPlayerController | null>(null);
  const trainRef = useRef<AlstomTrainController | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const orbitCameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoTourRef = useRef<AutoTourController | null>(null);

  const handleCameraModeChange = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    if (mode === 'cinematic') {
      autoTourRef.current?.reset();
    }
  }, []);

  const handleTeleport = useCallback((zone: string) => {
    if (!fpsRef.current) return;
    const currentTrainZ = trainRef.current?.getTrainZ() || 0;
    switch (zone) {
      case 'street':
        fpsRef.current.teleportTo(-21, 0.6, -90, Math.PI); // Facing entrance pavilion & stairs
        break;
      case 'concourse':
        fpsRef.current.teleportTo(-8, -10.0, -45, Math.PI); // Facing ticket gates & void
        break;
      case 'void':
        fpsRef.current.teleportTo(0, -10.0, -35, Math.PI); // Overlooking void & central escalators
        break;
      case 'platform':
        fpsRef.current.teleportTo(0, -16.75, -5, Math.PI); // Island platform
        break;
      case 'train':
        fpsRef.current.teleportTo(-10.5, -16.75, currentTrainZ, Math.PI); // Inside train aisle
        break;
      case 'scenic':
        // Teleport inside train and sit at window seat looking out at nature
        trainRef.current?.startScenicJourney();
        fpsRef.current.setSeated(true, currentTrainZ);
        setIsPlayerSeated(true);
        break;
      case 'caugiay':
        fpsRef.current.teleportTo(0, -16.75, 365, 0); // Ga Cầu Giấy island platform
        break;
      case 'store':
        fpsRef.current.teleportTo(8.0, -10.0, 448, 0); // Inside Metro Mart convenience store
        break;
      case 'street2':
        fpsRef.current.teleportTo(0, 0.15, 518, 0); // Street level at Đường Cầu Giấy
        break;
    }
  }, []);

  const handleToggleSeat = useCallback(() => {
    if (!fpsRef.current) return;
    const currentTrainZ = trainRef.current?.getTrainZ() || 0;
    fpsRef.current.toggleSitDown(currentTrainZ);
    setIsPlayerSeated(fpsRef.current.isPlayerSeated());
  }, []);

  const handleStartScenicJourney = useCallback(() => {
    trainRef.current?.startScenicJourney();
  }, []);

  const handleTriggerTrain = useCallback(() => {
    trainRef.current?.triggerArrival();
  }, []);

  const handleToggleDoors = useCallback(() => {
    trainRef.current?.toggleDoors();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !sound.isSoundMuted();
    sound.setMuted(nextMuted);
    setIsMuted(nextMuted);
  }, []);

  const handleToggleFlashlight = useCallback(() => {
    fpsRef.current?.toggleFlashlight();
    setIsFlashlightOn(fpsRef.current?.isFlashlightOn() || false);
  }, []);

  const handleLockPointer = useCallback(() => {
    const canvas = canvasMountRef.current?.querySelector('canvas');
    if (canvas) {
      sound.init();
      canvas.requestPointerLock?.();
    }
  }, []);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 1. Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    // Cap pixel ratio to 1.5 to maintain crisp lines while preventing 4x pixel shading load on high-DPI displays
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;

    container.appendChild(renderer.domElement);

    // 2. Scene Setup
    const scene = new THREE.Scene();
    const sceneBg = new THREE.Color('#94b5cd'); // Daylight horizon blue
    scene.background = sceneBg;
    const sceneFog = new THREE.FogExp2('#94b5cd', 0.0065); // Atmospheric depth fog
    scene.fog = sceneFog;

    // RoomEnvironment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3. Dynamic Studio & Outdoor Lighting Rig
    // Outdoor Sunlight (Directional Light with shadow caster)
    const sunLight = new THREE.DirectionalLight('#fff4e0', 2.8);
    sunLight.position.set(45, 80, -50);
    sunLight.castShadow = !isSoftwareGl;
    if (sunLight.castShadow) {
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 180;
      sunLight.shadow.camera.left = -60;
      sunLight.shadow.camera.right = 60;
      sunLight.shadow.camera.top = 60;
      sunLight.shadow.camera.bottom = -60;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    // Sky & Ground Ambient fill
    const hemiLight = new THREE.HemisphereLight('#cbe5f7', '#42484e', 0.85);
    scene.add(hemiLight);

    // 4. Materials & Station Build
    const materials = createStationMaterials(renderer);
    const station = buildMetroStation(materials);
    scene.add(station.group);

    // Journey Extension (Scenic Nature Valley, Ga Cầu Giấy, Metro Mart 24/7, Street Exit)
    const journey = buildJourneyExtension(materials);
    scene.add(journey.group);

    const allStaticColliders = [...station.collisionBoxes, ...journey.collisionBoxes];
    const allRamps = [...station.ramps, ...journey.ramps];

    // 5. Alstom Metropolis 5-Car Metro Train
    const train = createAlstomMetropolisTrain(materials);
    scene.add(train.group);
    trainRef.current = train;

    // 6. Passenger NPCs
    const npcs = createPassengerNPCSystem();
    scene.add(npcs.group);

    // 7. FPS Player Controller
    const fpsController = createFPSController(renderer.domElement);
    scene.add(fpsController.camera);
    scene.add(fpsController.flashlight);
    scene.add(fpsController.flashlight.target);
    fpsRef.current = fpsController;
    cameraRef.current = fpsController.camera;

    // Orbit Camera for Drone view & Cinematic Tour (90 FOV standard)
    const orbitCamera = new THREE.PerspectiveCamera(90, container.clientWidth / container.clientHeight, 0.1, 500);
    orbitCamera.position.set(35, 25, -60);
    const orbitControls = new OrbitControls(orbitCamera, renderer.domElement);
    orbitControls.enableDamping = !isSoftwareGl;
    orbitControls.dampingFactor = 0.05;
    orbitControls.target.set(-20, -5, -45);
    orbitControlsRef.current = orbitControls;
    orbitCameraRef.current = orbitCamera;

    // Auto Tour Walkthrough Controller
    const autoTour = createAutoTourController();
    autoTourRef.current = autoTour;
    (window as any).__autoTour = autoTour;
    (window as any).__setCameraMode = (m: CameraMode) => handleCameraModeChange(m);

    // Pre-warm shaders
    if (!isSoftwareGl) {
      renderer.compile(scene, fpsController.camera);
    }

    // 8. Animation & Game Loop
    let animationFrameId = 0;
    const clock = new THREE.Clock();

    // Cache last state values to prevent unnecessary React re-renders every single frame
    let lastElevation = '';
    let lastZone = '';
    let lastMilestone = -1;
    let lastTrainState: TrainState | null = null;
    let lastDoorRatio = -1;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          animationFrameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          animationFrameId = window.setTimeout(cb, 80);
        }
      };
      animationFrameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      const playerPos = fpsController.getPosition();

      // 1. Update Train Kinematics
      train.update(delta, playerPos.x, playerPos.z);
      const currentTrainState = train.getState();
      const currentDoorRatio = train.getDoorOpenRatio();

      // 2. Synchronize Platform Screen Doors (PSD) with train doors at both stations!
      const psdSlide = currentDoorRatio * 1.0;
      station.psdDoorsLeft.forEach((d) => {
        d.leftDoor.position.z = -0.6 - psdSlide;
        d.rightDoor.position.z = 0.6 + psdSlide;
      });

      // Synchronize Ga Cầu Giấy PSD when train is at next station
      if (train.getTrainZ() > 300) {
        journey.psdDoorsNextStation.forEach((d) => {
          d.leftDoor.position.z = d.z - 0.6 - psdSlide;
          d.rightDoor.position.z = d.z + 0.6 + psdSlide;
        });
      }

      // 3. Update Passenger NPCs
      npcs.update(delta, currentTrainState, currentDoorRatio);

      // 4. Update FPS Player Controller (Movement & Collisions)
      const isInsideTrain = train.isPlayerInsideTrain(playerPos.x, playerPos.y, playerPos.z);
      const npcColliders = npcs.getCollisionBoxes();
      fpsController.update(
        delta,
        allStaticColliders,
        npcColliders,
        allRamps,
        currentDoorRatio,
        train.getTrainZ(),
        train.getTrainSpeed(),
        isInsideTrain
      );

      setIsPlayerSeated(fpsController.isPlayerSeated());

      // 5. Dynamic Lighting Transition
      // When in the scenic nature valley (Z between 65m and 310m) or outdoors on street level,
      // enjoy sunny blue sky and daylight fog!
      const isOutdoorNature = playerPos.z >= 65 && playerPos.z <= 310;
      const isOutdoorStreet = playerPos.y >= -0.5 || playerPos.z >= 495;

      if (isOutdoorNature || isOutdoorStreet) {
        sceneFog.color.set('#94b5cd');
        sceneBg.set('#94b5cd');
        sunLight.intensity = 2.8;
      } else {
        // Underground in Ga Trung Tâm or Ga Cầu Giấy Concourse
        const underRatio = Math.max(0, Math.min(1, (-playerPos.y) / 10));
        const skyR = THREE.MathUtils.lerp(0.58, 0.08, underRatio);
        const skyG = THREE.MathUtils.lerp(0.71, 0.09, underRatio);
        const skyB = THREE.MathUtils.lerp(0.80, 0.12, underRatio);
        sceneFog.color.setRGB(skyR, skyG, skyB);
        if (playerPos.y < -2) {
          sceneBg.setRGB(skyR, skyG, skyB);
        } else {
          sceneBg.set('#94b5cd');
        }
        sunLight.intensity = Math.max(0.6, 2.8 * (1 - underRatio));
      }

      // 6. Camera Selection & Rendering
      let activeCam: THREE.PerspectiveCamera = fpsController.camera;
      let newElevation = '';
      let newZone = '';
      let newMilestone = 0;

      if (cameraMode === 'orbit') {
        orbitControls.update();
        activeCam = orbitCamera;
        newElevation = fpsController.getElevationText();
        newZone = fpsController.getZoneName();
        newMilestone = fpsController.getActiveMilestoneIndex();
      } else if (cameraMode === 'cinematic') {
        const tour = autoTour.update(delta, train);
        orbitCamera.position.copy(tour.position);
        orbitCamera.lookAt(tour.target);
        activeCam = orbitCamera;

        // Keep player position in sync so switching back to FPS is seamless
        fpsController.teleportTo(tour.position.x, tour.position.y - 1.7, tour.position.z);

        newElevation = tour.elevation;
        newZone = tour.zone;
        newMilestone = tour.milestoneIdx;
      } else {
        activeCam = fpsController.camera;
        newElevation = fpsController.getElevationText();
        newZone = fpsController.getZoneName();
        newMilestone = fpsController.getActiveMilestoneIndex();
      }

      // Only update React state if the HUD text or milestone actually changed
      if (newElevation !== lastElevation) {
        lastElevation = newElevation;
        setCurrentElevation(newElevation);
      }
      if (newZone !== lastZone) {
        lastZone = newZone;
        setCurrentZone(newZone);
      }
      if (newMilestone !== lastMilestone) {
        lastMilestone = newMilestone;
        setMilestoneIndex(newMilestone);
      }

      renderer.render(scene, activeCam);

      // Only update train UI state if state changed or door ratio shifted significantly
      if (currentTrainState !== lastTrainState) {
        lastTrainState = currentTrainState;
        setTrainState(currentTrainState);
      }
      const roundedDoorRatio = Math.round(currentDoorRatio * 100) / 100;
      if (roundedDoorRatio !== lastDoorRatio) {
        lastDoorRatio = roundedDoorRatio;
        setDoorOpenRatio(roundedDoorRatio);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    tick();

    // 9. Resize Handling
    const handleResize = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      fpsController.camera.aspect = width / height;
      fpsController.camera.updateProjectionMatrix();
      orbitCamera.aspect = width / height;
      orbitCamera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Keyboard shortcuts (M for Blueprints)
    const handleKeyShortcut = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        setIsBlueprintOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKeyShortcut);

    // 10. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyShortcut);
      fpsController.dispose();
      orbitControls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, [cameraMode]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black font-sans text-white select-none">
      {/* 3D WebGL Canvas Container */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full cursor-crosshair" />

      {/* Ergonomic Collapsible HUD */}
      <HUD
        currentElevation={currentElevation}
        currentZone={currentZone}
        milestoneIndex={milestoneIndex}
        cameraMode={cameraMode}
        onCameraModeChange={handleCameraModeChange}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isFlashlightOn={isFlashlightOn}
        onToggleFlashlight={handleToggleFlashlight}
        onOpenBlueprints={() => setIsBlueprintOpen(true)}
        onTeleport={handleTeleport}
        trainState={trainState}
        doorOpenRatio={doorOpenRatio}
        onTriggerTrain={handleTriggerTrain}
        onToggleDoors={handleToggleDoors}
        onLockPointer={handleLockPointer}
        isPlayerSeated={isPlayerSeated}
        onToggleSeat={handleToggleSeat}
        onStartScenicJourney={handleStartScenicJourney}
      />

      {/* Interactive Blueprint Drawer (Images 0 to 6) */}
      <BlueprintOverlay
        isOpen={isBlueprintOpen}
        onClose={() => setIsBlueprintOpen(false)}
        currentElevation={currentElevation}
        currentZone={currentZone}
        onTeleport={handleTeleport}
      />
    </div>
  );
}
