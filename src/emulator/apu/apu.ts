import { AudioManager } from './audio';

const LENGTH_TABLE: number[] = [
  10, 254, 20, 2, 40, 4, 80, 6, 160, 8, 60, 10, 14, 12, 26, 14,
  12, 16, 24, 18, 48, 20, 96, 22, 192, 24, 72, 26, 16, 28, 32, 30,
];

const NOISE_TABLE: number[] = [
  4, 8, 16, 32, 64, 96, 128, 160, 202, 254, 380, 508, 762, 1016, 2034, 4068,
];

const DMC_TABLE: number[] = [
  428, 380, 340, 320, 286, 254, 226, 214, 190, 160, 142, 128, 106, 84, 72, 54,
];

export class APU {
  private audioManager: AudioManager;
  
  private pulse1: any = {
    enabled: false,
    lengthCounter: 0,
    envelope: { volume: 0, counter: 0, decay: false, loop: false },
    duty: 0,
    sweep: { enabled: false, period: 0, counter: 0, shift: 0, negate: false },
    timer: 0,
    timerPeriod: 0,
    sequencer: 0,
  };
  
  private pulse2: any = {
    enabled: false,
    lengthCounter: 0,
    envelope: { volume: 0, counter: 0, decay: false, loop: false },
    duty: 0,
    sweep: { enabled: false, period: 0, counter: 0, shift: 0, negate: false },
    timer: 0,
    timerPeriod: 0,
    sequencer: 0,
  };
  
  private triangle: any = {
    enabled: false,
    lengthCounter: 0,
    timer: 0,
    timerPeriod: 0,
    sequencer: 0,
    linearCounter: 0,
    linearCounterReload: 0,
    linearCounterHalt: false,
  };
  
  private noise: any = {
    enabled: false,
    lengthCounter: 0,
    envelope: { volume: 0, counter: 0, decay: false, loop: false },
    shiftRegister: 1,
    mode: false,
    timer: 0,
    timerPeriod: 0,
  };
  
  private dmc: any = {
    enabled: false,
    sampleAddress: 0,
    sampleLength: 0,
    currentAddress: 0,
    bytesRemaining: 0,
    timer: 0,
    timerPeriod: 0,
    output: 0,
    sampleBuffer: 0,
    bufferEmpty: true,
    silence: true,
    bitsRemaining: 0,
    irqEnabled: false,
    loop: false,
  };
  
  private frameCounter: number = 0;
  private frameMode: number = 0;
  private frameInterrupt: boolean = false;
  
  private cycleCount: number = 0;
  private sampleRate: number = 44100;
  private cpuRate: number = 1789773;
  private samplesPerFrame: number = 0;
  
  constructor(audioManager: AudioManager) {
    this.audioManager = audioManager;
    this.sampleRate = audioManager.getSampleRate();
    this.samplesPerFrame = this.cpuRate / this.sampleRate;
  }
  
  reset(): void {
    this.pulse1 = {
      enabled: false, lengthCounter: 0,
      envelope: { volume: 0, counter: 0, decay: false, loop: false },
      duty: 0, sweep: { enabled: false, period: 0, counter: 0, shift: 0, negate: false },
      timer: 0, timerPeriod: 0, sequencer: 0,
    };
    this.pulse2 = { ...this.pulse1 };
    this.triangle = {
      enabled: false, lengthCounter: 0, timer: 0, timerPeriod: 0, sequencer: 0,
      linearCounter: 0, linearCounterReload: 0, linearCounterHalt: false,
    };
    this.noise = {
      enabled: false, lengthCounter: 0,
      envelope: { volume: 0, counter: 0, decay: false, loop: false },
      shiftRegister: 1, mode: false, timer: 0, timerPeriod: 0,
    };
    this.dmc = {
      enabled: false, sampleAddress: 0, sampleLength: 0, currentAddress: 0,
      bytesRemaining: 0, timer: 0, timerPeriod: 0, output: 0, sampleBuffer: 0,
      bufferEmpty: true, silence: true, bitsRemaining: 0, irqEnabled: false, loop: false,
    };
    this.frameCounter = 0;
    this.frameMode = 0;
    this.frameInterrupt = false;
    this.cycleCount = 0;
  }
  
  clock(readCallback: (addr: number) => number): void {
    this.cycleCount++;
    
    if (this.cycleCount % 2 === 0) {
      this.clockPulse(this.pulse1);
      this.clockPulse(this.pulse2);
      this.clockNoise();
      this.clockDMC(readCallback);
    }
    
    this.clockTriangle();
    
    if (this.cycleCount % 7457 === 0) {
      this.frameCounter++;
      if (this.frameMode === 0 && this.frameCounter === 4) {
        this.frameCounter = 0;
      } else if (this.frameMode === 1 && this.frameCounter === 5) {
        this.frameCounter = 0;
        this.frameInterrupt = true;
      }
      
      if (this.frameCounter === 1 || this.frameCounter === 3) {
        this.clockEnvelope();
        this.clockTriangleLinear();
      }
      
      if (this.frameCounter >= 1 && this.frameCounter <= 4) {
        this.clockLength();
        this.clockSweep(this.pulse1, 0);
        this.clockSweep(this.pulse2, 1);
      }
    }
    
    if (this.cycleCount >= this.samplesPerFrame) {
      this.cycleCount -= this.samplesPerFrame;
      this.generateSample();
    }
  }
  
  private clockPulse(pulse: any): void {
    if (pulse.timer === 0) {
      pulse.timer = pulse.timerPeriod;
      pulse.sequencer = (pulse.sequencer + 1) % 8;
    } else {
      pulse.timer--;
    }
  }
  
  private clockTriangle(): void {
    if (this.triangle.timer === 0) {
      this.triangle.timer = this.triangle.timerPeriod;
      if (this.triangle.linearCounter > 0 && this.triangle.lengthCounter > 0) {
        this.triangle.sequencer = (this.triangle.sequencer + 1) % 32;
      }
    } else {
      this.triangle.timer--;
    }
  }
  
  private clockNoise(): void {
    if (this.noise.timer === 0) {
      this.noise.timer = this.noise.timerPeriod;
      const shift = this.noise.mode ? 6 : 1;
      const feedback = (this.noise.shiftRegister & 1) ^ ((this.noise.shiftRegister >> shift) & 1);
      this.noise.shiftRegister >>= 1;
      this.noise.shiftRegister |= feedback << 14;
    } else {
      this.noise.timer--;
    }
  }
  
  private clockDMC(readCallback: (addr: number) => number): void {
    if (this.dmc.timer === 0) {
      this.dmc.timer = this.dmc.timerPeriod;
      
      if (this.dmc.bitsRemaining === 0) {
        this.dmc.bitsRemaining = 8;
        if (this.dmc.bufferEmpty) {
          this.dmc.silence = true;
        } else {
          this.dmc.silence = false;
          this.dmc.sampleBuffer = readCallback(this.dmc.currentAddress);
          this.dmc.currentAddress = (this.dmc.currentAddress + 1) | 0x8000;
          this.dmc.bytesRemaining--;
          
          if (this.dmc.bytesRemaining === 0) {
            if (this.dmc.loop) {
              this.dmc.currentAddress = this.dmc.sampleAddress;
              this.dmc.bytesRemaining = this.dmc.sampleLength;
            } else if (this.dmc.irqEnabled) {
              this.dmc.irqEnabled = false;
            }
          }
        }
      }
      
      if (!this.dmc.silence) {
        const delta = (this.dmc.sampleBuffer & 1) ? 2 : -2;
        const newValue = this.dmc.output + delta;
        if (newValue >= 0 && newValue <= 127) {
          this.dmc.output = newValue;
        }
        this.dmc.sampleBuffer >>= 1;
      }
      
      this.dmc.bitsRemaining--;
    } else {
      this.dmc.timer--;
    }
  }
  
  private clockEnvelope(): void {
    [this.pulse1, this.pulse2, this.noise].forEach((channel) => {
      if (channel.envelope.decay) {
        if (channel.envelope.counter === 0) {
          channel.envelope.counter = channel.envelope.volume;
          if (channel.envelope.volume > 0) {
            channel.envelope.volume--;
          } else if (channel.envelope.loop) {
            channel.envelope.volume = 15;
          }
        } else {
          channel.envelope.counter--;
        }
      }
    });
  }
  
  private clockTriangleLinear(): void {
    if (this.triangle.linearCounterHalt) {
      this.triangle.linearCounter = this.triangle.linearCounterReload;
    } else if (this.triangle.linearCounter > 0) {
      this.triangle.linearCounter--;
    }
    this.triangle.linearCounterHalt = false;
  }
  
  private clockLength(): void {
    [this.pulse1, this.pulse2, this.triangle, this.noise].forEach((channel) => {
      if (!channel.envelope.loop && channel.lengthCounter > 0) {
        channel.lengthCounter--;
      }
    });
  }
  
  private clockSweep(pulse: any, channel: number): void {
    if (!pulse.sweep.enabled) return;
    
    if (pulse.sweep.counter === 0) {
      pulse.sweep.counter = pulse.sweep.period;
      
      const delta = pulse.timerPeriod >> pulse.sweep.shift;
      if (pulse.sweep.negate) {
        pulse.timerPeriod -= delta + (channel === 1 ? 1 : 0);
      } else {
        pulse.timerPeriod += delta;
      }
    } else {
      pulse.sweep.counter--;
    }
  }
  
  private generateSample(): void {
    const DUTY_TABLE = [
      [0, 1, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0, 0, 0],
      [1, 0, 0, 1, 1, 1, 1, 1],
    ];
    
    const TRIANGLE_TABLE = [
      15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ];
    
    let p1 = 0, p2 = 0, t = 0, n = 0, d = 0;
    
    if (this.pulse1.enabled && this.pulse1.lengthCounter > 0 && this.pulse1.timerPeriod >= 8) {
      const duty = DUTY_TABLE[this.pulse1.duty][this.pulse1.sequencer];
      const volume = this.pulse1.envelope.decay ? this.pulse1.envelope.volume : this.pulse1.envelope.volume;
      p1 = duty * volume;
    }
    
    if (this.pulse2.enabled && this.pulse2.lengthCounter > 0 && this.pulse2.timerPeriod >= 8) {
      const duty = DUTY_TABLE[this.pulse2.duty][this.pulse2.sequencer];
      const volume = this.pulse2.envelope.decay ? this.pulse2.envelope.volume : this.pulse2.envelope.volume;
      p2 = duty * volume;
    }
    
    if (this.triangle.enabled && this.triangle.lengthCounter > 0) {
      t = TRIANGLE_TABLE[this.triangle.sequencer];
    }
    
    if (this.noise.enabled && this.noise.lengthCounter > 0) {
      const volume = this.noise.envelope.decay ? this.noise.envelope.volume : this.noise.envelope.volume;
      n = (this.noise.shiftRegister & 1) * volume;
    }
    
    d = this.dmc.output;
    
    const pulseOut = (p1 + p2) * 0.00752;
    const tndOut = (t * 0.00851 + n * 0.00494 + d * 0.00335);
    const output = pulseOut + tndOut;
    
    this.audioManager.queueSample(output * 2 - 1);
  }
  
  write(addr: number, value: number): void {
    const channel = addr >> 2;
    const reg = addr & 3;
    
    if (addr < 0x10) {
      const pulse = channel === 0 ? this.pulse1 : this.pulse2;
      
      switch (reg) {
        case 0:
          pulse.duty = (value >> 6) & 3;
          pulse.envelope.loop = (value & 0x20) !== 0;
          pulse.envelope.decay = (value & 0x10) !== 0;
          pulse.envelope.volume = value & 0x0F;
          break;
        case 1:
          pulse.sweep.enabled = (value & 0x80) !== 0;
          pulse.sweep.period = (value >> 4) & 7;
          pulse.sweep.negate = (value & 0x08) !== 0;
          pulse.sweep.shift = value & 7;
          break;
        case 2:
          pulse.timerPeriod = (pulse.timerPeriod & 0xFF00) | value;
          break;
        case 3:
          pulse.timerPeriod = (pulse.timerPeriod & 0x00FF) | ((value & 7) << 8);
          pulse.lengthCounter = LENGTH_TABLE[value >> 3];
          pulse.envelope.counter = pulse.envelope.volume;
          pulse.sequencer = 0;
          break;
      }
    } else if (addr < 0x14) {
      switch (reg) {
        case 0:
          this.triangle.linearCounterReload = value & 0x7F;
          this.triangle.linearCounterHalt = (value & 0x80) !== 0;
          break;
        case 2:
          this.triangle.timerPeriod = (this.triangle.timerPeriod & 0xFF00) | value;
          break;
        case 3:
          this.triangle.timerPeriod = (this.triangle.timerPeriod & 0x00FF) | ((value & 7) << 8);
          this.triangle.lengthCounter = LENGTH_TABLE[value >> 3];
          this.triangle.linearCounterHalt = true;
          break;
      }
    } else if (addr < 0x18) {
      switch (reg) {
        case 0:
          this.noise.envelope.loop = (value & 0x20) !== 0;
          this.noise.envelope.decay = (value & 0x10) !== 0;
          this.noise.envelope.volume = value & 0x0F;
          break;
        case 2:
          this.noise.mode = (value & 0x80) !== 0;
          this.noise.timerPeriod = NOISE_TABLE[value & 0x0F];
          break;
        case 3:
          this.noise.lengthCounter = LENGTH_TABLE[value >> 3];
          this.noise.envelope.counter = this.noise.envelope.volume;
          break;
      }
    } else if (addr < 0x1C) {
      switch (reg) {
        case 0:
          this.dmc.irqEnabled = (value & 0x80) !== 0;
          this.dmc.loop = (value & 0x40) !== 0;
          this.dmc.timerPeriod = DMC_TABLE[value & 0x0F];
          break;
        case 1:
          this.dmc.output = value & 0x7F;
          break;
        case 2:
          this.dmc.sampleAddress = 0xC000 | (value << 6);
          break;
        case 3:
          this.dmc.sampleLength = (value << 4) | 1;
          break;
      }
    } else if (addr === 0x15) {
      this.pulse1.enabled = (value & 0x01) !== 0;
      this.pulse2.enabled = (value & 0x02) !== 0;
      this.triangle.enabled = (value & 0x04) !== 0;
      this.noise.enabled = (value & 0x08) !== 0;
      this.dmc.enabled = (value & 0x10) !== 0;
      
      if (!this.pulse1.enabled) this.pulse1.lengthCounter = 0;
      if (!this.pulse2.enabled) this.pulse2.lengthCounter = 0;
      if (!this.triangle.enabled) this.triangle.lengthCounter = 0;
      if (!this.noise.enabled) this.noise.lengthCounter = 0;
      
      if (this.dmc.enabled && this.dmc.bytesRemaining === 0) {
        this.dmc.currentAddress = this.dmc.sampleAddress;
        this.dmc.bytesRemaining = this.dmc.sampleLength;
      }
    } else if (addr === 0x17) {
      this.frameMode = (value & 0x80) !== 0 ? 1 : 0;
      this.frameInterrupt = (value & 0x40) === 0;
      this.frameCounter = 0;
    }
  }
  
  readStatus(): number {
    let status = 0;
    status |= this.pulse1.lengthCounter > 0 ? 0x01 : 0;
    status |= this.pulse2.lengthCounter > 0 ? 0x02 : 0;
    status |= this.triangle.lengthCounter > 0 ? 0x04 : 0;
    status |= this.noise.lengthCounter > 0 ? 0x08 : 0;
    status |= this.dmc.bytesRemaining > 0 ? 0x10 : 0;
    status |= this.frameInterrupt ? 0x40 : 0;
    status |= this.dmc.irqEnabled ? 0x80 : 0;
    
    this.frameInterrupt = false;
    return status;
  }
}
