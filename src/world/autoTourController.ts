import * as THREE from 'three';
import { sound } from '../audio/soundEngine';
import { AlstomTrainController } from './alstomTrain';

export interface TourWaypoint {
  t: number; // Normalized time (0.0 to 1.0)
  pos: THREE.Vector3;
  target: THREE.Vector3;
  zone: string;
  elevation: string;
  milestoneIdx: number;
  action?: (train: AlstomTrainController) => void;
  // If true, waypoint moves along with train position
  relativeToTrain?: boolean;
}

export interface AutoTourController {
  update: (delta: number, train: AlstomTrainController) => {
    position: THREE.Vector3;
    target: THREE.Vector3;
    zone: string;
    elevation: string;
    milestoneIdx: number;
    progress: number;
  };
  reset: () => void;
  getProgress: () => number;
  setProgress: (p: number) => void;
}

export function createAutoTourController(): AutoTourController {
  // Total tour cycle duration in seconds (generous, cinematic pace)
  const TOUR_DURATION = 96;
  let currentTime = 0;
  let footstepTimer = 0;
  let lastActionTriggered = -1;

  // Complete walk-through stages matching the user's detailed narrative:
  // 1. Street spawn & approach entrance pavilion (±0.0m to +0.60m)
  // 2. Descend entrance stairs to Concourse (-10.0m)
  // 3. Ticket hall & pass turnstiles
  // 4. Central void overlook (S=800m²)
  // 5. Central escalators to Island platform (-16.75m)
  // 6. Board Alstom Metropolis carriage
  // 7. SIT DOWN on seat looking out window at panoramic nature landscape (hills, river, bridge)
  // 8. Train cruises through nature valley and arrives at Ga Cầu Giấy
  // 9. Disembark onto island platform of Ga Cầu Giấy
  // 10. Ascend escalators to Concourse level (-10.0m)
  // 11. Enter Metro Mart 24/7 convenience store (ding-dong chime, snack shelves, drinks cooler, cashier)
  // 12. Exit store & ascend wide stairs to Street Level (±0.00m) at Đường Cầu Giấy!
  const waypoints: TourWaypoint[] = [
    // 0: Street sidewalk start
    {
      t: 0.0,
      pos: new THREE.Vector3(-21, 0.6 + 1.7, -92),
      target: new THREE.Vector3(-21, 1.8, -76),
      zone: 'VỈA HÈ / STREET LEVEL',
      elevation: '±0.000m',
      milestoneIdx: 0,
    },
    // 1: Top of street entrance pavilion looking down stairs
    {
      t: 0.045,
      pos: new THREE.Vector3(-21, 0.6 + 1.7, -75),
      target: new THREE.Vector3(-21, -2.0, -62),
      zone: 'NHÀ GA KÍNH / ENTRANCE PAVILION',
      elevation: '+0.600m',
      milestoneIdx: 0,
    },
    // 2: Upper flight of entrance stairs
    {
      t: 0.085,
      pos: new THREE.Vector3(-21, -3.2 + 1.7, -64.7),
      target: new THREE.Vector3(-21, -6.5, -50),
      zone: 'LỐI XUỐNG GA / STAIRS & ESCALATOR',
      elevation: '-3.200m',
      milestoneIdx: 1,
    },
    // 2b: Foot of entrance stairs
    {
      t: 0.125,
      pos: new THREE.Vector3(-21, -10.0 + 1.7, -48),
      target: new THREE.Vector3(-15, -8.3, -44),
      zone: 'LỐI XUỐNG GA / STAIRS & ESCALATOR',
      elevation: '-10.000m',
      milestoneIdx: 1,
    },
    // 3: Stepping through grand portal into Concourse
    {
      t: 0.16,
      pos: new THREE.Vector3(-18, -10.0 + 1.7, -46),
      target: new THREE.Vector3(-8, -8.3, -44),
      zone: 'TẦNG TRUNG CHUYỂN / CONCOURSE',
      elevation: '-10.000m',
      milestoneIdx: 2,
    },
    // 4: Passing through AFC Turnstiles
    {
      t: 0.22,
      pos: new THREE.Vector3(0, -10.0 + 1.7, -40),
      target: new THREE.Vector3(0, -8.3, -34),
      zone: 'CỬA SOÁT VÉ / TURNSTILES',
      elevation: '-10.000m',
      milestoneIdx: 2,
      action: () => {
        sound.playTurnstileBeep();
      },
    },
    // 5: Central Void Overlook (Thông tầng S=800m2)
    {
      t: 0.28,
      pos: new THREE.Vector3(0, -10.0 + 1.7, -35),
      target: new THREE.Vector3(0, -13.0, -20),
      zone: 'THÔNG TẦNG / VOID OVERLOOK (S=800m²)',
      elevation: '-10.000m',
      milestoneIdx: 3,
    },
    // 6: Central Escalators descending to Island Platform
    {
      t: 0.35,
      pos: new THREE.Vector3(0, -13.5 + 1.7, -22),
      target: new THREE.Vector3(0, -16.0, -6),
      zone: 'THANG CUỐN XUỐNG KÈ GA / CENTRAL ESCALATORS',
      elevation: '-13.500m',
      milestoneIdx: 4,
    },
    // 7: Landing on Island Platform (-16.750m)
    {
      t: 0.40,
      pos: new THREE.Vector3(0, -16.75 + 1.7, -6),
      target: new THREE.Vector3(-5.0, -15.0, 0),
      zone: 'SÀN KÈ GA / ISLAND PLATFORM (110m)',
      elevation: '-16.750m',
      milestoneIdx: 4,
      action: (train) => {
        train.triggerArrival();
      },
    },
    // 8: Stepping through PSD doors into train carriage
    {
      t: 0.45,
      pos: new THREE.Vector3(-7.8, -16.75 + 1.7, 0),
      target: new THREE.Vector3(-10.5, -15.0, 0),
      zone: 'BƯỚC VÀO CỬA TÀU / BOARDING TRAIN',
      elevation: '-16.750m',
      milestoneIdx: 5,
    },
    // 9: SITTING DOWN at panoramic window seat inside carriage!
    {
      t: 0.50,
      pos: new THREE.Vector3(-11.45, -16.75 + 1.15, 0),
      target: new THREE.Vector3(-22.0, -14.5, 5),
      zone: 'NGỒI XUỐNG GHẾ CỬA SỔ / SEATED AT WINDOW',
      elevation: '-16.750m',
      milestoneIdx: 6,
      action: (train) => {
        train.startScenicJourney();
      },
      relativeToTrain: true,
    },
    // 10: Cruising through Scenic Nature Valley (Rolling hills, river bridge, trees, sky)
    {
      t: 0.60,
      pos: new THREE.Vector3(-11.45, -16.75 + 1.15, 0),
      target: new THREE.Vector3(-35.0, -12.0, 15),
      zone: 'TÀU CHẠY QUA THUNG LŨNG THIÊN NHIÊN (SÔNG & ĐỒI NÚI)',
      elevation: '-16.750m',
      milestoneIdx: 6,
      relativeToTrain: true,
    },
    // 11: Train arrives at Ga Cầu Giấy (Z = 365m), doors open, passenger stands up
    {
      t: 0.68,
      pos: new THREE.Vector3(-10.5, -16.75 + 1.7, 365),
      target: new THREE.Vector3(-7.4, -15.5, 365),
      zone: 'TÀU CẬP BẾN GA CẦU GIẤY / ARRIVED AT CAU GIAY',
      elevation: '-16.750m',
      milestoneIdx: 7,
    },
    // 12: Step out of train onto Island Platform of Ga Cầu Giấy
    {
      t: 0.72,
      pos: new THREE.Vector3(-4.0, -16.75 + 1.7, 370),
      target: new THREE.Vector3(0, -15.0, 385),
      zone: 'GA CẦU GIẤY • SÀN KÈ GA (-16.750m)',
      elevation: '-16.750m',
      milestoneIdx: 7,
    },
    // 12b: Foot of escalators & stairs to Concourse
    {
      t: 0.75,
      pos: new THREE.Vector3(0, -16.75 + 1.7, 385),
      target: new THREE.Vector3(0, -11.5, 405),
      zone: 'GA CẦU GIẤY • THANG BỘ & THANG CUỐN',
      elevation: '-16.750m',
      milestoneIdx: 7,
    },
    // 13: Ascending escalators & stairs mid-flight towards Concourse
    {
      t: 0.785,
      pos: new THREE.Vector3(0, -13.375 + 1.7, 400),
      target: new THREE.Vector3(0, -8.0, 422),
      zone: 'THANG LÊN TẦNG TRUNG CHUYỂN (-10.0m)',
      elevation: '-13.375m',
      milestoneIdx: 8,
    },
    // 13b: Arrive on Concourse level landing facing towards Metro Mart
    {
      t: 0.815,
      pos: new THREE.Vector3(0, -10.0 + 1.7, 415),
      target: new THREE.Vector3(3.5, -8.8, 435),
      zone: 'GA CẦU GIẤY • TẦNG TRUNG CHUYỂN (-10.0m)',
      elevation: '-10.000m',
      milestoneIdx: 8,
    },
    // 14: Walk on Concourse towards Metro Mart convenience store
    {
      t: 0.85,
      pos: new THREE.Vector3(2.0, -10.0 + 1.7, 435),
      target: new THREE.Vector3(8.0, -8.8, 448),
      zone: 'GA CẦU GIẤY • TIẾP CẬN CỬA HÀNG TIỆN ÍCH',
      elevation: '-10.000m',
      milestoneIdx: 8,
    },
    // 15: Step inside Metro Mart 24/7 Convenience Store (Store Chime plays!)
    {
      t: 0.89,
      pos: new THREE.Vector3(8.5, -10.0 + 1.7, 448),
      target: new THREE.Vector3(14.0, -8.8, 450),
      zone: 'CỬA HÀNG TIỆN ÍCH METRO MART 24/7 (KỆ HÀNG & TỦ LẠNH)',
      elevation: '-10.000m',
      milestoneIdx: 8,
      action: () => {
        sound.playConvenienceStoreChime();
      },
    },
    // 16: Walk out of store to foot of Exit Stairs
    {
      t: 0.925,
      pos: new THREE.Vector3(0, -10.0 + 1.7, 468),
      target: new THREE.Vector3(0, -6.0, 485),
      zone: 'LỐI RA 1 • CẦU THANG LÊN MẶT ĐẤT',
      elevation: '-10.000m',
      milestoneIdx: 9,
    },
    // 17: Ascending exit stairs to Street Level mid-flight
    {
      t: 0.955,
      pos: new THREE.Vector3(0, -4.85 + 1.7, 483),
      target: new THREE.Vector3(0, 0.8, 505),
      zone: 'CẦU THANG LÊN MẶT ĐẤT (-4.85m -> ±0.0m)',
      elevation: '-4.850m',
      milestoneIdx: 9,
    },
    // 17b: Arrive at street level exit opening
    {
      t: 0.98,
      pos: new THREE.Vector3(0, 0.3 + 1.7, 498),
      target: new THREE.Vector3(0, 1.8, 515),
      zone: 'LỐI RA MẶT ĐẤT • NHÀ GA KÍNH',
      elevation: '±0.000m',
      milestoneIdx: 9,
    },
    // 18: Step outside onto sunny Street Level at Đường Cầu Giấy!
    {
      t: 1.0,
      pos: new THREE.Vector3(0, 0.3 + 1.7, 518),
      target: new THREE.Vector3(-12.0, 3.5, 535),
      zone: 'MẶT ĐẤT • ĐƯỜNG CẦU GIẤY (NẮNG ẤM & CÂY XANH)',
      elevation: '±0.000m',
      milestoneIdx: 9,
    },
  ];

  function getInterpolatedState(u: number, trainZ: number): {
    pos: THREE.Vector3;
    target: THREE.Vector3;
    zone: string;
    elevation: string;
    milestoneIdx: number;
    segmentIdx: number;
  } {
    const clampedU = Math.max(0, Math.min(1, u));

    // Find bounding waypoints
    let idx = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      if (clampedU >= waypoints[i].t && clampedU <= waypoints[i + 1].t) {
        idx = i;
        break;
      }
    }

    const p0 = waypoints[idx];
    const p1 = waypoints[idx + 1] || waypoints[idx];
    const span = p1.t - p0.t;
    const localT = span > 0 ? (clampedU - p0.t) / span : 0;

    // Smooth cubic easeInOut
    const ease = localT * localT * (3 - 2 * localT);

    // Natural subtle walking bob
    const isMovingInTrain = p0.relativeToTrain || p1.relativeToTrain;
    const bob = isMovingInTrain ? Math.sin(Date.now() * 0.006) * 0.015 : Math.sin(clampedU * Math.PI * 64) * 0.035;

    // Calculate actual world positions (adjusting for live train position if in train)
    const p0Pos = p0.pos.clone();
    const p1Pos = p1.pos.clone();
    const p0Target = p0.target.clone();
    const p1Target = p1.target.clone();

    if (p0.relativeToTrain) {
      p0Pos.z = trainZ + 2.5;
      p0Target.z = trainZ + 15;
    }
    if (p1.relativeToTrain) {
      p1Pos.z = trainZ + 2.5;
      p1Target.z = trainZ + 15;
    }

    const currentPos = new THREE.Vector3().lerpVectors(p0Pos, p1Pos, ease);
    currentPos.y += bob;

    const currentTarget = new THREE.Vector3().lerpVectors(p0Target, p1Target, ease);

    return {
      pos: currentPos,
      target: currentTarget,
      zone: p0.zone,
      elevation: p0.elevation,
      milestoneIdx: p0.milestoneIdx,
      segmentIdx: idx,
    };
  }

  function update(delta: number, train: AlstomTrainController) {
    currentTime += delta;
    if (currentTime > TOUR_DURATION + 4) {
      // Loop tour back to street level of initial station
      currentTime = 0;
      lastActionTriggered = -1;
      train.resetToInitialStation();
    }

    const progress = Math.min(1.0, currentTime / TOUR_DURATION);
    const state = getInterpolatedState(progress, train.getTrainZ());

    // Trigger actions on arrival at specific stages
    if (state.segmentIdx !== lastActionTriggered) {
      const wp = waypoints[state.segmentIdx];
      if (wp.action) {
        wp.action(train);
      }
      lastActionTriggered = state.segmentIdx;
    }

    // Footstep audio pacing during walk stages (silent while seated in train)
    if (progress < 0.48 || progress > 0.68) {
      footstepTimer += delta * 2.2;
      if (footstepTimer > 1.0) {
        footstepTimer = 0;
        let surface: 'concrete' | 'metal' | 'train' = 'concrete';
        if (progress >= 0.08 && progress <= 0.15) {
          surface = 'metal'; // Stairs
        } else if (progress >= 0.44 && progress <= 0.48) {
          surface = 'train'; // Train floor
        }
        sound.playFootstep(surface);
      }
    }

    return {
      position: state.pos,
      target: state.target,
      zone: state.zone,
      elevation: state.elevation,
      milestoneIdx: state.milestoneIdx,
      progress,
    };
  }

  function reset() {
    currentTime = 0;
    lastActionTriggered = -1;
  }

  return {
    update,
    reset,
    getProgress: () => Math.min(1.0, currentTime / TOUR_DURATION),
    setProgress: (p: number) => {
      currentTime = p * TOUR_DURATION;
    },
  };
}
