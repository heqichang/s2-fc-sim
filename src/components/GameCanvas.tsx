import { useEffect, useRef } from 'react';

interface GameCanvasProps {
  getFrameBuffer: () => Uint32Array | null;
  scale?: number;
}

export function GameCanvas({ getFrameBuffer, scale = 3 }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageDataRef = useRef<ImageData | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 256;
    canvas.height = 240;
    canvas.style.width = `${256 * scale}px`;
    canvas.style.height = `${240 * scale}px`;
    
    ctx.imageSmoothingEnabled = false;
    
    imageDataRef.current = ctx.createImageData(256, 240);

    let animationId: number;
    const render = () => {
      const frameBuffer = getFrameBuffer();
      const imageData = imageDataRef.current;
      
      if (frameBuffer && imageData) {
        const data = imageData.data;
        for (let i = 0; i < 256 * 240; i++) {
          const pixel = frameBuffer[i];
          const offset = i * 4;
          data[offset] = (pixel >> 16) & 0xFF;
          data[offset + 1] = (pixel >> 8) & 0xFF;
          data[offset + 2] = pixel & 0xFF;
          data[offset + 3] = 0xFF;
        }
        ctx.putImageData(imageData, 0, 0);
      }
      
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [getFrameBuffer, scale]);

  return (
    <canvas
      ref={canvasRef}
      className="canvas-pixel-perfect border-4 border-gray-700 rounded-lg shadow-2xl"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
