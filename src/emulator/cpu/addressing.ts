export enum AddressingMode {
  IMP, ACC, IMM, ZP0, ZPX, ZPY,
  REL, ABS, ABX, ABY, IND, IZX, IZY,
}

export const INSTRUCTION_CYCLES: number[] = [
  7,6,2,8,3,3,5,5,3,2,2,2,4,4,6,6,
  2,5,2,8,4,4,6,6,2,4,2,7,4,4,7,7,
  6,6,2,8,3,3,5,5,4,2,2,2,4,4,6,6,
  2,5,2,8,4,4,6,6,2,4,2,7,4,4,7,7,
  6,6,2,8,3,3,5,5,3,2,2,2,3,4,6,6,
  2,5,2,8,4,4,6,6,2,4,2,7,4,4,7,7,
  6,6,2,8,3,3,5,5,4,2,2,2,5,4,6,6,
  2,5,2,8,4,4,6,6,2,4,2,7,4,4,7,7,
  2,6,2,6,3,3,3,3,2,2,2,2,4,4,4,4,
  2,6,2,6,4,4,4,4,2,5,2,5,5,5,5,5,
  2,6,2,6,3,3,3,3,2,2,2,2,4,4,4,4,
  2,5,2,5,4,4,4,4,2,4,2,4,4,4,4,4,
  2,6,2,8,3,3,5,5,2,2,2,2,4,4,6,6,
  2,5,2,8,4,4,6,6,2,4,2,7,4,4,7,7,
  2,6,2,8,3,3,5,5,2,2,2,2,4,4,6,6,
  2,5,2,8,4,4,6,6,2,4,2,7,4,4,7,7,
];

export const INSTRUCTION_MODES: AddressingMode[] = [
  AddressingMode.IMP, AddressingMode.IZX, AddressingMode.IMP, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.ACC, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX,
  AddressingMode.ABS, AddressingMode.IZX, AddressingMode.IMP, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.ACC, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX,
  AddressingMode.IMP, AddressingMode.IZX, AddressingMode.IMP, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.ACC, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX,
  AddressingMode.IMP, AddressingMode.IZX, AddressingMode.IMP, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.ACC, AddressingMode.IMP, AddressingMode.IND, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX,
  AddressingMode.IMM, AddressingMode.IZX, AddressingMode.IMM, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.IMP, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPY, AddressingMode.ZPY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABY, AddressingMode.ABY,
  AddressingMode.IMM, AddressingMode.IZX, AddressingMode.IMM, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.IMP, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPY, AddressingMode.ZPY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABY, AddressingMode.ABY,
  AddressingMode.IMM, AddressingMode.IZX, AddressingMode.IMM, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.IMP, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABX,
  AddressingMode.IMM, AddressingMode.IZX, AddressingMode.IMM, AddressingMode.IZX, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.ZP0, AddressingMode.IMP, AddressingMode.IMM, AddressingMode.IMP, AddressingMode.IMP, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS, AddressingMode.ABS,
  AddressingMode.REL, AddressingMode.IZY, AddressingMode.IMP, AddressingMode.IZY, AddressingMode.ZPX, AddressingMode.ZPX, AddressingMode.ZPY, AddressingMode.ZPY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.IMP, AddressingMode.ABY, AddressingMode.ABX, AddressingMode.ABX, AddressingMode.ABY, AddressingMode.ABY,
];
