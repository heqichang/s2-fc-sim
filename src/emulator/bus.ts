import { CPU } from './cpu/cpu';
import { PPU } from './ppu/ppu';
import { APU } from './apu/apu';
import { Controller } from './input/controller';
import { createMapper } from './mapper';
import { Mapper } from './mapper/mapper';
import { AudioManager } from './apu/audio';
import type { RomData } from '../types/emulator';

export class Bus {
  private cpuRam: Uint8Array = new Uint8Array(2048);
  private mapper: Mapper | null = null;
  private romData: RomData | null = null;
  
  cpu: CPU;
  ppu: PPU;
  apu: APU;
  controller1: Controller;
  controller2: Controller;
  
  private audioManager: AudioManager;
  private cpuCycles: number = 0;
  
  constructor() {
    this.audioManager = new AudioManager();
    this.cpu = new CPU(this);
    this.ppu = new PPU(this);
    this.apu = new APU(this.audioManager);
    this.controller1 = new Controller();
    this.controller2 = new Controller();
  }
  
  loadRom(rom: RomData): void {
    this.romData = rom;
    this.mapper = createMapper(rom);
    this.reset();
  }
  
  reset(): void {
    this.cpuRam.fill(0);
    this.cpu.reset();
    this.ppu.reset();
    this.apu.reset();
    this.controller1.reset();
    this.controller2.reset();
    this.cpuCycles = 0;
  }
  
  clock(): boolean {
    let frameReady = false;
    
    const cpuCycles = this.cpu.clock();
    this.cpuCycles += cpuCycles;
    
    for (let i = 0; i < cpuCycles * 3; i++) {
      if (this.ppu.clock()) {
        frameReady = true;
      }
    }
    
    for (let i = 0; i < cpuCycles; i++) {
      this.apu.clock((addr) => this.cpuRead(addr));
    }
    
    return frameReady;
  }
  
  cpuRead(addr: number): number {
    addr &= 0xFFFF;
    
    const mapperData = this.mapper?.cpuRead(addr);
    if (mapperData !== null && mapperData !== undefined) {
      return mapperData;
    }
    
    if (addr >= 0x0000 && addr <= 0x1FFF) {
      return this.cpuRam[addr & 0x07FF];
    }
    
    if (addr >= 0x2000 && addr <= 0x3FFF) {
      return this.ppu.read(addr & 0x0007);
    }
    
    if (addr === 0x4015) {
      return this.apu.readStatus();
    }
    
    if (addr === 0x4016) {
      return this.controller1.read();
    }
    
    if (addr === 0x4017) {
      return this.controller2.read();
    }
    
    return 0x00;
  }
  
  cpuWrite(addr: number, value: number): void {
    addr &= 0xFFFF;
    
    if (this.mapper?.cpuWrite(addr, value)) {
      return;
    }
    
    if (addr >= 0x0000 && addr <= 0x1FFF) {
      this.cpuRam[addr & 0x07FF] = value;
      return;
    }
    
    if (addr >= 0x2000 && addr <= 0x3FFF) {
      this.ppu.write(addr & 0x0007, value);
      return;
    }
    
    if (addr >= 0x4000 && addr <= 0x4013) {
      this.apu.write(addr - 0x4000, value);
      return;
    }
    
    if (addr === 0x4014) {
      const oamAddr = (value << 8) & 0xFFFF;
      const oamData = new Uint8Array(256);
      for (let i = 0; i < 256; i++) {
        oamData[i] = this.cpuRead((oamAddr + i) & 0xFFFF);
      }
      this.ppu.writeOAM(oamData);
      this.cpu.stall(513);
      return;
    }
    
    if (addr === 0x4015) {
      this.apu.write(addr - 0x4000, value);
      return;
    }
    
    if (addr === 0x4016) {
      this.controller1.write(value);
      this.controller2.write(value);
      return;
    }
    
    if (addr === 0x4017) {
      this.apu.write(addr - 0x4000, value);
      return;
    }
  }
  
  ppuRead(addr: number): number {
    addr &= 0x3FFF;
    
    const mapperData = this.mapper?.ppuRead(addr);
    if (mapperData !== null && mapperData !== undefined) {
      return mapperData;
    }
    
    return this.ppu.readVRAM(addr);
  }
  
  ppuWrite(addr: number, value: number): void {
    addr &= 0x3FFF;
    
    if (this.mapper?.ppuWrite(addr, value)) {
      return;
    }
    
    this.ppu.writeVRAM(addr, value);
  }
  
  nmi(): void {
    this.cpu.triggerNmi();
  }
  
  irq(): void {
    this.cpu.triggerIrq();
  }
  
  getFrameBuffer(): Uint32Array {
    return this.ppu.getFrameBuffer();
  }
  
  getAudioManager(): AudioManager {
    return this.audioManager;
  }
  
  isRomLoaded(): boolean {
    return this.mapper !== null;
  }
  
  getRomData(): RomData | null {
    return this.romData;
  }
  
  getMapperData(addr: number): number | null {
    return this.mapper?.ppuRead(addr) ?? null;
  }
  
  writeMapperData(addr: number, value: number): boolean {
    return this.mapper?.ppuWrite(addr, value) ?? false;
  }
  
  getMirroring(): number {
    return this.mapper?.getMirroring() ?? 0;
  }
}
