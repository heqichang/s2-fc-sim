import { useState, useEffect } from 'react';
import type { KeyMapping, ControllerState } from '../types/emulator';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  keyMapping: KeyMapping | null;
  onSetKeyMapping: (mapping: KeyMapping) => void;
  volume: number;
  onSetVolume: (volume: number) => void;
}

const BUTTON_NAMES: { key: keyof ControllerState; label: string }[] = [
  { key: 'up', label: '上' },
  { key: 'down', label: '下' },
  { key: 'left', label: '左' },
  { key: 'right', label: '右' },
  { key: 'a', label: 'A' },
  { key: 'b', label: 'B' },
  { key: 'start', label: '开始' },
  { key: 'select', label: '选择' },
];

export function Settings({
  isOpen,
  onClose,
  keyMapping,
  onSetKeyMapping,
  volume,
  onSetVolume,
}: SettingsProps) {
  const [localMapping, setLocalMapping] = useState<KeyMapping>({});
  const [recordingKey, setRecordingKey] = useState<keyof ControllerState | null>(null);
  const [localVolume, setLocalVolume] = useState(volume);

  useEffect(() => {
    if (keyMapping) {
      setLocalMapping(keyMapping);
    }
  }, [keyMapping]);

  useEffect(() => {
    setLocalVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (!recordingKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      if (recordingKey) {
        setLocalMapping(prev => ({
          ...prev,
          [e.code]: recordingKey,
        }));
        setRecordingKey(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [recordingKey]);

  const handleSave = () => {
    onSetKeyMapping(localMapping);
    onSetVolume(localVolume);
    onClose();
  };

  const getKeyLabel = (button: keyof ControllerState): string => {
    const entry = Object.entries(localMapping).find(([_, v]) => v === button);
    return entry?.[0] || '未设置';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-nes-darker rounded-xl p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg text-nes-red">设置</h2>
          <button
            className="text-gray-400 hover:text-white text-xl"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-sm mb-3 text-gray-300">按键映射</h3>
            <div className="space-y-2">
              {BUTTON_NAMES.map(({ key, label }) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">{label}</span>
                  <button
                    className={`px-3 py-1 text-xs rounded ${
                      recordingKey === key
                        ? 'bg-nes-red animate-pulse'
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                    onClick={() => setRecordingKey(key)}
                  >
                    {recordingKey === key ? '按任意键...' : getKeyLabel(key)}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm mb-3 text-gray-300">音量</h3>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={localVolume}
              onChange={(e) => setLocalVolume(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="text-xs text-gray-400 text-center mt-1">
              {Math.round(localVolume * 100)}%
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button className="nes-button-secondary flex-1" onClick={onClose}>
              取消
            </button>
            <button className="nes-button flex-1" onClick={handleSave}>
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
