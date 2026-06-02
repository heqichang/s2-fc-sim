import type { RomData } from '../../types/emulator';

export abstract class Mapper {
  protected prgRom: Uint8Array;
  protected chrRom: Uint8Array;
  protected prgBanks: number;
  protected chrBanks: number;
  protected mirroring: number;

  constructor(rom: RomData) {
    this.prgRom = rom.prgRom;
    this.chrRom = rom.chrRom;
    this.prgBanks = rom.header.prgSize;
    this.chrBanks = rom.header.chrSize;
    this.mirroring = rom.header.mirroring;
  }

  abstract cpuRead(addr: number): number | null;
  abstract cpuWrite(addr: number, value: number): boolean;
  abstract ppuRead(addr: number): number | null;
  abstract ppuWrite(addr: number, value: number): boolean;
  
  getMirroring(): number {
    return this.mirroring;
  }

  protected getPrgBank(index: number): Uint8Array {
    const start = index * 16384;
    return this.prgRom.subarray(start, start + 16384);
  }

  protected getChrBank(index: number): Uint8Array {
    const start = index * 8192;
    return this.chrRom.subarray(start, start + 8192);
  }
}
