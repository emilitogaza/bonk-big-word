"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { play } from "@/lib/feedback";
import { bouncy, glide } from "@/lib/motion";
import { wordShapes } from "@/lib/shapes";
import { settings, type Team } from "@/lib/store";
import { cn } from "@/lib/utils";
import { markSeen, randomWord } from "@/lib/words";
import { SquishButton } from "./squish";

const WAVE = `M4 12${" q5 -11 10 0 t10 0".repeat(9)}`;

function WordButton({
  text,
  points,
  shape,
  onClick,
  className,
  shapeClassName,
}: {
  text: string;
  points: number;
  shape: string;
  onClick: () => void;
  className: string;
  shapeClassName: string;
}) {
  // A word breaks at its spaces and hyphens, so the longest part sets the size.
  const parts = text.split(/[\s-]+/);
  const longest = Math.max(...parts.map((part) => part.length));
  const fontSize = `min(18cqw, ${84 / longest}cqw, ${58 / parts.length}cqh, 9rem)`;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.93 }}
      transition={bouncy}
      className={cn("relative grid min-h-0 flex-1 place-items-center", className)}
    >
      <motion.span
        className={cn("absolute inset-0", shapeClassName)}
        initial={false}
        animate={{ clipPath: shape }}
        transition={glide}
      />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 [container-type:size]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            className="wide-130 max-w-[86cqw] text-balance font-extrabold leading-[1.08] tracking-[-0.02em]"
            style={{ fontSize }}
            initial={{ opacity: 0, y: 46, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -46, scale: 0.8 }}
            transition={{ ...bouncy, opacity: { duration: 0.15 } }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
        <span className="wide-120 rounded-full bg-white px-4 py-1 font-extrabold text-ink text-lg">
          +{points}
        </span>
      </span>
    </motion.button>
  );
}

export function Round({ team, onEnd }: { team: Team; onEnd: (score: number) => void }) {
  const { roundTime, skipCost } = settings.use();
  const [word, setWord] = useState(() => randomWord(team));
  const [count, setCount] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(roundTime);
  const [asking, setAsking] = useState(false);
  const ended = useRef(false);

  const end = () => {
    if (ended.current) return;
    ended.current = true;
    onEnd(score);
  };

  const onTick = useEffectEvent((deadline: number) => {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setTimeLeft(left);
    if (left === 0) end();
  });

  useEffect(() => {
    const deadline = Date.now() + roundTime * 1000;
    const interval = setInterval(() => onTick(deadline), 200);
    return () => clearInterval(interval);
  }, [roundTime]);

  useEffect(() => {
    if (!asking) return;
    const timeout = setTimeout(() => setAsking(false), 2500);
    return () => clearTimeout(timeout);
  }, [asking]);

  const answer = (points: number, sound: Parameters<typeof play>[0]) => {
    play(sound);
    markSeen(team, word);
    setWord(randomWord(team));
    setCount(count + 1);
    setScore(score + points);
  };

  const clock = `${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, "0")}`;

  return (
    <main
      data-team={team}
      className="safe-screen flex h-dvh flex-col gap-2.5 bg-ground px-3 text-ink"
    >
      <header className="flex h-14 shrink-0 items-center gap-3.5 px-2">
        <motion.button
          type="button"
          aria-label={asking ? "Tap again to end the round" : "End round"}
          onClick={() => (asking ? end() : setAsking(true))}
          whileTap={{ scale: 0.93 }}
          transition={bouncy}
          className="wide-120 h-12 min-w-18 text-left font-bold text-2xl tabular-nums"
        >
          {asking ? "End?" : clock}
        </motion.button>
        <svg
          role="img"
          aria-label="Time left"
          viewBox="0 0 190 24"
          preserveAspectRatio="none"
          className="h-6 min-w-0 flex-1 overflow-visible"
          fill="none"
          strokeWidth={7}
          strokeLinecap="round"
        >
          <path d={WAVE} className="stroke-soft" />
          <path
            d={WAVE}
            pathLength={100}
            strokeDasharray="100 200"
            strokeDashoffset={100 - (timeLeft / roundTime) * 100}
            className="stroke-main transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </svg>
        <p className="wide-120 grid h-14 min-w-15 place-items-center rounded-[20px] bg-main px-2 font-extrabold text-[1.75rem] text-white">
          <motion.span
            key={count}
            initial={count > 0 && { scale: 1.5 }}
            animate={{ scale: 1 }}
            transition={bouncy}
          >
            {String(score).replace("-", "−")}
          </motion.span>
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 landscape:flex-row">
        <WordButton
          text={word.easy}
          points={1}
          shape={wordShapes[count % wordShapes.length]}
          onClick={() => answer(1, "easy")}
          className="text-easy-ink"
          shapeClassName="bg-easy"
        />
        <WordButton
          text={word.hard}
          points={3}
          shape={wordShapes[(count + 2) % wordShapes.length]}
          onClick={() => answer(3, "hard")}
          className="text-hard-ink"
          shapeClassName="bg-hard"
        />
      </div>

      <div className="wide-135 flex h-[clamp(4rem,11.4dvh,6rem)] shrink-0 gap-1.5 text-[1.75rem]">
        <SquishButton
          grow={1}
          corners={[48, 20, 20, 48]}
          onClick={() => answer(-1, "bonk")}
          className="h-full bg-deep text-white"
        >
          <span>
            Bonk <span className="text-lg">−1</span>
          </span>
        </SquishButton>
        <SquishButton
          grow={1}
          corners={[20, 48, 48, 20]}
          onClick={() => answer(-skipCost, "skip")}
          className="h-full bg-soft"
        >
          <span>
            Skip <span className="text-lg">{skipCost ? "−1" : "0"}</span>
          </span>
        </SquishButton>
      </div>
    </main>
  );
}
