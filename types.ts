export interface AudioEffects {
  pitch: number;      // -1200 to 1200 (cents)
  reverb: number;     // 0 to 1 (wet/dry mix)
  delay: number;      // 0 to 1 (feedback/mix)
  distortion: number; // 0 to 100
  robotic: boolean;   // Ring modulator toggle
}

export enum RecorderState {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  READY = 'READY'
}

export interface LyricLine {
  text: string;
  id: string;
}
