/**
 * Types and interfaces for the Underground Metro Station 3D Simulation
 */

export type CameraMode = 'fps' | 'orbit' | 'cinematic';

export interface StationMilestone {
  id: string;
  title: string;
  description: string;
  elevation: string;
  targetY: number;
  completed: boolean;
}

export type TrainState =
  | 'distant'
  | 'approaching'
  | 'braking'
  | 'docked'
  | 'doors_opening'
  | 'boarding'
  | 'doors_closing'
  | 'departing'
  | 'cruising_nature'
  | 'braking_next'
  | 'arrived_next';

export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  zone: string;
  elevationLevel: number;
}

export interface SoundSettings {
  muted: boolean;
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
}
