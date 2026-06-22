import { useRef, useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import DrawingBoard, {
  type DrawingBoardHandle,
} from './components/DrawingBoard';
import Toolbar from './components/Toolbar';
import FlagCycler from './components/FlagCycler';
import ResultCard from './components/ResultCard';
import { identifyFlag, type FlagResult } from './api/service';
import { cropDrawing } from './utils/image';
import { LoadingIcon, MagnifierGlassIcon } from './utils/icons';

type Status = 'idle' | 'scanning' | 'result';

export default function App() {
  const boardRef = useRef<DrawingBoardHandle>(null);
  const [color, setColor] = useState('#e63329');
  const [brushSize, setBrushSize] = useState<number | null>(6);
  const [eraser, setEraser] = useState(false);
  const [fillTool, setFillTool] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<FlagResult[] | null>(null);
  const [cropped, setCropped] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        boardRef.current?.undo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleIdentify = async () => {
    const canvas = boardRef.current?.getCanvas();
    if (!canvas) return;

    const image = cropDrawing(canvas);
    if (!image) {
      setError('Draw a flag first! ✏️');
      setTimeout(() => setError(null), 2500);
      return;
    }

    setCropped(image);
    setStatus('scanning');
    const res = await identifyFlag(image);
    setResult(res);
    setStatus('result');
  };

  const handleReset = () => {
    boardRef.current?.clear();
    setResult(null);
    setCropped(null);
    setStatus('idle');
  };

  const scanning = status === 'scanning';

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 p-6 lg:flex-row lg:items-stretch lg:gap-14 lg:p-12">
      {/* CANVAS */}
      <section className="h-[70vh] min-h-105 lg:h-auto lg:flex-1">
        <DrawingBoard
          ref={boardRef}
          color={color}
          brushSize={brushSize}
          eraser={eraser}
          fillTool={fillTool}
          scanning={scanning}
          disabled={status !== 'idle'}
        />
      </section>

      {/* PAINEL */}
      <section className="flex flex-col justify-between lg:w-[24rem] lg:py-4">
        <header className="flex flex-col gap-8">
          <h1 className="font-display text-4xl leading-8 lg:text-6xl tracking-tight -mt-8">
            FLAG
            <FlagCycler size="text-6xl lg:text-[6rem] translate-y-3 z-2" />
            <br />
            DETECTOR
          </h1>

          <p className="text-xl font-bold leading-5 text-ink/80">
            Draw the flag of a country.
            <br />
            Don't forget the colors!
          </p>
        </header>

        <AnimatePresence mode="wait">
          {status === 'result' && result && cropped ? (
            <ResultCard
              key="result"
              results={result}
              croppedImage={cropped}
              onReset={handleReset}
            />
          ) : (
            <motion.div
              key="tools"
              className="flex flex-col gap-6"
              exit={{ opacity: 0, y: 16 }}
            >
              <Toolbar
                color={color}
                setColor={setColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                eraser={eraser}
                setEraser={setEraser}
                fillTool={fillTool}
                setFillTool={setFillTool}
                onUndo={() => boardRef.current?.undo()}
                onClear={() => boardRef.current?.clear()}
                disabled={scanning}
              />

              {/* botão identify */}
              <motion.button
                onClick={handleIdentify}
                disabled={scanning}
                whileHover={scanning ? {} : { scale: 1.04 }}
                whileTap={scanning ? {} : { scale: 0.94 }}
                animate={scanning ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={
                  scanning
                    ? { duration: 0.9, repeat: Infinity }
                    : { type: 'spring', stiffness: 400, damping: 17 }
                }
                className={`sketchy flex items-center justify-center gap-3 px-8 py-3 font-display text-2xl shadow-[5px_5px_0_#443c38] ${
                  scanning ? 'bg-emerald-200' : 'bg-white'
                }`}
              >
                {scanning ? (
                  <>
                    <motion.span
                      className="inline-block"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    >
                      <LoadingIcon className="text-ink w-8 h-8" />
                    </motion.span>
                    scanning…
                  </>
                ) : (
                  <>
                    <MagnifierGlassIcon className="text-ink w-8 h-8" /> identify
                  </>
                )}
              </motion.button>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
                    exit={{ opacity: 0 }}
                    className="font-bold text-red-500"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}
