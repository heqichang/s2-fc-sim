import { CPU } from './cpu';

export function executeInstruction(cpu: CPU, opcode: number): number {
  switch (opcode) {
    case 0x00: return BRK(cpu);
    case 0x01: return ORA(cpu, 'IZX');
    case 0x05: return ORA(cpu, 'ZP0');
    case 0x06: return ASL(cpu, 'ZP0');
    case 0x08: return PHP(cpu);
    case 0x09: return ORA(cpu, 'IMM');
    case 0x0A: return ASL(cpu, 'ACC');
    case 0x0D: return ORA(cpu, 'ABS');
    case 0x0E: return ASL(cpu, 'ABS');
    
    case 0x10: return BPL(cpu);
    case 0x11: return ORA(cpu, 'IZY');
    case 0x15: return ORA(cpu, 'ZPX');
    case 0x16: return ASL(cpu, 'ZPX');
    case 0x18: return CLC(cpu);
    case 0x19: return ORA(cpu, 'ABY');
    case 0x1D: return ORA(cpu, 'ABX');
    case 0x1E: return ASL(cpu, 'ABX');
    
    case 0x20: return JSR(cpu);
    case 0x21: return AND(cpu, 'IZX');
    case 0x24: return BIT(cpu, 'ZP0');
    case 0x25: return AND(cpu, 'ZP0');
    case 0x26: return ROL(cpu, 'ZP0');
    case 0x28: return PLP(cpu);
    case 0x29: return AND(cpu, 'IMM');
    case 0x2A: return ROL(cpu, 'ACC');
    case 0x2C: return BIT(cpu, 'ABS');
    case 0x2D: return AND(cpu, 'ABS');
    case 0x2E: return ROL(cpu, 'ABS');
    
    case 0x30: return BMI(cpu);
    case 0x31: return AND(cpu, 'IZY');
    case 0x35: return AND(cpu, 'ZPX');
    case 0x36: return ROL(cpu, 'ZPX');
    case 0x38: return SEC(cpu);
    case 0x39: return AND(cpu, 'ABY');
    case 0x3D: return AND(cpu, 'ABX');
    case 0x3E: return ROL(cpu, 'ABX');
    
    case 0x40: return RTI(cpu);
    case 0x41: return EOR(cpu, 'IZX');
    case 0x45: return EOR(cpu, 'ZP0');
    case 0x46: return LSR(cpu, 'ZP0');
    case 0x48: return PHA(cpu);
    case 0x49: return EOR(cpu, 'IMM');
    case 0x4A: return LSR(cpu, 'ACC');
    case 0x4C: return JMP(cpu, 'ABS');
    case 0x4D: return EOR(cpu, 'ABS');
    case 0x4E: return LSR(cpu, 'ABS');
    
    case 0x50: return BVC(cpu);
    case 0x51: return EOR(cpu, 'IZY');
    case 0x55: return EOR(cpu, 'ZPX');
    case 0x56: return LSR(cpu, 'ZPX');
    case 0x58: return CLI(cpu);
    case 0x59: return EOR(cpu, 'ABY');
    case 0x5D: return EOR(cpu, 'ABX');
    case 0x5E: return LSR(cpu, 'ABX');
    
    case 0x60: return RTS(cpu);
    case 0x61: return ADC(cpu, 'IZX');
    case 0x65: return ADC(cpu, 'ZP0');
    case 0x66: return ROR(cpu, 'ZP0');
    case 0x68: return PLA(cpu);
    case 0x69: return ADC(cpu, 'IMM');
    case 0x6A: return ROR(cpu, 'ACC');
    case 0x6C: return JMP(cpu, 'IND');
    case 0x6D: return ADC(cpu, 'ABS');
    case 0x6E: return ROR(cpu, 'ABS');
    
    case 0x70: return BVS(cpu);
    case 0x71: return ADC(cpu, 'IZY');
    case 0x75: return ADC(cpu, 'ZPX');
    case 0x76: return ROR(cpu, 'ZPX');
    case 0x78: return SEI(cpu);
    case 0x79: return ADC(cpu, 'ABY');
    case 0x7D: return ADC(cpu, 'ABX');
    case 0x7E: return ROR(cpu, 'ABX');
    
    case 0x81: return STA(cpu, 'IZX');
    case 0x84: return STY(cpu, 'ZP0');
    case 0x85: return STA(cpu, 'ZP0');
    case 0x86: return STX(cpu, 'ZP0');
    case 0x88: return DEY(cpu);
    case 0x8A: return TXA(cpu);
    case 0x8C: return STY(cpu, 'ABS');
    case 0x8D: return STA(cpu, 'ABS');
    case 0x8E: return STX(cpu, 'ABS');
    
    case 0x90: return BCC(cpu);
    case 0x91: return STA(cpu, 'IZY');
    case 0x94: return STY(cpu, 'ZPX');
    case 0x95: return STA(cpu, 'ZPX');
    case 0x96: return STX(cpu, 'ZPY');
    case 0x98: return TYA(cpu);
    case 0x99: return STA(cpu, 'ABY');
    case 0x9A: return TXS(cpu);
    case 0x9D: return STA(cpu, 'ABX');
    
    case 0xA0: return LDY(cpu, 'IMM');
    case 0xA1: return LDA(cpu, 'IZX');
    case 0xA2: return LDX(cpu, 'IMM');
    case 0xA4: return LDY(cpu, 'ZP0');
    case 0xA5: return LDA(cpu, 'ZP0');
    case 0xA6: return LDX(cpu, 'ZP0');
    case 0xA8: return TAY(cpu);
    case 0xA9: return LDA(cpu, 'IMM');
    case 0xAA: return TAX(cpu);
    case 0xAC: return LDY(cpu, 'ABS');
    case 0xAD: return LDA(cpu, 'ABS');
    case 0xAE: return LDX(cpu, 'ABS');
    
    case 0xB0: return BCS(cpu);
    case 0xB1: return LDA(cpu, 'IZY');
    case 0xB4: return LDY(cpu, 'ZPX');
    case 0xB5: return LDA(cpu, 'ZPX');
    case 0xB6: return LDX(cpu, 'ZPY');
    case 0xB8: return CLV(cpu);
    case 0xB9: return LDA(cpu, 'ABY');
    case 0xBA: return TSX(cpu);
    case 0xBC: return LDY(cpu, 'ABX');
    case 0xBD: return LDA(cpu, 'ABX');
    case 0xBE: return LDX(cpu, 'ABY');
    
    case 0xC0: return CPY(cpu, 'IMM');
    case 0xC1: return CMP(cpu, 'IZX');
    case 0xC4: return CPY(cpu, 'ZP0');
    case 0xC5: return CMP(cpu, 'ZP0');
    case 0xC6: return DEC(cpu, 'ZP0');
    case 0xC8: return INY(cpu);
    case 0xC9: return CMP(cpu, 'IMM');
    case 0xCA: return DEX(cpu);
    case 0xCC: return CPY(cpu, 'ABS');
    case 0xCD: return CMP(cpu, 'ABS');
    case 0xCE: return DEC(cpu, 'ABS');
    
    case 0xD0: return BNE(cpu);
    case 0xD1: return CMP(cpu, 'IZY');
    case 0xD5: return CMP(cpu, 'ZPX');
    case 0xD6: return DEC(cpu, 'ZPX');
    case 0xD8: return CLD(cpu);
    case 0xD9: return CMP(cpu, 'ABY');
    case 0xDD: return CMP(cpu, 'ABX');
    case 0xDE: return DEC(cpu, 'ABX');
    
    case 0xE0: return CPX(cpu, 'IMM');
    case 0xE1: return SBC(cpu, 'IZX');
    case 0xE4: return CPX(cpu, 'ZP0');
    case 0xE5: return SBC(cpu, 'ZP0');
    case 0xE6: return INC(cpu, 'ZP0');
    case 0xE8: return INX(cpu);
    case 0xE9: return SBC(cpu, 'IMM');
    case 0xEA: return NOP(cpu);
    case 0xEC: return CPX(cpu, 'ABS');
    case 0xED: return SBC(cpu, 'ABS');
    case 0xEE: return INC(cpu, 'ABS');
    
    case 0xF0: return BEQ(cpu);
    case 0xF1: return SBC(cpu, 'IZY');
    case 0xF5: return SBC(cpu, 'ZPX');
    case 0xF6: return INC(cpu, 'ZPX');
    case 0xF8: return SED(cpu);
    case 0xF9: return SBC(cpu, 'ABY');
    case 0xFD: return SBC(cpu, 'ABX');
    case 0xFE: return INC(cpu, 'ABX');
    
    default:
      return NOP(cpu);
  }
}

function BRK(cpu: CPU): number {
  cpu.pushStack((cpu.PC + 1) >> 8);
  cpu.pushStack((cpu.PC + 1) & 0xFF);
  cpu.setFlag(4, true);
  cpu.pushStack(cpu.P);
  cpu.setFlag(2, true);
  cpu.PC = cpu.readWord(0xFFFE);
  return 7;
}

function NOP(_cpu: CPU): number {
  return 2;
}

function ORA(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  cpu.A |= val;
  cpu.setZN(cpu.A);
  return cpu.getCycles();
}

function AND(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  cpu.A &= val;
  cpu.setZN(cpu.A);
  return cpu.getCycles();
}

function EOR(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  cpu.A ^= val;
  cpu.setZN(cpu.A);
  return cpu.getCycles();
}

function ADC(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  const c = cpu.getFlag(0) ? 1 : 0;
  const result = cpu.A + val + c;
  cpu.setFlag(1, (result & 0xFF) === 0);
  cpu.setFlag(7, (result & 0x80) !== 0);
  cpu.setFlag(6, ((cpu.A ^ result) & (val ^ result) & 0x80) !== 0);
  cpu.setFlag(0, result > 0xFF);
  cpu.A = result & 0xFF;
  return cpu.getCycles();
}

function SBC(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  const c = cpu.getFlag(0) ? 1 : 0;
  const result = cpu.A - val - (1 - c);
  cpu.setFlag(1, (result & 0xFF) === 0);
  cpu.setFlag(7, (result & 0x80) !== 0);
  cpu.setFlag(6, ((cpu.A ^ result) & ((~val) ^ result) & 0x80) !== 0);
  cpu.setFlag(0, result >= 0);
  cpu.A = result & 0xFF;
  return cpu.getCycles();
}

function CMP(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  const result = cpu.A - val;
  cpu.setFlag(0, result >= 0);
  cpu.setZN(result & 0xFF);
  return cpu.getCycles();
}

function CPX(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  const result = cpu.X - val;
  cpu.setFlag(0, result >= 0);
  cpu.setZN(result & 0xFF);
  return cpu.getCycles();
}

function CPY(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  const result = cpu.Y - val;
  cpu.setFlag(0, result >= 0);
  cpu.setZN(result & 0xFF);
  return cpu.getCycles();
}

function DEC(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  let val = cpu.read(addr);
  val = (val - 1) & 0xFF;
  cpu.write(addr, val);
  cpu.setZN(val);
  return cpu.getCycles();
}

function INC(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  let val = cpu.read(addr);
  val = (val + 1) & 0xFF;
  cpu.write(addr, val);
  cpu.setZN(val);
  return cpu.getCycles();
}

function ASL(cpu: CPU, mode: string): number {
  if (mode === 'ACC') {
    cpu.setFlag(0, (cpu.A & 0x80) !== 0);
    cpu.A = (cpu.A << 1) & 0xFF;
    cpu.setZN(cpu.A);
    return 2;
  }
  const addr = cpu.getAddress(mode);
  let val = cpu.read(addr);
  cpu.setFlag(0, (val & 0x80) !== 0);
  val = (val << 1) & 0xFF;
  cpu.write(addr, val);
  cpu.setZN(val);
  return cpu.getCycles();
}

function LSR(cpu: CPU, mode: string): number {
  if (mode === 'ACC') {
    cpu.setFlag(0, (cpu.A & 0x01) !== 0);
    cpu.A = cpu.A >> 1;
    cpu.setZN(cpu.A);
    return 2;
  }
  const addr = cpu.getAddress(mode);
  let val = cpu.read(addr);
  cpu.setFlag(0, (val & 0x01) !== 0);
  val = val >> 1;
  cpu.write(addr, val);
  cpu.setZN(val);
  return cpu.getCycles();
}

function ROL(cpu: CPU, mode: string): number {
  if (mode === 'ACC') {
    const carry = cpu.getFlag(0) ? 1 : 0;
    cpu.setFlag(0, (cpu.A & 0x80) !== 0);
    cpu.A = ((cpu.A << 1) | carry) & 0xFF;
    cpu.setZN(cpu.A);
    return 2;
  }
  const addr = cpu.getAddress(mode);
  let val = cpu.read(addr);
  const carry = cpu.getFlag(0) ? 1 : 0;
  cpu.setFlag(0, (val & 0x80) !== 0);
  val = ((val << 1) | carry) & 0xFF;
  cpu.write(addr, val);
  cpu.setZN(val);
  return cpu.getCycles();
}

function ROR(cpu: CPU, mode: string): number {
  if (mode === 'ACC') {
    const carry = cpu.getFlag(0) ? 0x80 : 0;
    cpu.setFlag(0, (cpu.A & 0x01) !== 0);
    cpu.A = (cpu.A >> 1) | carry;
    cpu.setZN(cpu.A);
    return 2;
  }
  const addr = cpu.getAddress(mode);
  let val = cpu.read(addr);
  const carry = cpu.getFlag(0) ? 0x80 : 0;
  cpu.setFlag(0, (val & 0x01) !== 0);
  val = (val >> 1) | carry;
  cpu.write(addr, val);
  cpu.setZN(val);
  return cpu.getCycles();
}

function LDA(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  cpu.A = cpu.read(addr);
  cpu.setZN(cpu.A);
  return cpu.getCycles();
}

function LDX(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  cpu.X = cpu.read(addr);
  cpu.setZN(cpu.X);
  return cpu.getCycles();
}

function LDY(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  cpu.Y = cpu.read(addr);
  cpu.setZN(cpu.Y);
  return cpu.getCycles();
}

function STA(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  cpu.write(addr, cpu.A);
  return cpu.getCycles();
}

function STX(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  cpu.write(addr, cpu.X);
  return cpu.getCycles();
}

function STY(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  cpu.write(addr, cpu.Y);
  return cpu.getCycles();
}

function TAX(cpu: CPU): number {
  cpu.X = cpu.A;
  cpu.setZN(cpu.X);
  return 2;
}

function TAY(cpu: CPU): number {
  cpu.Y = cpu.A;
  cpu.setZN(cpu.Y);
  return 2;
}

function TXA(cpu: CPU): number {
  cpu.A = cpu.X;
  cpu.setZN(cpu.A);
  return 2;
}

function TYA(cpu: CPU): number {
  cpu.A = cpu.Y;
  cpu.setZN(cpu.A);
  return 2;
}

function TSX(cpu: CPU): number {
  cpu.X = cpu.SP;
  cpu.setZN(cpu.X);
  return 2;
}

function TXS(cpu: CPU): number {
  cpu.SP = cpu.X;
  return 2;
}

function PHA(cpu: CPU): number {
  cpu.pushStack(cpu.A);
  return 3;
}

function PLA(cpu: CPU): number {
  cpu.A = cpu.popStack();
  cpu.setZN(cpu.A);
  return 4;
}

function PHP(cpu: CPU): number {
  cpu.pushStack(cpu.P | 0x30);
  return 3;
}

function PLP(cpu: CPU): number {
  cpu.P = cpu.popStack();
  cpu.setFlag(5, true);
  return 4;
}

function JMP(cpu: CPU, mode: string): number {
  cpu.PC = cpu.getAddress(mode);
  return mode === 'IND' ? 5 : 3;
}

function JSR(cpu: CPU): number {
  const returnAddr = cpu.PC + 1;
  cpu.pushStack(returnAddr >> 8);
  cpu.pushStack(returnAddr & 0xFF);
  cpu.PC = cpu.readWord(cpu.PC);
  return 6;
}

function RTS(cpu: CPU): number {
  cpu.PC = cpu.popStack() | (cpu.popStack() << 8);
  cpu.PC++;
  return 6;
}

function RTI(cpu: CPU): number {
  cpu.P = cpu.popStack();
  cpu.setFlag(5, true);
  cpu.PC = cpu.popStack() | (cpu.popStack() << 8);
  return 6;
}

function BCC(cpu: CPU): number {
  return branch(cpu, !cpu.getFlag(0));
}

function BCS(cpu: CPU): number {
  return branch(cpu, cpu.getFlag(0));
}

function BEQ(cpu: CPU): number {
  return branch(cpu, cpu.getFlag(1));
}

function BNE(cpu: CPU): number {
  return branch(cpu, !cpu.getFlag(1));
}

function BMI(cpu: CPU): number {
  return branch(cpu, cpu.getFlag(7));
}

function BPL(cpu: CPU): number {
  return branch(cpu, !cpu.getFlag(7));
}

function BVC(cpu: CPU): number {
  return branch(cpu, !cpu.getFlag(6));
}

function BVS(cpu: CPU): number {
  return branch(cpu, cpu.getFlag(6));
}

function branch(cpu: CPU, condition: boolean): number {
  const offset = cpu.read(cpu.PC);
  cpu.PC++;
  if (condition) {
    const oldPC = cpu.PC;
    cpu.PC += offset < 0x80 ? offset : offset - 0x100;
    return (oldPC & 0xFF00) !== (cpu.PC & 0xFF00) ? 4 : 3;
  }
  return 2;
}

function CLC(cpu: CPU): number {
  cpu.setFlag(0, false);
  return 2;
}

function CLD(cpu: CPU): number {
  cpu.setFlag(3, false);
  return 2;
}

function CLI(cpu: CPU): number {
  cpu.setFlag(2, false);
  return 2;
}

function CLV(cpu: CPU): number {
  cpu.setFlag(6, false);
  return 2;
}

function SEC(cpu: CPU): number {
  cpu.setFlag(0, true);
  return 2;
}

function SED(cpu: CPU): number {
  cpu.setFlag(3, true);
  return 2;
}

function SEI(cpu: CPU): number {
  cpu.setFlag(2, true);
  return 2;
}

function DEX(cpu: CPU): number {
  cpu.X = (cpu.X - 1) & 0xFF;
  cpu.setZN(cpu.X);
  return 2;
}

function DEY(cpu: CPU): number {
  cpu.Y = (cpu.Y - 1) & 0xFF;
  cpu.setZN(cpu.Y);
  return 2;
}

function INX(cpu: CPU): number {
  cpu.X = (cpu.X + 1) & 0xFF;
  cpu.setZN(cpu.X);
  return 2;
}

function INY(cpu: CPU): number {
  cpu.Y = (cpu.Y + 1) & 0xFF;
  cpu.setZN(cpu.Y);
  return 2;
}

function BIT(cpu: CPU, mode: string): number {
  const addr = cpu.getAddress(mode);
  const val = cpu.read(addr);
  cpu.setFlag(1, (cpu.A & val) === 0);
  cpu.setFlag(6, (val & 0x40) !== 0);
  cpu.setFlag(7, (val & 0x80) !== 0);
  return cpu.getCycles();
}
