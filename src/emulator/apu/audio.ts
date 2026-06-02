export class AudioManager {
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private sampleBuffer: number[] = [];
  private lastSample: number = 0;
  
  private bufferSize: number = 4096;
  private sampleRate: number = 44100;
  private initialized: boolean = false;
  
  constructor() {
  }
  
  private initAudio(): void {
    if (this.initialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.sampleRate = this.audioContext.sampleRate;
      
      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.value = 0.3;
      
      this.scriptProcessor = this.audioContext.createScriptProcessor(
        this.bufferSize,
        0,
        1
      );
      
      this.scriptProcessor.onaudioprocess = (e) => {
        this.fillAudioBuffer(e);
      };
      
      this.scriptProcessor.connect(this.gainNode);
      this.gainNode.connect(this.audioContext.destination);
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }
  
  private fillAudioBuffer(e: AudioProcessingEvent): void {
    const output = e.outputBuffer.getChannelData(0);
    
    for (let i = 0; i < output.length; i++) {
      if (this.sampleBuffer.length > 0) {
        this.lastSample = this.sampleBuffer.shift() || 0;
      }
      output[i] = this.lastSample * 0.5;
    }
  }
  
  start(): void {
    if (!this.initialized) {
      this.initAudio();
    }
    
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
  
  stop(): void {
    // Stop audio playback
  }
  
  queueSample(sample: number): void {
    if (this.sampleBuffer.length < this.bufferSize * 2) {
      this.sampleBuffer.push(sample);
    }
  }
  
  setVolume(volume: number): void {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
    }
  }
  
  getSampleRate(): number {
    return this.sampleRate;
  }
  
  isAudioReady(): boolean {
    return this.audioContext !== null;
  }
  
  resume(): void {
    if (!this.initialized) {
      this.initAudio();
    }
    
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
}
