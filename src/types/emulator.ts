export interface INesHeader {
  prgSize: number;
  chrSize: number;
  mapper: number;
  mirroring: number;
  hasBattery: boolean;
  hasTrainer: boolean;
  isNes20: boolean;
}

export interface RomData {
  header: INesHeader;
  prgRom: Uint8Array;
  chrRom: Uint8Array;
  trainer?: Uint8Array;
}

export interface CPURegisters {
  A: number;
  X: number;
  Y: number;
  PC: number;
  SP: number;
  P: number;
}

export enum StatusFlags {
  C = 0x01,
  Z = 0x02,
  I = 0x04,
  D = 0x08,
  B = 0x10,
  U = 0x20,
  V = 0x40,
  N = 0x80,
}

export interface PPUState {
  v: number;
  t: number;
  x: number;
  w: boolean;
  scanline: number;
  cycle: number;
  nmiOccurred: boolean;
  nmiOutput: boolean;
  vBlank: boolean;
  sprite0Hit: boolean;
  spriteOverflow: boolean;
}

export interface ControllerState {
  a: boolean;
  b: boolean;
  select: boolean;
  start: boolean;
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export type KeyMapping = {
  [key: string]: keyof ControllerState;
};

export interface EmulatorState {
  isRunning: boolean;
  isPaused: boolean;
  romLoaded: boolean;
  fps: number;
  romInfo?: RomData;
}

export interface APUChannel {
  enabled: boolean;
  lengthCounter: number;
  envelope: {
    volume: number;
    counter: number;
    decay: boolean;
    loop: boolean;
  };
}

export interface PulseChannel extends APUChannel {
  duty: number;
  sweep: {
    enabled: boolean;
    period: number;
    counter: number;
    shift: number;
    negate: boolean;
  };
  timer: number;
  timerPeriod: number;
  sequencer: number;
}

export interface TriangleChannel extends APUChannel {
  timer: number;
  timerPeriod: number;
  sequencer: number;
  linearCounter: number;
  linearCounterReload: number;
  linearCounterHalt: boolean;
}

export interface NoiseChannel extends APUChannel {
  shiftRegister: number;
  mode: boolean;
  timer: number;
  timerPeriod: number;
}

export interface DMCChannel extends APUChannel {
  sampleAddress: number;
  sampleLength: number;
  currentAddress: number;
  bytesRemaining: number;
  timer: number;
  timerPeriod: number;
  output: number;
  sampleBuffer: number;
  bufferEmpty: boolean;
  silence: boolean;
  bitsRemaining: number;
  irqEnabled: boolean;
  loop: boolean;
}
