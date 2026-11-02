import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, Compass, MapPin, Layers, CheckCircle2 } from 'lucide-react';

interface BlueprintOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  currentElevation: string;
  currentZone: string;
  onTeleport: (zone: string) => void;
}

const BLUEPRINTS = [
  {
    id: 'sec1',
    title: 'MẶT CẮT 1-1 (Longitudinal Section)',
    desc: 'Station box 190,000mm length, entrance pavilion (+0.600m), concourse (-10.000m), central void 95m, platform (-16.750m), bottom slab (-19.500m)',
    src: '/assets/aistudio/image_1_e2eacc36.jpg',
    scale: '1:500',
  },
  {
    id: 'sec23',
    title: 'MẶT CẮT 2-2 & 3-3 (Transverse Cross Sections)',
    desc: 'Station width 30,000mm, side trackways 6,895mm, island platform 14,860mm, street sidewalk ±0.000m, bottom invert -19.500m',
    src: '/assets/aistudio/image_0_52834c0d.jpg',
    scale: '1:200',
  },
  {
    id: 'concourse',
    title: 'MẶT BẰNG TẦNG TRUNG CHUYỂN (Concourse S=5,600m2)',
    desc: 'Elevation -10.000m: Ticket hall (Sảnh), turnstiles, central void (Thông tầng S=800m2), escalators to platform',
    src: '/assets/aistudio/image_2_f43c9670.jpg',
    scale: '1:500',
  },
  {
    id: 'platform',
    title: 'MẶT BẰNG TẦNG KÈ GA (Island Platform S=5,200m2)',
    desc: 'Elevation -16.750m: Island platform 110,000mm length, Platform Screen Doors (PSD), Track 1 & Track 2',
    src: '/assets/aistudio/image_6_aea766f8.jpg',
    scale: '1:500',
  },
  {
    id: 'street',
    title: 'MẶT BẰNG COTE VỈA HÈ (Street Level ±0.000m)',
    desc: '8-lane roadway (190,000mm), glass entrance pavilions (+0.600m), TVF ventilation shafts (15x15m)',
    src: '/assets/aistudio/image_3_e9ea0130.jpg',
    scale: '1:500',
  },
  {
    id: 'train',
    title: 'ĐOÀN TÀU ALSTOM METROPOLIS 5 TOA (Project Specifications)',
    desc: 'Ban Quản lý đường sắt đô thị Hà Nội (MRB) / Vinhomes - SGC • 200 Alstom Metropolis 5-car trainsets',
    src: '/assets/aistudio/image_4_6944328f.jpg',
    scale: 'Contract Doc',
  },
];

export const BlueprintOverlay: React.FC<BlueprintOverlayProps> = ({
  isOpen,
  onClose,
  currentElevation,
  currentZone,
  onTeleport,
}) => {
  const [selectedBpIndex, setSelectedBpIndex] = useState(0);
  const [zoom, setZoom] = useState(1);

  if (!isOpen) return null;

  const currentBp = BLUEPRINTS[selectedBpIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex h-full max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-neutral-900 shadow-2xl">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-neutral-950">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-white uppercase sm:text-base">
                Engineering Blueprint Viewer
              </h2>
              <p className="text-xs text-neutral-400">
                Architectural Plans & Cross Sections (Images 0 to 6)
              </p>
            </div>
          </div>

          {/* Current Live Position Badge */}
          <div className="hidden items-center gap-2 rounded-lg border border-teal-500/30 bg-teal-950/40 px-3 py-1.5 md:flex">
            <MapPin className="h-3.5 w-3.5 text-teal-400" />
            <span className="text-xs font-medium text-neutral-300">Live Elevation:</span>
            <span className="font-mono text-xs font-bold text-teal-300">{currentElevation}</span>
            <span className="text-xs text-neutral-400">({currentZone})</span>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-neutral-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Blueprint Tab Selector */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-neutral-950/70 p-2 overflow-x-auto">
          {BLUEPRINTS.map((bp, idx) => (
            <button
              key={bp.id}
              onClick={() => {
                setSelectedBpIndex(idx);
                setZoom(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selectedBpIndex === idx
                  ? 'bg-teal-500 text-black shadow-md shadow-teal-500/20 font-semibold'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {bp.title.split('(')[0]}
            </button>
          ))}
        </div>

        {/* Blueprint Canvas / Image Viewport */}
        <div className="relative flex-1 overflow-auto bg-neutral-950/90 p-4">
          <div className="flex min-h-full items-center justify-center">
            <img
              src={currentBp.src}
              alt={currentBp.title}
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              className="max-h-[58vh] w-auto max-w-full rounded border border-white/10 object-contain shadow-lg transition-transform duration-200"
            />
          </div>

          {/* Floating Zoom & Scale Controls */}
          <div className="absolute bottom-6 right-6 flex items-center gap-1.5 rounded-xl border border-white/15 bg-neutral-900/90 p-1.5 backdrop-blur-md shadow-lg">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.25))}
              className="rounded-lg p-1.5 text-neutral-300 hover:bg-white/10"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs px-2 text-neutral-300">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
              className="rounded-lg p-1.5 text-neutral-300 hover:bg-white/10"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="rounded-lg px-2 py-1 text-xs text-neutral-400 hover:bg-white/10"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Blueprint Specs & Teleport Footer */}
        <div className="border-t border-white/10 bg-neutral-950 p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-semibold text-teal-400">{currentBp.title}</div>
              <div className="text-xs text-neutral-300">{currentBp.desc}</div>
            </div>

            {/* Quick Level Teleport Links */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-neutral-400 mr-1 flex items-center gap-1">
                <Compass className="h-3.5 w-3.5 text-teal-400" />
                Teleport:
              </span>
              <button
                onClick={() => {
                  onTeleport('street');
                  onClose();
                }}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-neutral-200 hover:bg-teal-500/20 hover:border-teal-500/40"
              >
                ±0.000m Street
              </button>
              <button
                onClick={() => {
                  onTeleport('concourse');
                  onClose();
                }}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-neutral-200 hover:bg-teal-500/20 hover:border-teal-500/40"
              >
                -10.000m Concourse
              </button>
              <button
                onClick={() => {
                  onTeleport('void');
                  onClose();
                }}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-neutral-200 hover:bg-teal-500/20 hover:border-teal-500/40"
              >
                Void Overlook
              </button>
              <button
                onClick={() => {
                  onTeleport('platform');
                  onClose();
                }}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-neutral-200 hover:bg-teal-500/20 hover:border-teal-500/40"
              >
                -16.750m Platform
              </button>
              <button
                onClick={() => {
                  onTeleport('train');
                  onClose();
                }}
                className="rounded-md border border-teal-500/40 bg-teal-500/20 px-2.5 py-1 text-xs font-semibold text-teal-300 hover:bg-teal-500/30"
              >
                Inside Alstom Train
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
