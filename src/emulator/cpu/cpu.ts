import { executeInstruction } from './instructions';
import { AddressingMode, INSTRUCTION_CYCLES } from './addressing';
import type { Bus } from '../bus';

export class CPU {
  A: number = 0x00;
  X: number = 0x00;
  Y: number = 0x00;
  PC: number = 0x0000;
  SP: number = 0xFD;
  P: number = 0x24;

  private bus: Bus;
  private cycles: number = 0;
  private stallCycles: number = 0;
  private currentOpcode: number = 0;
  private nmiPending: boolean = false;
  private irqPending: boolean = false;

  constructor(bus: Bus) {
    this.bus = bus;
  }

  reset(): void {
    this.A = 0x00;
    this.X = 0x00;
    this.Y = 0x00;
    this.SP = 0xFD;
    this.P = 0x24;
    this.PC = this.readWord(0xFFFC);
    this.cycles = 0;
    this.stallCycles = 0;
    this.currentOpcode = 0;
    this.nmiPending = false;
    this.irqPending = false;
  }

  triggerNmi(): void {
    this.nmiPending = true;
  }

  triggerIrq(): void {
    this.irqPending = true;
  }

  private handleNmi(): void {
    this.pushStack(this.PC >> 8);
    this.pushStack(this.PC & 0xFF);
    this.pushStack(this.P | 0x20);
    this.setFlag(2, true);
    this.PC = this.readWord(0xFFFA);
    this.cycles = 7;
  }

  private handleIrq(): void {
    this.pushStack(this.PC >> 8);
    this.pushStack(this.PC & 0xFF);
    this.pushStack(this.P | 0x20);
    this.setFlag(2, true);
    this.PC = this.readWord(0xFFFE);
    this.cycles = 7;
  }

  clock(): number {
    if (this.stallCycles > 0) {
      this.stallCycles--;
      return 1;
    }

    if (this.cycles === 0) {
      if (this.nmiPending) {
        this.nmiPending = false;
        this.handleNmi();
        this.cycles--;
        return 1;
      }

      if (this.irqPending && !this.getFlag(2)) {
        this.irqPending = false;
        this.handleIrq();
        this.cycles--;
        return 1;
      }

      this.currentOpcode = this.read(this.PC);
      this.PC++;
      this.cycles = executeInstruction(this, this.currentOpcode);
    }

    this.cycles--;
    return 1;
  }

  stall(cycles: number): void {
    this.stallCycles += cycles;
  }

  read(addr: number): number {
    return this.bus.cpuRead(addr);
  }

  write(addr: number, value: number): void {
    this.bus.cpuWrite(addr, value);
  }

  readWord(addr: number): number {
    const lo = this.read(addr);
    const hi = this.read((addr + 1) & 0xFFFF);
    return (hi << 8) | lo;
  }

  pushStack(value: number): void {
    this.write(0x100 + this.SP, value);
    this.SP = (this.SP - 1) & 0xFF;
  }

  popStack(): number {
    this.SP = (this.SP + 1) & 0xFF;
    return this.read(0x100 + this.SP);
  }

  getFlag(bit: number): boolean {
    return (this.P & (1 << bit)) !== 0;
  }

  setFlag(bit: number, value: boolean): void {
    if (value) {
      this.P |= (1 << bit);
    } else {
      this.P &= ~(1 << bit);
    }
  }

  setZN(value: number): void {
    this.setFlag(1, value === 0);
    this.setFlag(7, (value & 0x80) !== 0);
  }

  getAddress(mode: string): number {
    switch (mode as unknown as AddressingMode) {
      case AddressingMode.IMP:
      case AddressingMode.ACC:
        return 0;
      case AddressingMode.IMM:
        return this.PC++;
      case AddressingMode.ZP0:
        return this.read(this.PC++) & 0x00FF;
      case AddressingMode.ZPX:
        return (this.read(this.PC++) + this.X) & 0x00FF;
      case AddressingMode.ZPY:
        return (this.read(this.PC++) + this.Y) & 0x00FF;
      case AddressingMode.REL:
        return this.PC++;
      case AddressingMode.ABS: {
        const addr = this.readWord(this.PC);
        this.PC += 2;
        return addr;
      }
      case AddressingMode.ABX: {
        const addr = this.readWord(this.PC);
        this.PC += 2;
        return (addr + this.X) & 0xFFFF;
      }
      case AddressingMode.ABY: {
        const addr = this.readWord(this.PC);
        this.PC += 2;
        return (addr + this.Y) & 0xFFFF;
      }
      case AddressingMode.IND: {
        const ptr = this.readWord(this.PC);
        this.PC += 2;
        const lo = this.read(ptr);
        const hi = this.read((ptr & 0xFF00) | ((ptr + 1) & 0x00FF));
        return (hi << 8) | lo;
      }
      case AddressingMode.IZX: {
        const ptr = (this.read(this.PC++) + this.X) & 0x00FF;
        const lo = this.read(ptr);
        const hi = this.read((ptr + 1) & 0x00FF);
        return (hi << 8) | lo;
      }
      case AddressingMode.IZY: {
        const ptr = this.read(this.PC++);
        const lo = this.read(ptr);
        const hi = this.read((ptr + 1) & 0x00FF);
        return ((hi << 8) | lo) + this.Y;
      }
      default:
        return 0;
    }
  }

  getCycles(): number {
    return INSTRUCTION_CYCLES[this.currentOpcode] || 2;
  }

  getCyclesRemaining(): number {
    return this.cycles;
  }
}
