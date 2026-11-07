import React, { useRef, useState, useEffect } from 'react';
import { Brush, Eraser, RotateCcw, Check, X } from 'lucide-react';

interface DrawingCanvasProps {
  onSave: (drawingDataUrl: string) => void;
  onCancel: () => void;
}

export function DrawingCanvas({ onSave, onCancel }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState<'brush' | 'eraser'>('brush');
  const [color, setColor] = useState('#2b2118');
  const [size, setSize] = useState(4);
  const [hasContent, setHasContent] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0]!.clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0]!.clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (mode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = size * 3;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    setHasContent(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasContent(false);
  };

  const handleFinish = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasContent) {
      onCancel();
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#faf7f2] border border-[#e8dfd1] rounded-3xl p-5 shadow-2xl flex flex-col items-center max-w-2xl w-full">
        {/* Top Control Bar */}
        <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-[#e8dfd1]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('brush')}
              className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold ${
                mode === 'brush' ? 'bg-[#2b2118] text-white' : 'bg-white text-[#2b2118] border border-[#e8dfd1]'
              }`}
            >
              <Brush className="w-4 h-4" />
              <span>Pen</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('eraser')}
              className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold ${
                mode === 'eraser' ? 'bg-[#2b2118] text-white' : 'bg-white text-[#2b2118] border border-[#e8dfd1]'
              }`}
            >
              <Eraser className="w-4 h-4" />
              <span>Eraser</span>
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              className="p-2 rounded-xl bg-white border border-[#e8dfd1] text-xs font-semibold text-[#8c7b6f] hover:text-red-600 flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>

          {/* Color palette */}
          <div className="flex items-center gap-1.5">
            {['#2b2118', '#e07a5f', '#3d5a80', '#2a9d8f', '#e76f51', '#c77dff'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setMode('brush');
                }}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  color === c && mode === 'brush' ? 'scale-125 border-black shadow' : 'border-white'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {/* Size slider */}
          <div className="flex items-center gap-2 text-xs text-[#5a483c]">
            <span>Size</span>
            <input
              type="range"
              min="2"
              max="20"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-20 accent-[#e07a5f]"
            />
          </div>
        </div>

        {/* Canvas */}
        <div className="relative rounded-2xl bg-white border border-[#e8dfd1] shadow-inner overflow-hidden cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={600}
            height={400}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="touch-none w-[340px] sm:w-[580px] h-[340px]"
          />
        </div>

        {/* Bottom Actions */}
        <div className="w-full flex items-center justify-between pt-4 mt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-[#e8dfd1] bg-white text-xs font-bold text-[#5a483c] hover:bg-[#ebdccc] flex items-center gap-1.5"
          >
            <X className="w-4 h-4" />
            <span>Cancel</span>
          </button>
          <button
            type="button"
            onClick={handleFinish}
            disabled={!hasContent}
            className="px-6 py-2.5 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-40"
          >
            <Check className="w-4 h-4" />
            <span>Add Drawing to Page</span>
          </button>
        </div>
      </div>
    </div>
  );
}
