import { useState, useEffect, useRef, useCallback } from 'react';
import { Bus } from '../emulator/bus';
import { parseINes, validateRom } from '../emulator/rom/ines';
import type { RomData, EmulatorState, KeyMapping } from '../types/emulator';

export function useEmulator() {
  const busRef = useRef<Bus | null>(null);
  const animationRef = useRef<number | null>(null);
  const [state, setState] = useState<EmulatorState>({
    isRunning: false,
    isPaused: false,
    romLoaded: false,
    fps: 0,
  });
  const [romInfo, setRomInfo] = useState<RomData | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fpsRef = useRef({
    frames: 0,
    lastTime: performance.now(),
    current: 0,
  });

  useEffect(() => {
    busRef.current = new Bus();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (busRef.current) {
        busRef.current.controller1.handleKeyDown(e.code);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (busRef.current) {
        busRef.current.controller1.handleKeyUp(e.code);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const loadRom = useCallback(async (file: File) => {
    setError(null);
    
    try {
      const buffer = await file.arrayBuffer();
      const rom = parseINes(buffer);
      const validation = validateRom(rom);
      
      if (!validation.valid) {
        throw new Error(validation.errors.join('\n'));
      }
      
      if (busRef.current) {
        busRef.current.loadRom(rom);
        setRomInfo(rom);
        setState(prev => ({ ...prev, romLoaded: true }));
        busRef.current.getAudioManager().resume();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load ROM');
    }
  }, []);

  const startEmulation = useCallback(() => {
    if (!busRef.current || !busRef.current.isRomLoaded()) return;
    
    setState(prev => ({ ...prev, isRunning: true, isPaused: false }));
    busRef.current.getAudioManager().start();
    runEmulation();
  }, []);

  const runEmulation = useCallback(() => {
    if (!busRef.current) return;

    const CYCLES_PER_FRAME = 29780;
    let cycles = 0;
    
    while (cycles < CYCLES_PER_FRAME) {
      busRef.current.clock();
      cycles++;
    }

    fpsRef.current.frames++;
    const now = performance.now();
    if (now - fpsRef.current.lastTime >= 1000) {
      fpsRef.current.current = fpsRef.current.frames;
      fpsRef.current.frames = 0;
      fpsRef.current.lastTime = now;
      setState(prev => ({ ...prev, fps: fpsRef.current.current }));
    }

    animationRef.current = requestAnimationFrame(runEmulation);
  }, []);

  const pauseEmulation = useCallback(() => {
    setState(prev => ({ ...prev, isPaused: true }));
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    busRef.current?.getAudioManager().stop();
  }, []);

  const resumeEmulation = useCallback(() => {
    setState(prev => ({ ...prev, isPaused: false }));
    busRef.current?.getAudioManager().start();
    runEmulation();
  }, [runEmulation]);

  const resetEmulation = useCallback(() => {
    if (busRef.current) {
      busRef.current.reset();
    }
  }, []);

  const stopEmulation = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: false, isPaused: false }));
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    busRef.current?.getAudioManager().stop();
  }, []);

  const getFrameBuffer = useCallback(() => {
    return busRef.current?.getFrameBuffer() || null;
  }, []);

  const setKeyMapping = useCallback((mapping: KeyMapping) => {
    busRef.current?.controller1.setKeyMapping(mapping);
  }, []);

  const getKeyMapping = useCallback(() => {
    return busRef.current?.controller1.getKeyMapping() || null;
  }, []);

  const setVolume = useCallback((volume: number) => {
    busRef.current?.getAudioManager().setVolume(volume);
  }, []);

  return {
    state,
    romInfo,
    error,
    loadRom,
    startEmulation,
    pauseEmulation,
    resumeEmulation,
    resetEmulation,
    stopEmulation,
    getFrameBuffer,
    setKeyMapping,
    getKeyMapping,
    setVolume,
    bus: busRef.current,
  };
}
