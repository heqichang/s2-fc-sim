import { Mapper } from './mapper';
import { Mapper0 } from './mapper0';
import type { RomData } from '../../types/emulator';

export function createMapper(rom: RomData): Mapper {
  switch (rom.header.mapper) {
    case 0:
      return new Mapper0(rom);
    default:
      throw new Error(`Mapper ${rom.header.mapper} not implemented`);
  }
}

export { Mapper, Mapper0 };
