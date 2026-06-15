import { motion } from 'motion/react';

export default function ScannerOverlay() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[1.4rem]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* tinta verde pulsante */}
      <motion.div
        className="absolute inset-0 bg-emerald-400/20"
        animate={{ opacity: [0.05, 0.2, 0.05] }}
        transition={{ duration: 1.4, repeat: Infinity, delay: 0.7 }}
      />
      {/* linha do scanner */}
      <motion.div
        className="absolute left-0 right-0 h-24"
        style={{
          background:
            'linear-gradient(to bottom, transparent, rgba(16,185,129,0.35) 70%, rgba(16,185,129,0.9))',
        }}
        initial={{ top: '-15%' }}
        animate={{ top: ['-15%', '100%'] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="absolute bottom-0 h-[3px] w-full bg-emerald-400 shadow-[0_0_16px_4px_rgba(16,185,129,0.8)]" />
      </motion.div>
      {/* cantos de mira */}
      {(
        [
          'top-3 left-3',
          'top-3 right-3',
          'bottom-3 left-3',
          'bottom-3 right-3',
        ] as const
      ).map((pos, i) => (
        <motion.div
          key={pos}
          className={`absolute ${pos} h-8 w-8 border-emerald-500 ${
            i === 0
              ? 'border-t-4 border-l-4 rounded-tl-lg'
              : i === 1
                ? 'border-t-4 border-r-4 rounded-tr-lg'
                : i === 2
                  ? 'border-b-4 border-l-4 rounded-bl-lg'
                  : 'border-b-4 border-r-4 rounded-br-lg'
          }`}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </motion.div>
  );
}
