import type { Bus } from '../bus';

const NES_PALETTE: number[] = [
  0x545454, 0x001E74, 0x081090, 0x300088, 0x440064, 0x5C0030, 0x540400, 0x3C1800,
  0x202A00, 0x083A00, 0x004000, 0x003C00, 0x00323C, 0x000000, 0x000000, 0x000000,
  0x989698, 0x084CC4, 0x3032EC, 0x5C1EE4, 0x8814B0, 0xA01464, 0x982220, 0x783C00,
  0x545A00, 0x287200, 0x087C00, 0x007628, 0x006678, 0x000000, 0x000000, 0x000000,
  0xECEEEC, 0x4C9AEC, 0x787CEC, 0xB062EC, 0xE454EC, 0xEC58B4, 0xEC6A64, 0xD48820,
  0xA0AA00, 0x74C400, 0x4CD020, 0x38CC6C, 0x38B4CC, 0x3C3C3C, 0x000000, 0x000000,
  0xECEEEC, 0xA8CCEC, 0xBCBCEC, 0xD4B2EC, 0xECAEEC, 0xECAED4, 0xECB4B0, 0xE4C490,
  0xCCD278, 0xB4DE78, 0xA8E290, 0x98E2B4, 0xA0D6E4, 0xA0A2A0, 0x000000, 0x000000,
];

export class PPU {
  private bus: Bus;
  
  private v: number = 0;
  private t: number = 0;
  private x: number = 0;
  private w: boolean = false;
  
  private ctrl: number = 0;
  private mask: number = 0;
  private status: number = 0;
  
  private oamAddr: number = 0;
  private oamData: Uint8Array = new Uint8Array(256);
  
  private vram: Uint8Array = new Uint8Array(2048);
  private palette: Uint8Array = new Uint8Array(32);
  
  private scanline: number = 0;
  private cycle: number = 0;
  private frameBuffer: Uint32Array;
  
  private nmiOccurred: boolean = false;
  private nmiOutput: boolean = false;
  private vBlank: boolean = false;
  private sprite0Hit: boolean = false;
  private spriteOverflow: boolean = false;
  
  private frameReady: boolean = false;
  private dataBuffer: number = 0;
  
  constructor(bus: Bus) {
    this.bus = bus;
    this.frameBuffer = new Uint32Array(256 * 240);
  }
  
  reset(): void {
    this.v = 0;
    this.t = 0;
    this.x = 0;
    this.w = false;
    this.ctrl = 0;
    this.mask = 0;
    this.status = 0;
    this.oamAddr = 0;
    this.scanline = -1;
    this.cycle = 0;
    this.nmiOccurred = false;
    this.nmiOutput = false;
    this.vBlank = false;
    this.sprite0Hit = false;
    this.spriteOverflow = false;
    this.frameReady = false;
    this.dataBuffer = 0;
  }
  
  clock(): boolean {
    this.frameReady = false;
    
    if (this.scanline >= -1 && this.scanline < 240) {
      if (this.scanline === 0 && this.cycle === 0) {
        this.cycle = 1;
      }
      
      if (this.scanline === -1 && this.cycle === 1) {
        this.status &= ~0xE0;
        this.vBlank = false;
        this.sprite0Hit = false;
        this.spriteOverflow = false;
        this.nmiOccurred = false;
      }
      
      if (this.cycle >= 1 && this.cycle <= 256) {
        this.renderPixel();
        this.x++;
        if (this.x === 8) {
          this.x = 0;
          this.incrementX();
        }
      }
      
      if (this.cycle === 257 && this.scanline >= 0) {
        this.incrementY();
      }
      
      if (this.cycle === 257) {
        this.transferX();
      }
      
      if (this.scanline === -1 && this.cycle >= 280 && this.cycle <= 304) {
        this.transferY();
      }
    }
    
    if (this.scanline === 241 && this.cycle === 1) {
      this.vBlank = true;
      this.status |= 0x80;
      this.sprite0Hit = false;
      
      if (this.nmiOutput) {
        this.nmiOccurred = true;
        this.bus.nmi();
      }
      
      this.frameReady = true;
    }
    
    this.cycle++;
    if (this.cycle > 340) {
      this.cycle = 0;
      this.scanline++;
      if (this.scanline > 261) {
        this.scanline = -1;
      }
    }
    
    return this.frameReady;
  }
  
  private renderPixel(): void {
    const x = this.cycle - 1;
    const y = this.scanline;
    
    if (x >= 0 && x < 256 && y >= 0 && y < 240) {
      const bgColor = this.getBackgroundPixel(x, y);
      const spResult = this.getSpritePixel(x, y);
      
      let color = bgColor;
      if (spResult.color > 0 && (bgColor === 0 || !spResult.priority)) {
        color = spResult.color;
      }
      
      this.frameBuffer[y * 256 + x] = NES_PALETTE[color % 64];
    }
  }
  
  private getBackgroundPixel(_x: number, _y: number): number {
    const fineX = this.x;
    const coarseY = (this.v & 0x03E0) >> 5;
    const coarseX = (this.v & 0x001F);
    
    const nameTable = (this.v & 0x0C00) >> 10;
    const nameTableAddr = 0x2000 | (nameTable << 10) | (coarseY << 5) | coarseX;
    const tileIndex = this.bus.ppuRead(nameTableAddr);
    
    const patternTable = (this.ctrl & 0x10) >> 4;
    const fineY = (this.v & 0x7000) >> 12;
    const tileAddr = (patternTable << 12) | (tileIndex << 4) | fineY;
    
    const lo = this.bus.ppuRead(tileAddr);
    const hi = this.bus.ppuRead(tileAddr + 8);
    const bit = 7 - fineX;
    const pixel = ((hi >> bit) & 1) << 1 | ((lo >> bit) & 1);
    
    if (pixel === 0) return 0;
    
    const attrTableAddr = 0x23C0 | (nameTable << 10) | ((coarseY >> 2) << 3) | (coarseX >> 2);
    const attr = this.bus.ppuRead(attrTableAddr);
    const shift = ((coarseY & 2) << 1) | (coarseX & 2);
    const palette = (attr >> shift) & 0x03;
    
    return (palette << 2) | pixel;
  }
  
  private getSpritePixel(x: number, y: number): { color: number; priority: boolean } {
    const spriteHeight = (this.ctrl & 0x20) ? 16 : 8;
    
    for (let i = 0; i < 64; i++) {
      const spriteY = this.oamData[i * 4] + 1;
      const spriteTile = this.oamData[i * 4 + 1];
      const spriteAttr = this.oamData[i * 4 + 2];
      const spriteX = this.oamData[i * 4 + 3];
      
      if (y < spriteY || y >= spriteY + spriteHeight) continue;
      if (x < spriteX || x >= spriteX + 8) continue;
      
      let row = y - spriteY;
      if (spriteAttr & 0x80) row = spriteHeight - 1 - row;
      
      let tile = spriteTile;
      if (spriteHeight === 16) {
        if (row >= 8) {
          tile = spriteTile | 1;
          row -= 8;
        } else {
          tile = spriteTile & 0xFE;
        }
      }
      
      const patternTable = this.ctrl & 0x08 ? 1 : 0;
      const tileAddr = (patternTable << 12) | (tile << 4) | row;
      
      const lo = this.bus.ppuRead(tileAddr);
      const hi = this.bus.ppuRead(tileAddr + 8);
      
      let col = x - spriteX;
      if (spriteAttr & 0x40) col = 7 - col;
      
      const bit = 7 - col;
      const pixel = ((hi >> bit) & 1) << 1 | ((lo >> bit) & 1);
      
      if (pixel === 0) continue;
      
      if (i === 0 && !this.sprite0Hit && x < 255) {
        this.sprite0Hit = true;
        this.status |= 0x40;
      }
      
      const palette = 0x10 | ((spriteAttr & 0x03) << 2) | pixel;
      return { color: palette, priority: (spriteAttr & 0x20) !== 0 };
    }
    
    return { color: 0, priority: false };
  }
  
  private incrementX(): void {
    if ((this.v & 0x001F) === 31) {
      this.v &= ~0x001F;
      this.v ^= 0x0400;
    } else {
      this.v++;
    }
  }
  
  private incrementY(): void {
    if ((this.v & 0x7000) !== 0x7000) {
      this.v += 0x1000;
    } else {
      this.v &= ~0x7000;
      let y = (this.v & 0x03E0) >> 5;
      if (y === 29) {
        y = 0;
        this.v ^= 0x0800;
      } else if (y === 31) {
        y = 0;
      } else {
        y++;
      }
      this.v = (this.v & ~0x03E0) | (y << 5);
    }
  }
  
  private transferX(): void {
    this.v = (this.v & ~0x041F) | (this.t & 0x041F);
  }
  
  private transferY(): void {
    this.v = (this.v & ~0x7BE0) | (this.t & 0x7BE0);
  }
  
  read(addr: number): number {
    addr &= 0x0007;
    let data = 0;
    
    switch (addr) {
      case 2:
        data = this.status | 0x1F;
        this.w = false;
        this.status &= ~0x80;
        this.vBlank = false;
        break;
      case 4:
        data = this.oamData[this.oamAddr];
        break;
      case 7: {
        const vAddr = this.v & 0x3FFF;
        const tmpData = this.bus.ppuRead(this.v);
        
        if (vAddr >= 0x3F00) {
          data = tmpData;
          this.dataBuffer = this.bus.ppuRead(vAddr - 0x1000);
        } else {
          data = this.dataBuffer;
          this.dataBuffer = tmpData;
        }
        
        if ((this.ctrl & 0x04)) {
          this.v += 32;
        } else {
          this.v += 1;
        }
        break;
      }
    }
    
    this.w = false;
    return data;
  }
  
  write(addr: number, value: number): void {
    addr &= 0x0007;
    
    switch (addr) {
      case 0:
        this.ctrl = value;
        this.nmiOutput = (value & 0x80) !== 0;
        this.t = (this.t & ~0x0C00) | ((value & 0x03) << 10);
        break;
      case 1:
        this.mask = value;
        break;
      case 3:
        this.oamAddr = value;
        break;
      case 4:
        this.oamData[this.oamAddr++] = value;
        break;
      case 5:
        if (!this.w) {
          this.t = (this.t & ~0x001F) | (value >> 3);
          this.x = value & 0x07;
          this.w = true;
        } else {
          this.t = (this.t & ~0x73E0) | ((value & 0xF8) << 2) | ((value & 0x07) << 12);
          this.w = false;
        }
        break;
      case 6:
        if (!this.w) {
          this.t = (this.t & ~0xFF00) | ((value & 0x3F) << 8);
          this.w = true;
        } else {
          this.t = (this.t & ~0x00FF) | value;
          this.v = this.t;
          this.w = false;
        }
        break;
      case 7:
        this.bus.ppuWrite(this.v, value);
        if ((this.ctrl & 0x04)) {
          this.v += 32;
        } else {
          this.v += 1;
        }
        break;
    }
  }
  
  writeOAM(data: Uint8Array): void {
    this.oamData.set(data);
  }
  
  private mirrorNameTable(addr: number): number {
    const mirroring = this.bus.getMirroring();
    const nameTable = ((addr & 0x0FFF) >> 10) & 0x03;
    const offset = addr & 0x03FF;
    
    switch (mirroring) {
      case 0:
        if (nameTable === 0 || nameTable === 2) return offset;
        return offset | 0x0400;
      case 1:
        if (nameTable === 0 || nameTable === 1) return offset;
        return offset | 0x0400;
      case 4:
        return addr & 0x0FFF;
      default:
        return addr & 0x07FF;
    }
  }
  
  readVRAM(addr: number): number {
    addr &= 0x3FFF;
    
    if (addr < 0x2000) {
      const mapperData = this.bus.getMapperData(addr);
      if (mapperData !== null && mapperData !== undefined) {
        return mapperData;
      }
      return 0;
    } else if (addr < 0x3F00) {
      return this.vram[this.mirrorNameTable(addr)];
    } else {
      addr &= 0x1F;
      if ((addr & 0x13) === 0x10) addr &= 0x0F;
      return this.palette[addr];
    }
  }
  
  writeVRAM(addr: number, value: number): void {
    addr &= 0x3FFF;
    
    if (addr < 0x2000) {
      this.bus.writeMapperData(addr, value);
    } else if (addr < 0x3F00) {
      this.vram[this.mirrorNameTable(addr)] = value;
    } else {
      addr &= 0x1F;
      if ((addr & 0x13) === 0x10) addr &= 0x0F;
      this.palette[addr] = value;
    }
  }
  
  getFrameBuffer(): Uint32Array {
    return this.frameBuffer;
  }
  
  isNMI(): boolean {
    return this.nmiOccurred && this.nmiOutput;
  }
  
  getScanline(): number {
    return this.scanline;
  }
  
  getCycle(): number {
    return this.cycle;
  }
}
