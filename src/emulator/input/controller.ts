import type { ControllerState, KeyMapping } from '../../types/emulator';

const DEFAULT_KEY_MAPPING: KeyMapping = {
  'ArrowUp': 'up',
  'ArrowDown': 'down',
  'ArrowLeft': 'left',
  'ArrowRight': 'right',
  'KeyZ': 'a',
  'KeyX': 'b',
  'ShiftRight': 'select',
  'Enter': 'start',
};

export class Controller {
  private state: ControllerState = {
    a: false,
    b: false,
    select: false,
    start: false,
    up: false,
    down: false,
    left: false,
    right: false,
  };
  
  private keyMapping: KeyMapping;
  private strobe: boolean = false;
  private shiftRegister: number = 0;
  
  constructor(customMapping?: KeyMapping) {
    this.keyMapping = { ...DEFAULT_KEY_MAPPING, ...customMapping };
  }
  
  setKeyMapping(mapping: KeyMapping): void {
    this.keyMapping = { ...DEFAULT_KEY_MAPPING, ...mapping };
  }
  
  getKeyMapping(): KeyMapping {
    return { ...this.keyMapping };
  }
  
  handleKeyDown(code: string): void {
    const button = this.keyMapping[code];
    if (button) {
      this.state[button] = true;
    }
  }
  
  handleKeyUp(code: string): void {
    const button = this.keyMapping[code];
    if (button) {
      this.state[button] = false;
    }
  }
  
  setState(state: Partial<ControllerState>): void {
    Object.assign(this.state, state);
  }
  
  getState(): ControllerState {
    return { ...this.state };
  }
  
  write(value: number): void {
    this.strobe = (value & 0x01) !== 0;
    if (this.strobe) {
      this.shiftRegister = this.packState();
    }
  }
  
  read(): number {
    if (this.strobe) {
      return this.state.a ? 1 : 0;
    }
    
    const value = this.shiftRegister & 0x01;
    this.shiftRegister >>= 1;
    this.shiftRegister |= 0x80;
    return value;
  }
  
  private packState(): number {
    let result = 0;
    result |= this.state.a ? 0x01 : 0;
    result |= this.state.b ? 0x02 : 0;
    result |= this.state.select ? 0x04 : 0;
    result |= this.state.start ? 0x08 : 0;
    result |= this.state.up ? 0x10 : 0;
    result |= this.state.down ? 0x20 : 0;
    result |= this.state.left ? 0x40 : 0;
    result |= this.state.right ? 0x80 : 0;
    return result;
  }
  
  reset(): void {
    this.state = {
      a: false,
      b: false,
      select: false,
      start: false,
      up: false,
      down: false,
      left: false,
      right: false,
    };
    this.strobe = false;
    this.shiftRegister = 0;
  }
}
