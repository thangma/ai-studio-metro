import * as THREE from 'three';
import {
  createFloorTileTexture,
  createTactileTexture,
  createConcreteWallTexture,
  createAsphaltTexture,
  createPSDDoorTexture,
  createCeilingLEDTexture,
  createTrainLiveryTexture,
  createDestinationDisplayTexture,
  createStairTreadTexture,
  createEscalatorStepTexture,
  createMetroMapPosterTexture,
  createConvenienceStoreSignTexture,
  createSnackShelfTexture,
  createDrinkCoolerTexture,
} from './textures';

export interface StationMaterials {
  floor: THREE.MeshStandardMaterial;
  platformFloor: THREE.MeshStandardMaterial;
  tactilePaving: THREE.MeshStandardMaterial;
  concreteWall: THREE.MeshStandardMaterial;
  structuralColumn: THREE.MeshStandardMaterial;
  steelStructure: THREE.MeshStandardMaterial;
  glassBalustrade: THREE.MeshPhysicalMaterial;
  glassPSD: THREE.MeshPhysicalMaterial;
  ceilingLED: THREE.MeshStandardMaterial;
  ceilingDark: THREE.MeshStandardMaterial;
  trackBallast: THREE.MeshStandardMaterial;
  railSteel: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  streetCurb: THREE.MeshStandardMaterial;
  escalatorTreads: THREE.MeshStandardMaterial;
  escalatorHandrail: THREE.MeshStandardMaterial;
  stairTread: THREE.MeshStandardMaterial;
  escalatorStep: THREE.MeshStandardMaterial;
  mapPoster: THREE.MeshStandardMaterial;
  turnstileMetal: THREE.MeshStandardMaterial;
  turnstileGlassGate: THREE.MeshPhysicalMaterial;
  ledIndicatorGreen: THREE.MeshStandardMaterial;
  ledIndicatorRed: THREE.MeshStandardMaterial;
  trainLivery: THREE.MeshStandardMaterial;
  trainHeadlightEmissive: THREE.MeshBasicMaterial;
  trainInteriorWall: THREE.MeshStandardMaterial;
  trainSeat: THREE.MeshStandardMaterial;
  trainFloor: THREE.MeshStandardMaterial;
  trainWindowGlass: THREE.MeshPhysicalMaterial;
  trainDestinationScreen: THREE.MeshStandardMaterial;
  // Journey extension: nature, convenience store & next station
  convenienceSign: THREE.MeshStandardMaterial;
  snackShelf: THREE.MeshStandardMaterial;
  drinkCooler: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  mountainRock: THREE.MeshStandardMaterial;
  foliageGreen: THREE.MeshStandardMaterial;
  pineFoliage: THREE.MeshStandardMaterial;
  woodTrunk: THREE.MeshStandardMaterial;
  cloudWhite: THREE.MeshStandardMaterial;
}

export function createStationMaterials(renderer: THREE.WebGLRenderer): StationMaterials {
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  const floorTex = createFloorTileTexture();
  floorTex.anisotropy = maxAnisotropy;

  const tactileTex = createTactileTexture();
  tactileTex.anisotropy = maxAnisotropy;

  const concreteTex = createConcreteWallTexture();
  concreteTex.anisotropy = maxAnisotropy;

  const asphaltTex = createAsphaltTexture();
  asphaltTex.anisotropy = maxAnisotropy;

  const psdTex = createPSDDoorTexture();
  psdTex.anisotropy = maxAnisotropy;

  const ceilingTex = createCeilingLEDTexture();
  ceilingTex.anisotropy = maxAnisotropy;

  const trainLiveryTex = createTrainLiveryTexture();
  trainLiveryTex.anisotropy = maxAnisotropy;

  const destinationTex = createDestinationDisplayTexture('GA TRUNG TÂM / LINE 3');
  destinationTex.anisotropy = maxAnisotropy;

  // Materials
  const floor = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.28,
    metalness: 0.1,
  });

  const platformFloor = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.32,
    metalness: 0.08,
  });

  const tactilePaving = new THREE.MeshStandardMaterial({
    map: tactileTex,
    roughness: 0.5,
    metalness: 0.05,
  });

  const concreteWall = new THREE.MeshStandardMaterial({
    map: concreteTex,
    roughness: 0.85,
    metalness: 0.05,
  });

  const structuralColumn = new THREE.MeshStandardMaterial({
    color: '#d6d9dc',
    roughness: 0.25,
    metalness: 0.8,
  });

  const steelStructure = new THREE.MeshStandardMaterial({
    color: '#3a4047',
    roughness: 0.4,
    metalness: 0.7,
  });

  const glassBalustrade = new THREE.MeshPhysicalMaterial({
    color: '#d4ebf2',
    transparent: true,
    opacity: 0.4,
    roughness: 0.1,
    metalness: 0.15,
    transmission: 0.6,
    ior: 1.5,
    depthWrite: false,
  });

  const glassPSD = new THREE.MeshPhysicalMaterial({
    map: psdTex,
    transparent: true,
    opacity: 0.75,
    roughness: 0.15,
    metalness: 0.2,
    depthWrite: false,
  });

  const ceilingLED = new THREE.MeshStandardMaterial({
    map: ceilingTex,
    roughness: 0.4,
    metalness: 0.2,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.7,
  });

  const ceilingDark = new THREE.MeshStandardMaterial({
    color: '#181a1d',
    roughness: 0.9,
    metalness: 0.1,
  });

  const trackBallast = new THREE.MeshStandardMaterial({
    color: '#2d2d30',
    roughness: 0.95,
    metalness: 0.1,
  });

  const railSteel = new THREE.MeshStandardMaterial({
    color: '#a3a8ad',
    roughness: 0.15,
    metalness: 0.95,
  });

  const asphalt = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.88,
    metalness: 0.1,
  });

  const sidewalk = new THREE.MeshStandardMaterial({
    color: '#b0ada8',
    roughness: 0.75,
    metalness: 0.05,
  });

  const streetCurb = new THREE.MeshStandardMaterial({
    color: '#8c8882',
    roughness: 0.7,
    metalness: 0.1,
  });

  const escalatorTreads = new THREE.MeshStandardMaterial({
    color: '#474b50',
    roughness: 0.35,
    metalness: 0.85,
  });

  const escalatorHandrail = new THREE.MeshStandardMaterial({
    color: '#1a1a1a',
    roughness: 0.3,
    metalness: 0.2,
  });

  const turnstileMetal = new THREE.MeshStandardMaterial({
    color: '#c9ccd0',
    roughness: 0.2,
    metalness: 0.9,
  });

  const turnstileGlassGate = new THREE.MeshPhysicalMaterial({
    color: '#00d084',
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
    metalness: 0.1,
  });

  const ledIndicatorGreen = new THREE.MeshStandardMaterial({
    color: '#00ff88',
    emissive: new THREE.Color('#00ff88'),
    emissiveIntensity: 1.5,
  });

  const ledIndicatorRed = new THREE.MeshStandardMaterial({
    color: '#ff2244',
    emissive: new THREE.Color('#ff2244'),
    emissiveIntensity: 1.5,
  });

  const trainLivery = new THREE.MeshStandardMaterial({
    map: trainLiveryTex,
    roughness: 0.3,
    metalness: 0.65,
  });

  const trainHeadlightEmissive = new THREE.MeshBasicMaterial({
    color: '#fff9e6',
  });

  const trainInteriorWall = new THREE.MeshStandardMaterial({
    color: '#f0f3f5',
    roughness: 0.4,
    metalness: 0.1,
  });

  const trainSeat = new THREE.MeshStandardMaterial({
    color: '#0072b2',
    roughness: 0.6,
    metalness: 0.05,
  });

  const trainFloor = new THREE.MeshStandardMaterial({
    color: '#34383c',
    roughness: 0.5,
    metalness: 0.1,
  });

  const trainWindowGlass = new THREE.MeshPhysicalMaterial({
    color: '#dff2f8',
    transparent: true,
    opacity: 0.16,
    roughness: 0.04,
    metalness: 0.05,
    transmission: 0.9,
    ior: 1.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const stairTreadTex = createStairTreadTexture();
  stairTreadTex.anisotropy = maxAnisotropy;

  const escalatorStepTex = createEscalatorStepTexture();
  escalatorStepTex.anisotropy = maxAnisotropy;

  const mapPosterTex = createMetroMapPosterTexture();
  mapPosterTex.anisotropy = maxAnisotropy;

  const stairTread = new THREE.MeshStandardMaterial({
    map: stairTreadTex,
    roughness: 0.35,
    metalness: 0.15,
  });

  const escalatorStep = new THREE.MeshStandardMaterial({
    map: escalatorStepTex,
    roughness: 0.3,
    metalness: 0.8,
  });

  const mapPoster = new THREE.MeshStandardMaterial({
    map: mapPosterTex,
    roughness: 0.2,
    metalness: 0.1,
  });

  const trainDestinationScreen = new THREE.MeshStandardMaterial({
    map: destinationTex,
    emissive: new THREE.Color('#ff9900'),
    emissiveIntensity: 1.2,
  });

  // Convenience Store & Nature Materials
  const convSignTex = createConvenienceStoreSignTexture();
  convSignTex.anisotropy = maxAnisotropy;
  const convenienceSign = new THREE.MeshStandardMaterial({
    map: convSignTex,
    emissive: new THREE.Color('#10b981'),
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });

  const snackShelfTex = createSnackShelfTexture();
  snackShelfTex.anisotropy = maxAnisotropy;
  const snackShelf = new THREE.MeshStandardMaterial({
    map: snackShelfTex,
    roughness: 0.45,
    metalness: 0.1,
  });

  const drinkCoolerTex = createDrinkCoolerTexture();
  drinkCoolerTex.anisotropy = maxAnisotropy;
  const drinkCooler = new THREE.MeshStandardMaterial({
    map: drinkCoolerTex,
    roughness: 0.1,
    metalness: 0.25,
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 0.4,
  });

  const water = new THREE.MeshStandardMaterial({
    color: '#0284c7',
    roughness: 0.08,
    metalness: 0.85,
    transparent: true,
    opacity: 0.88,
  });

  const grass = new THREE.MeshStandardMaterial({
    color: '#3f7c32',
    roughness: 0.9,
    metalness: 0.02,
  });

  const mountainRock = new THREE.MeshStandardMaterial({
    color: '#6b7280',
    roughness: 0.95,
    metalness: 0.05,
  });

  const foliageGreen = new THREE.MeshStandardMaterial({
    color: '#2e7d32',
    roughness: 0.8,
    metalness: 0.05,
  });

  const pineFoliage = new THREE.MeshStandardMaterial({
    color: '#1b4d24',
    roughness: 0.85,
    metalness: 0.02,
  });

  const woodTrunk = new THREE.MeshStandardMaterial({
    color: '#5c4033',
    roughness: 0.9,
    metalness: 0.05,
  });

  const cloudWhite = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.5,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });

  return {
    floor,
    platformFloor,
    tactilePaving,
    concreteWall,
    structuralColumn,
    steelStructure,
    glassBalustrade,
    glassPSD,
    ceilingLED,
    ceilingDark,
    trackBallast,
    railSteel,
    asphalt,
    sidewalk,
    streetCurb,
    escalatorTreads,
    escalatorHandrail,
    stairTread,
    escalatorStep,
    mapPoster,
    turnstileMetal,
    turnstileGlassGate,
    ledIndicatorGreen,
    ledIndicatorRed,
    trainLivery,
    trainHeadlightEmissive,
    trainInteriorWall,
    trainSeat,
    trainFloor,
    trainWindowGlass,
    trainDestinationScreen,
    convenienceSign,
    snackShelf,
    drinkCooler,
    water,
    grass,
    mountainRock,
    foliageGreen,
    pineFoliage,
    woodTrunk,
    cloudWhite,
  };
}
