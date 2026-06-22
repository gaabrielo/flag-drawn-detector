import { motion } from 'motion/react';
import type { FlagResult } from '../api/service';
import { codeToFlagEmoji } from '../utils/flags';

interface Props {
  results: FlagResult[];
  croppedImage: string;
  onReset: () => void;
}

export default function ResultCard({ results, croppedImage, onReset }: Props) {
  const result = results[0];
  console.log('Results ===>', results);

  return (
    <motion.div
      className="sketchy flex flex-col items-center gap-4 bg-white p-6 shadow-[8px_8px_0_#443c38]"
      initial={{ opacity: 0, scale: 0.6, rotate: -4 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, scale: 0.6, rotate: 4 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    >
      <motion.span
        className="text-7xl"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.3, 1] }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        {codeToFlagEmoji(result.code)}
      </motion.span>

      <h2 className="font-display text-3xl">{result.country}</h2>

      <p className="text-sm font-bold text-ink/60">
        confidence: {result.confidence.toFixed(0)}%
      </p>

      <img
        src={croppedImage}
        alt="Seu desenho recortado"
        className="max-h-32 rounded-lg border-[3px] border-ink"
      />

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.92 }}
        onClick={onReset}
        className="sketchy bg-yellow-300 px-6 py-2 font-display text-lg shadow-[4px_4px_0_#443c38]"
      >
        draw again ✏️
      </motion.button>
    </motion.div>
  );
}
