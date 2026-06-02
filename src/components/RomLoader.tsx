import { useState, useCallback } from 'react';

interface RomLoaderProps {
  onLoadRom: (file: File) => void;
  error: string | null;
}

export function RomLoader({ onLoadRom, error }: RomLoaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.nes')) {
      onLoadRom(file);
    }
  }, [onLoadRom]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadRom(file);
    }
  }, [onLoadRom]);

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div
        className={`rom-drop-zone flex flex-col items-center justify-center w-full max-w-md cursor-pointer ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <div className="text-6xl mb-4">🎮</div>
        <p className="text-center text-sm mb-2">拖放 .nes ROM 文件到这里</p>
        <p className="text-center text-xs text-gray-400">或点击选择文件</p>
        <input
          id="file-input"
          type="file"
          accept=".nes"
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>
      
      {error && (
        <div className="mt-4 p-4 bg-red-900 bg-opacity-50 border border-red-500 rounded-lg max-w-md">
          <p className="text-red-400 text-xs whitespace-pre-line">{error}</p>
        </div>
      )}
      
      <div className="mt-8 text-center max-w-md">
        <h3 className="text-sm mb-2 text-nes-red">按键说明</h3>
        <div className="text-xs text-gray-400 space-y-1">
          <p>↑↓←→ - 方向键</p>
          <p>Z - A 键</p>
          <p>X - B 键</p>
          <p>Enter - 开始</p>
          <p>右 Shift - 选择</p>
        </div>
      </div>
    </div>
  );
}
