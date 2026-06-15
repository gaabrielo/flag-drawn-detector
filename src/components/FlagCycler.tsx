import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FLAG_EMOJIS } from '../utils/flags';

const TRANSITIONS = [
  {
    initial: { rotateY: 90, rotate: 11, opacity: 0, x: 10 },
    animate: { rotateY: 0, rotate: 5, opacity: 1, x: 0 },
    exit: { rotateY: 90, rotate: 5, opacity: 0, x: -10 },
  },
  {
    initial: { rotateY: -90, rotate: 5, opacity: 0, x: -10 },
    animate: { rotateY: 0, rotate: -12, opacity: 1, x: 0 },
    exit: { rotateY: 0, rotate: -12, opacity: 0, x: 0, rotateX: -90, y: -10 },
  },
  {
    initial: { rotateX: -90, rotate: -12, opacity: 0, y: -10 },
    animate: { rotateX: 0, rotate: -3, opacity: 1, y: 0 },
    exit: { rotateX: 90, rotate: -3, opacity: 0, y: 10 },
  },
  {
    initial: { rotateX: -90, rotate: -3, opacity: 0, y: -10 },
    animate: { rotateX: 0, rotate: 11, opacity: 1, y: 0 },
    exit: { rotateX: 0, rotate: 11, opacity: 0, y: 0, rotateY: -90, x: -10 },
  },
];

interface FlagEntry {
  flagIndex: number;
  transition: (typeof TRANSITIONS)[number];
}

export default function FlagCycler({ size = 'text-6xl' }: { size?: string }) {
  const transitionIndexRef = useRef(0);

  const [entry, setEntry] = useState<FlagEntry>({
    flagIndex: 0,
    transition: TRANSITIONS[0],
  });

  useEffect(() => {
    const id = setInterval(() => {
      transitionIndexRef.current =
        (transitionIndexRef.current + 1) % TRANSITIONS.length;

      setEntry((prev) => ({
        flagIndex: (prev.flagIndex + 1) % FLAG_EMOJIS.length,
        transition: TRANSITIONS[transitionIndexRef.current],
      }));
    }, 1600);

    return () => clearInterval(id);
  }, []);

  return (
    <span
      className={`inline-block ${size}`}
      style={{ perspective: 400 }}
      aria-hidden
    >
      <AnimatePresence mode="popLayout">
        <motion.span
          key={entry.flagIndex}
          className="inline-block"
          initial={entry.transition.initial}
          animate={entry.transition.animate}
          exit={entry.transition.exit}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 22,
          }}
        >
          {FLAG_EMOJIS[entry.flagIndex]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
