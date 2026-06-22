import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import ScannerOverlay from './ScannerOverlay';

export interface DrawingBoardHandle {
  getCanvas: () => HTMLCanvasElement | null;
  undo: () => void;
  clear: () => void;
}

interface Props {
  color: string;
  brushSize: number | null;
  eraser: boolean;
  fillTool: boolean;
  scanning: boolean;
  disabled: boolean;
}

const DrawingBoard = forwardRef<DrawingBoardHandle, Props>(
  ({ color, brushSize: bSize, eraser, fillTool, scanning, disabled }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const undoStack = useRef<ImageData[]>([]);
    const [hasInk, setHasInk] = useState(false);
    const brushSize = bSize ?? 6;

    // resolução interna nítida (dpr)
    useEffect(() => {
      const canvas = canvasRef.current!;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    }, []);

    const ctx = () =>
      canvasRef.current!.getContext('2d', { willReadFrequently: true })!;

    const getPos = (e: React.PointerEvent) => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    const floodFill = (startX: number, startY: number, fillColor: string) => {
      const canvas = canvasRef.current!;
      const c = ctx();
      const imageData = c.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const width = canvas.width;
      const height = canvas.height;

      const startIdx = (Math.floor(startY) * width + Math.floor(startX)) * 4;
      const startR = data[startIdx];
      const startG = data[startIdx + 1];
      const startB = data[startIdx + 2];
      const startA = data[startIdx + 3];

      const fillRgb = hexToRgb(fillColor);
      if (!fillRgb) return;

      if (
        startR === fillRgb.r &&
        startG === fillRgb.g &&
        startB === fillRgb.b &&
        startA === 255
      )
        return;

      const stack: [number, number][] = [[startX, startY]];
      const visited = new Uint8Array(width * height);

      const colorMatch = (idx: number) => {
        return (
          data[idx] === startR &&
          data[idx + 1] === startG &&
          data[idx + 2] === startB &&
          data[idx + 3] === startA
        );
      };

      while (stack.length > 0) {
        const [x, y] = stack.pop()!;
        const px = Math.floor(x);
        const py = Math.floor(y);

        if (
          px < 0 ||
          px >= width ||
          py < 0 ||
          py >= height ||
          visited[py * width + px]
        )
          continue;

        const idx = (py * width + px) * 4;
        if (!colorMatch(idx)) continue;

        visited[py * width + px] = 1;
        data[idx] = fillRgb.r;
        data[idx + 1] = fillRgb.g;
        data[idx + 2] = fillRgb.b;
        data[idx + 3] = 255;

        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }

      c.putImageData(imageData, 0, 0);
      setHasInk(true);
    };

    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
          }
        : null;
    };

    const pushUndo = () => {
      const canvas = canvasRef.current!;
      const c = ctx();
      undoStack.current.push(c.getImageData(0, 0, canvas.width, canvas.height));
      if (undoStack.current.length > 25) undoStack.current.shift();
    };

    const onPointerDown = (e: React.PointerEvent) => {
      if (disabled) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const c = ctx();
      const { x, y } = getPos(e);

      if (fillTool) {
        pushUndo();
        floodFill(x, y, color);
        drawing.current = false;
        return;
      }

      pushUndo();
      drawing.current = true;
      setHasInk(true);
      c.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
      c.strokeStyle = color;
      c.lineWidth = (eraser ? brushSize * 3 : brushSize) * 2;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 0.01, y + 0.01);
      c.stroke();
    };

    const onPointerMove = (e: React.PointerEvent) => {
      if (!drawing.current) return;
      const { x, y } = getPos(e);
      const c = ctx();
      c.lineTo(x, y);
      c.stroke();
    };

    const onPointerUp = () => (drawing.current = false);

    const undo = useCallback(() => {
      const prev = undoStack.current.pop();
      if (!prev) return;
      ctx().putImageData(prev, 0, 0);
    }, []);

    const clear = useCallback(() => {
      const canvas = canvasRef.current!;
      pushUndo();
      ctx().clearRect(0, 0, canvas.width, canvas.height);
      setHasInk(false);
    }, []);

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current,
      undo,
      clear,
    }));

    return (
      <motion.div
        className="sketchy dotted-grid relative h-full w-full overflow-hidden bg-white shadow-[8px_8px_0_#443c38]"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* placeholder */}
        <AnimatePresence>
          {!hasInk && (
            <motion.div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2"
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.25 }}
            >
              <motion.span
                className="text-6xl"
                animate={{ rotate: [-6, 6, -6] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                🎨
              </motion.span>
              <p className="font-display text-2xl text-ink/60">draw the flag</p>
            </motion.div>
          )}
        </AnimatePresence>

        <canvas
          ref={canvasRef}
          className={`h-full w-full touch-none ${
            disabled
              ? 'cursor-wait'
              : eraser
                ? 'cursor-cell'
                : fillTool
                  ? 'cursor-crosshair'
                  : 'cursor-crosshair'
          }`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        />

        <AnimatePresence>{scanning && <ScannerOverlay />}</AnimatePresence>
      </motion.div>
    );
  },
);

export default DrawingBoard;
