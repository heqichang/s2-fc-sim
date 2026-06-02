import { useState } from 'react';
import { useEmulator } from '../hooks/useEmulator';
import { GameCanvas } from './GameCanvas';
import { RomLoader } from './RomLoader';
import { ControlPanel } from './ControlPanel';
import { Settings } from './Settings';

export function Emulator() {
  const {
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
  } = useEmulator();

  const [showSettings, setShowSettings] = useState(false);
  const [scale] = useState(3);
  const [volume, setVolumeState] = useState(0.3);

  return (
    <div className="min-h-screen bg-nes-dark flex flex-col items-center justify-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-2xl text-nes-red mb-2 pixel-font">FC 模拟器</h1>
        <p className="text-xs text-gray-400">NES Emulator</p>
      </header>

      <main className="flex flex-col items-center">
        {!state.romLoaded ? (
          <RomLoader onLoadRom={loadRom} error={error} />
        ) : (
          <>
            <GameCanvas getFrameBuffer={getFrameBuffer} scale={scale} />
            
            {romInfo && (
              <div className="mt-4 text-xs text-gray-400 text-center">
                <p>Mapper: {romInfo.header.mapper}</p>
                <p>PRG: {romInfo.header.prgSize * 16}KB | CHR: {romInfo.header.chrSize * 8}KB</p>
              </div>
            )}
            
            <ControlPanel
              isRunning={state.isRunning}
              isPaused={state.isPaused}
              fps={state.fps}
              onStart={startEmulation}
              onPause={pauseEmulation}
              onResume={resumeEmulation}
              onReset={resetEmulation}
              onStop={stopEmulation}
              onSettings={() => setShowSettings(true)}
            />
          </>
        )}
      </main>

      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        keyMapping={getKeyMapping()}
        onSetKeyMapping={setKeyMapping}
        volume={volume}
        onSetVolume={(v) => {
          setVolumeState(v);
          setVolume(v);
        }}
      />

      <footer className="mt-8 text-xs text-gray-500 text-center">
        <p>支持 .nes 格式 (iNES) | Mapper 0 (NROM)</p>
      </footer>
    </div>
  );
}
