interface ControlPanelProps {
  isRunning: boolean;
  isPaused: boolean;
  fps: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onStop: () => void;
  onSettings: () => void;
}

export function ControlPanel({
  isRunning,
  isPaused,
  fps,
  onStart,
  onPause,
  onResume,
  onReset,
  onStop,
  onSettings,
}: ControlPanelProps) {
  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isRunning ? 'bg-green-500' : 'bg-gray-600'}`} />
          <span className="text-xs text-gray-400">
            {isRunning ? (isPaused ? '已暂停' : '运行中') : '待机'}
          </span>
        </div>
        <div className="text-xs text-gray-400">
          FPS: <span className="text-green-400">{fps}</span>
        </div>
      </div>
      
      <div className="flex gap-3">
        {!isRunning ? (
          <button className="nes-button" onClick={onStart}>
            ▶ 开始
          </button>
        ) : (
          <>
            {isPaused ? (
              <button className="nes-button" onClick={onResume}>
                ▶ 继续
              </button>
            ) : (
              <button className="nes-button-secondary" onClick={onPause}>
                ⏸ 暂停
              </button>
            )}
            <button className="nes-button-secondary" onClick={onReset}>
              ↻ 重置
            </button>
            <button className="nes-button-secondary" onClick={onStop}>
              ■ 停止
            </button>
          </>
        )}
        <button className="nes-button-secondary" onClick={onSettings}>
          ⚙ 设置
        </button>
      </div>
    </div>
  );
}
