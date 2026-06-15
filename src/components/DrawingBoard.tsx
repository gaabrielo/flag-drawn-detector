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
  brushSize: number;
  eraser: boolean;
  scanning: boolean;
  disabled: boolean;
}

const DrawingBoard = forwardRef<DrawingBoardHandle, Props>(
  ({ color, brushSize, eraser, scanning, disabled }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const undoStack = useRef<ImageData[]>([]);
    const [hasInk, setHasInk] = useState(false);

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

    const pushUndo = () => {
      const canvas = canvasRef.current!;
      const c = ctx();
      undoStack.current.push(c.getImageData(0, 0, canvas.width, canvas.height));
      if (undoStack.current.length > 25) undoStack.current.shift();
    };

    const onPointerDown = (e: React.PointerEvent) => {
      if (disabled) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pushUndo();
      drawing.current = true;
      setHasInk(true);
      const c = ctx();
      const { x, y } = getPos(e);
      c.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
      c.strokeStyle = color;
      c.lineWidth = (eraser ? brushSize * 3 : brushSize) * 2;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 0.01, y + 0.01); // permite "pontos"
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
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3"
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
              <p className="font-display text-2xl text-ink/60">
                draw the flag <u>here</u>
              </p>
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
