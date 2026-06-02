import { Mapper } from './mapper';
import type { RomData } from '../../types/emulator';

export class Mapper0 extends Mapper {
  private prgBank1: Uint8Array;
  private prgBank2: Uint8Array;
  private chrBank: Uint8Array;
  private useChrRam: boolean = false;
  private chrRam: Uint8Array = new Uint8Array(8192);

  constructor(rom: RomData) {
    super(rom);
    
    this.prgBank1 = this.getPrgBank(0);
    this.prgBank2 = this.prgBanks === 1 ? this.prgBank1 : this.getPrgBank(1);
    
    this.useChrRam = this.chrBanks === 0;
    if (this.useChrRam) {
      this.chrRam = new Uint8Array(8192);
      this.chrBank = this.chrRam;
    } else {
      this.chrBank = this.getChrBank(0);
    }
  }

  cpuRead(addr: number): number | null {
    if (addr >= 0x8000 && addr <= 0xBFFF) {
      return this.prgBank1[addr & 0x3FFF];
    } else if (addr >= 0xC000 && addr <= 0xFFFF) {
      return this.prgBank2[addr & 0x3FFF];
    }
    return null;
  }

  cpuWrite(addr: number, _value: number): boolean {
    return addr >= 0x8000 && addr <= 0xFFFF;
  }

  ppuRead(addr: number): number | null {
    if (addr >= 0x0000 && addr <= 0x1FFF) {
      return this.chrBank[addr];
    }
    return null;
  }

  ppuWrite(addr: number, value: number): boolean {
    if (addr >= 0x0000 && addr <= 0x1FFF && this.useChrRam) {
      this.chrRam[addr] = value;
      return true;
    }
    return false;
  }
}
