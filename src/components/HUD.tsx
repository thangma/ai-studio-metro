import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Compass,
  Train,
  DoorOpen,
  Eye,
  Camera,
  Map,
  ChevronDown,
  ChevronUp,
  Flashlight,
  CheckCircle,
  Footprints,
  Armchair,
} from 'lucide-react';
import { CameraMode, TrainState } from '../types';

interface HUDProps {
  currentElevation: string;
  currentZone: string;
  milestoneIndex: number;
  cameraMode: CameraMode;
  onCameraModeChange: (mode: CameraMode) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isFlashlightOn: boolean;
  onToggleFlashlight: () => void;
  onOpenBlueprints: () => void;
  onTeleport: (zone: string) => void;
  trainState: TrainState;
  doorOpenRatio: number;
  onTriggerTrain: () => void;
  onToggleDoors: () => void;
  onLockPointer: () => void;
  isPlayerSeated?: boolean;
  onToggleSeat?: () => void;
  onStartScenicJourney?: () => void;
}

const MILESTONES = [
  { text: '1. Xuất phát từ vỉa hè mặt đất (±0.000m) & tiến vào nhà ga kính (+0.600m)', elev: '±0.000m' },
  { text: '2. Đi xuống cầu thang bộ/cuốn có mái che dẫn vào lòng đất', elev: '-4.000m' },
  { text: '3. Sảnh soát vé & đi qua cửa kiểm soát vé tự động AFC', elev: '-10.000m' },
  { text: '4. Băng qua khu vực thông tầng (S=800m²) ngắm nhìn kè ga bên dưới', elev: '-10.000m' },
  { text: '5. Đi thang cuốn xuống sàn kè ga trung tâm (chiều dài 110m, S=5200m²)', elev: '-16.750m' },
  { text: '6. Bước vào toa tàu Alstom Metropolis qua cửa kính an toàn PSD', elev: '-16.750m' },
  { text: '7. Ngồi xuống ghế & ngắm phong cảnh thiên nhiên thung lũng, sông núi khi tàu chạy', elev: '-16.750m' },
  { text: '8. Tàu cập bến Ga Cầu Giấy, đứng dậy bước xuống sàn kè ga mới', elev: '-16.750m' },
  { text: '9. Lên tầng trung chuyển, ghé vào cửa hàng tiện ích Metro Mart 24/7', elev: '-10.000m' },
  { text: '10. Đi thang bộ/cuốn lên mặt đất Đường Cầu Giấy dưới ánh nắng và bóng cây', elev: '±0.000m' },
];

export const HUD: React.FC<HUDProps> = ({
  currentElevation,
  currentZone,
  milestoneIndex,
  cameraMode,
  onCameraModeChange,
  isMuted,
  onToggleMute,
  isFlashlightOn,
  onToggleFlashlight,
  onOpenBlueprints,
  onTeleport,
  trainState,
  doorOpenRatio,
  onTriggerTrain,
  onToggleDoors,
  onLockPointer,
  isPlayerSeated = false,
  onToggleSeat,
  onStartScenicJourney,
}) => {
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const activeMilestone = MILESTONES[Math.min(milestoneIndex, MILESTONES.length - 1)];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 select-none">
      {/* 1. MINIMAL TOP BAR */}
      <div className="pointer-events-auto flex items-center justify-between border-b border-white/10 bg-neutral-950/80 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-teal-500 font-bold text-black text-xs">
            L3
          </div>
          <div>
            <div className="text-xs font-bold tracking-wider text-white uppercase sm:text-sm">
              GA TRUNG TÂM • HANOI METRO
            </div>
            <div className="text-[10px] text-neutral-400 font-mono hidden sm:block">
              Architectural Standard Simulation (Images 0-6)
            </div>
          </div>
        </div>

        {/* Current Depth & Zone Indicator */}
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 rounded-lg border border-teal-500/30 bg-teal-950/60 px-3 py-1 text-xs">
            <span className="text-neutral-400 hidden sm:inline">ELEVATION:</span>
            <span className="font-mono font-bold text-teal-300">{currentElevation}</span>
          </div>

          <div className="hidden rounded-lg border border-white/10 bg-neutral-900/80 px-3 py-1 text-xs font-medium text-neutral-300 md:block">
            {currentZone}
          </div>

          {/* Blueprint button */}
          <button
            onClick={onOpenBlueprints}
            className="flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/20 px-3 py-1.5 text-xs font-semibold text-teal-300 transition-colors hover:bg-teal-500/30"
            title="Open Blueprints (M)"
          >
            <Map className="h-3.5 w-3.5" />
            <span>Blueprints</span>
            <kbd className="hidden rounded bg-black/40 px-1 py-0.5 text-[9px] text-teal-200 sm:inline">M</kbd>
          </button>
        </div>
      </div>

      {/* 2. OBJECTIVE / WALKTHROUGH BANNER (Subtle top-center pill) */}
      <div className="pointer-events-auto mx-auto mt-2.5 w-max max-w-[92vw] rounded-full border border-white/10 bg-neutral-950/85 px-4 py-1.5 backdrop-blur-md shadow-lg">
        <div className="flex items-center gap-2 text-xs">
          <Footprints className="h-3.5 w-3.5 text-teal-400 flex-shrink-0" />
          <span className="font-medium text-neutral-200 truncate">{activeMilestone.text}</span>
          <span className="rounded-full bg-teal-500/20 px-2 py-0.5 font-mono text-[10px] text-teal-300 flex-shrink-0">
            {activeMilestone.elev}
          </span>
        </div>
      </div>

      {/* 3. CENTER CROSSHAIR & POINTER LOCK CLICK PROMPT */}
      {cameraMode === 'fps' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-1.5 w-1.5 rounded-full bg-white/70 shadow-[0_0_4px_rgba(255,255,255,0.8)]" />
        </div>
      )}

      {/* 4. CONSOLIDATED SLEEK BOTTOM CONTROL DOCK (Three.js standard) */}
      <div
        className={`pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 transition-transform duration-300 max-w-[96vw] ${
          isDockCollapsed ? 'translate-y-[calc(100%-28px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse toggle tab */}
        <div className="flex justify-center">
          <button
            onClick={() => setIsDockCollapsed((c) => !c)}
            className="flex items-center gap-1 rounded-t-lg border border-b-0 border-white/15 bg-neutral-900/90 px-3 py-1 text-[11px] font-medium text-neutral-300 backdrop-blur-md hover:bg-neutral-800 hover:text-white"
          >
            {isDockCollapsed ? (
              <>
                <ChevronUp className="h-3 w-3" /> Show Controls
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3" /> Hide Dock
              </>
            )}
          </button>
        </div>

        {/* Dock Panel */}
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-neutral-900/95 p-2 backdrop-blur-xl shadow-2xl">
          {/* Level Teleport Jump Buttons */}
          <div className="flex flex-wrap items-center rounded-xl bg-neutral-950/60 p-1 gap-1">
            <span className="px-1.5 text-[10px] font-semibold text-neutral-400 hidden lg:inline">Chuyển cảnh:</span>
            <button
              onClick={() => onTeleport('street')}
              className="rounded-lg px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white"
              title="Spawn at Street Sidewalk"
            >
              Ga 1 Mặt đất
            </button>
            <button
              onClick={() => onTeleport('concourse')}
              className="rounded-lg px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white"
              title="Ticket Hall Concourse"
            >
              Ga 1 Sảnh
            </button>
            <button
              onClick={() => onTeleport('platform')}
              className="rounded-lg px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white"
              title="Island Platform 110m"
            >
              Ga 1 Kè ga
            </button>
            <button
              onClick={() => onTeleport('train')}
              className="rounded-lg bg-teal-500/20 border border-teal-500/30 px-2 py-1 text-xs font-semibold text-teal-300 hover:bg-teal-500/30"
              title="Inside Alstom Metropolis Carriage"
            >
              Lên Tàu
            </button>
            <button
              onClick={() => onTeleport('scenic')}
              className="rounded-lg bg-emerald-500/20 border border-emerald-500/30 px-2 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
              title="Ngắm cảnh thiên nhiên ngoài cửa sổ tàu"
            >
              Ngắm cảnh
            </button>
            <button
              onClick={() => onTeleport('caugiay')}
              className="rounded-lg px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white"
              title="Ga Cầu Giấy (Kè ga)"
            >
              Ga Cầu Giấy
            </button>
            <button
              onClick={() => onTeleport('store')}
              className="rounded-lg bg-amber-500/20 border border-amber-500/30 px-2 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-500/30"
              title="Cửa hàng tiện ích Metro Mart 24/7"
            >
              Metro Mart 24/7
            </button>
            <button
              onClick={() => onTeleport('street2')}
              className="rounded-lg px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white"
              title="Lối ra mặt đất Đường Cầu Giấy"
            >
              Mặt đất Cầu Giấy
            </button>
          </div>

          <div className="h-5 w-px bg-white/10 hidden md:block" />

          {/* Train & Seating Interaction Controls */}
          <div className="flex items-center gap-1.5 rounded-xl bg-neutral-950/60 p-1">
            {/* Sit / Stand button */}
            <button
              onClick={onToggleSeat}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isPlayerSeated
                  ? 'border-emerald-500 bg-emerald-500 text-black shadow-md'
                  : 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
              }`}
              title="Ngồi xuống ghế ngắm cảnh / Đứng dậy (Phím E)"
            >
              <Armchair className="h-3.5 w-3.5" />
              <span>{isPlayerSeated ? 'Đứng dậy (E)' : 'Ngồi ghế ngắm cảnh (E)'}</span>
            </button>

            {/* Depart journey button */}
            {(trainState === 'docked' || trainState === 'boarding') && onStartScenicJourney && (
              <button
                onClick={onStartScenicJourney}
                className="flex items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/20 px-2 py-1 text-xs font-semibold text-teal-300 hover:bg-teal-500/30"
                title="Đóng cửa & Khởi hành ngắm cảnh"
              >
                <span>Khởi hành ➜</span>
              </button>
            )}

            <button
              onClick={onTriggerTrain}
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-xs text-amber-300 hover:bg-amber-500/20"
              title="Dispatch / Trigger Train Arrival"
            >
              <Train className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Alstom:</span>
              <span className="font-semibold uppercase">{trainState}</span>
            </button>

            <button
              onClick={onToggleDoors}
              disabled={trainState !== 'docked' && trainState !== 'boarding' && trainState !== 'arrived_next'}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-neutral-200 hover:bg-white/10 disabled:opacity-40"
              title="Toggle Train & PSD Doors"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>{doorOpenRatio > 0.5 ? 'Đóng cửa' : 'Mở cửa'}</span>
            </button>
          </div>

          <div className="h-5 w-px bg-white/10 hidden md:block" />

          {/* Camera Modes */}
          <div className="flex items-center rounded-xl bg-neutral-950/60 p-1">
            <button
              onClick={() => onCameraModeChange('fps')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                cameraMode === 'fps'
                  ? 'bg-teal-500 text-black font-semibold'
                  : 'text-neutral-300 hover:bg-white/10'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>FPS (90° FOV)</span>
            </button>
            <button
              onClick={() => onCameraModeChange('orbit')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                cameraMode === 'orbit'
                  ? 'bg-teal-500 text-black font-semibold'
                  : 'text-neutral-300 hover:bg-white/10'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Drone Orbit</span>
            </button>
            <button
              onClick={() => onCameraModeChange('cinematic')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                cameraMode === 'cinematic'
                  ? 'bg-teal-500 text-black font-semibold'
                  : 'text-neutral-300 hover:bg-white/10'
              }`}
            >
              <span>Auto Tour</span>
            </button>
          </div>

          <div className="h-5 w-px bg-white/10 hidden sm:block" />

          {/* Utilities (Audio, Flashlight, Mouse Lock) */}
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleFlashlight}
              className={`rounded-lg p-1.5 transition-colors ${
                isFlashlightOn
                  ? 'bg-amber-400 text-black shadow-md'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10'
              }`}
              title="Toggle Flashlight (F)"
            >
              <Flashlight className="h-4 w-4" />
            </button>

            <button
              onClick={onToggleMute}
              className={`rounded-lg p-1.5 transition-colors ${
                isMuted
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10'
              }`}
              title="Toggle Synthesized Sound"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {cameraMode === 'fps' && (
              <button
                onClick={onLockPointer}
                className="rounded-lg bg-teal-500/20 border border-teal-500/40 px-2 py-1 text-[11px] font-semibold text-teal-300 hover:bg-teal-500/30"
                title="Lock mouse for FPS control"
              >
                Mouse Look
              </button>
            )}
          </div>
        </div>

        {/* Minimal keybindings bar */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] text-neutral-400">
          <span><kbd className="rounded bg-black/40 px-1.5 py-0.5 text-teal-300 font-mono">WASD / ↑↓←→</kbd> Di chuyển</span>
          <span><kbd className="rounded bg-black/40 px-1.5 py-0.5 text-emerald-300 font-mono">E</kbd> Ngồi ghế ngắm cảnh / Đứng dậy</span>
          <span><kbd className="rounded bg-black/40 px-1 py-0.5 text-neutral-300">Shift</kbd> Chạy</span>
          <span><kbd className="rounded bg-black/40 px-1 py-0.5 text-neutral-300">Space</kbd> Nhảy</span>
          <span><kbd className="rounded bg-black/40 px-1 py-0.5 text-neutral-300">C</kbd> Cúi</span>
          <span><kbd className="rounded bg-black/40 px-1 py-0.5 text-neutral-300">F</kbd> Đèn pin</span>
          <span><kbd className="rounded bg-black/40 px-1 py-0.5 text-neutral-300">M</kbd> Bản vẽ</span>
        </div>
      </div>
    </div>
  );
};
