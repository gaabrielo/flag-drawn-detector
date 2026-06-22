import { motion } from 'motion/react';
import { BrushIcon, EraserIcon, ReturnIcon, TrashIcon } from '../utils/icons';

const COLORS = [
  '#e63329',
  '#1d4fd7',
  '#1a9c46',
  '#f5c518',
  '#f97316',
  '#7c3aed',
  '#0f172a',
  '#ffffff',
];

const SIZES = [3, 6, 12];

interface Props {
  color: string;
  setColor: (c: string) => void;
  brushSize: number | null;
  setBrushSize: (s: number | null) => void;
  eraser: boolean;
  setEraser: (e: boolean) => void;
  fillTool: boolean;
  setFillTool: (f: boolean) => void;
  onUndo: () => void;
  onClear: () => void;
  disabled: boolean;
}

const toolBtn =
  'sketchy flex h-12 w-12 items-center justify-center bg-white text-xl p-1.5 ' +
  'shadow-[3px_3px_0_#443c38] disabled:opacity-40';

export default function Toolbar(p: Props) {
  return (
    <div className="flex flex-col gap-4">
      {/* cores */}
      <div className="flex flex-wrap gap-2">
        {COLORS.map((c) => (
          <motion.button
            key={c}
            aria-label={`cor ${c}`}
            disabled={p.disabled}
            whileHover={{ scale: 1.15, rotate: -6 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              p.setColor(c);
              p.setEraser(false);
            }}
            className="h-9 w-9 rounded-full border-[3px] border-ink shadow-[2px_2px_0_#443c38]"
            style={{ backgroundColor: c }}
            animate={{
              scale: p.color === c && !p.eraser ? 1.2 : 1,
              y: p.color === c && !p.eraser ? -4 : 0,
            }}
          />
        ))}
      </div>

      {/* espessura */}
      <div className="flex items-center gap-2">
        {SIZES.map((s) => (
          <motion.button
            key={s}
            disabled={p.disabled}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              p.setBrushSize(s);
              p.setFillTool(false);
            }}
            className={`${toolBtn} ${p.brushSize === s ? 'bg-yellow-200' : ''}`}
          >
            <span
              className="rounded-full bg-ink"
              style={{ width: s * 2.2, height: s * 2.2 }}
            />
          </motion.button>
        ))}

        <motion.button
          disabled={p.disabled}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            p.setFillTool(!p.fillTool);
            p.setBrushSize(null);
          }}
          className={`${toolBtn} ${p.fillTool ? 'bg-yellow-200' : ''}`}
        >
          <BrushIcon />
        </motion.button>
      </div>

      {/* ferramentas */}
      <div className="flex gap-2">
        <motion.button
          title="Borracha"
          disabled={p.disabled}
          whileHover={{ rotate: -8 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            p.setEraser(!p.eraser);
            p.setFillTool(false);
          }}
          className={`${toolBtn} ${p.eraser ? 'bg-pink-200!' : ''}`}
        >
          <EraserIcon />
        </motion.button>
        <motion.button
          title="Desfazer"
          disabled={p.disabled}
          whileHover={{ rotate: 8 }}
          whileTap={{ scale: 0.9 }}
          onClick={p.onUndo}
          className={toolBtn}
        >
          <ReturnIcon />
        </motion.button>
        <motion.button
          title="Limpar tudo"
          disabled={p.disabled}
          whileHover={{ rotate: -8 }}
          whileTap={{ scale: 0.9 }}
          onClick={p.onClear}
          className={toolBtn}
        >
          <TrashIcon />
        </motion.button>
      </div>
    </div>
  );
}
