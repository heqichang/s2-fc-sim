import type { INesHeader, RomData } from '../../types/emulator';

export function parseINes(data: ArrayBuffer): RomData {
  const view = new Uint8Array(data);
  
  if (view[0] !== 0x4E || view[1] !== 0x45 || view[2] !== 0x53 || view[3] !== 0x1A) {
    throw new Error('Invalid iNES file: missing NES header');
  }

  const prgSize = view[4];
  const chrSize = view[5];
  const flags6 = view[6];
  const flags7 = view[7];

  const mapper = (flags7 & 0xF0) | (flags6 >> 4);
  const isNes20 = (flags7 & 0x0C) === 0x08;

  let mirroring: number;
  if (flags6 & 0x08) {
    mirroring = 4;
  } else {
    mirroring = flags6 & 0x01;
  }

  const header: INesHeader = {
    prgSize,
    chrSize,
    mapper,
    mirroring,
    hasBattery: (flags6 & 0x02) !== 0,
    hasTrainer: (flags6 & 0x04) !== 0,
    isNes20,
  };

  let offset = 16;
  let trainer: Uint8Array | undefined;

  if (header.hasTrainer) {
    trainer = view.slice(offset, offset + 512);
    offset += 512;
  }

  const prgRomSize = prgSize * 16384;
  const prgRom = view.slice(offset, offset + prgRomSize);
  offset += prgRomSize;

  const chrRomSize = chrSize * 8192;
  const chrRom = chrRomSize > 0 
    ? view.slice(offset, offset + chrRomSize) 
    : new Uint8Array(8192);

  return {
    header,
    prgRom,
    chrRom,
    trainer,
  };
}

export function validateRom(rom: RomData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (rom.header.prgSize === 0) {
    errors.push('PRG ROM size cannot be zero');
  }

  if (rom.prgRom.length !== rom.header.prgSize * 16384) {
    errors.push('PRG ROM size mismatch');
  }

  if (rom.header.chrSize > 0 && rom.chrRom.length !== rom.header.chrSize * 8192) {
    errors.push('CHR ROM size mismatch');
  }

  if (rom.header.mapper !== 0) {
    errors.push(`Mapper ${rom.header.mapper} not supported (only Mapper 0/NROM implemented)`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
