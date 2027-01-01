"use client";

import { House } from "lucide-react";
import { motion } from "motion/react";
import { glide } from "@/lib/motion";
import { clover, scallop, squircle, sunny } from "@/lib/shapes";
import { otherTeam, type Scores, settings, type Team, teamName } from "@/lib/store";
import { BigScore } from "./round-over";
import { SquishButton, SquishLink } from "./squish";

/** Where each piece lands from the middle of the score, and its size, in percent of the score. */
const confetti = [
  { x: -49, y: -51, size: 21, shape: sunny, color: "white" },
  { x: 49, y: -57, size: 25, shape: clover, color: "other" },
  { x: -9, y: -61, size: 13, shape: squircle, color: "deep" },
  { x: -60, y: -2, size: 25, shape: scallop, color: "other" },
  { x: 60, y: -9, size: 18, shape: sunny, color: "white" },
  { x: -48, y: 60, size: 19, shape: clover, color: "deep" },
  { x: 48, y: 67, size: 22, shape: scallop, color: "white" },
  { x: 1, y: 69, size: 15, shape: sunny, color: "other" },
  { x: 22, y: -59, size: 10, shape: scallop, color: "white" },
  { x: -28, y: 72, size: 9, shape: squircle, color: "white" },
];

const colors = { white: "#ffffff", deep: "var(--deep)" };

export function Win({ totals, onAgain }: { totals: Scores; onAgain: () => void }) {
  const saved = settings.use();
  const winner: Team = totals.orange > totals.purple ? "orange" : "purple";
  const loser = otherTeam(winner);
  const name = teamName(winner, saved);
  const otherColor = winner === "orange" ? "#a594ff" : "#ff8a5c";

  return (
    <main data-team={winner} className="relative overflow-hidden bg-easy text-easy-ink">
      <div className="safe-screen relative mx-auto flex h-dvh max-w-lg flex-col items-center justify-between gap-4 px-5">
        <h1
          className="wide-135 pt-3 text-center font-[850] leading-[1.14] tracking-[-0.035em]"
          style={{ fontSize: `min(4rem, 8.5dvh, ${94 / Math.max(6, name.length)}vw)` }}
        >
          <span className="whitespace-nowrap">{name}</span>
          <br />
          win big
        </h1>

        <div className="grid min-h-0 w-full flex-1 place-items-center [container-type:size]">
          <div className="relative w-[min(86cqw,66cqh)] [container-type:inline-size]">
            {confetti.map(({ x, y, size, shape, color }, index) => (
              <motion.span
                key={`${x}:${y}`}
                aria-hidden
                className="absolute"
                style={{
                  left: `${50 + x - size / 2}%`,
                  top: `${50 + y - size / 2}%`,
                  width: `${size}%`,
                  height: `${size}%`,
                  clipPath: shape,
                  background: color === "other" ? otherColor : colors[color as keyof typeof colors],
                }}
                initial={{ x: `${-x}cqw`, y: `${-y}cqw`, scale: 0, rotate: -180 }}
                animate={{ x: "0cqw", y: "0cqw", scale: 1, rotate: 15 }}
                transition={{ ...glide, delay: index * 0.025 }}
              />
            ))}
            <BigScore
              score={totals[winner]}
              className="text-deep [&>span:last-child]:text-hard-ink"
            />
          </div>
        </div>

        <p className="wide-115 font-bold text-[1.375rem]">
          {teamName(loser, saved)} get {totals[loser]}
        </p>

        <div className="flex h-[clamp(4rem,10.4dvh,5.5rem)] w-full shrink-0 gap-2">
          <SquishLink
            href="/"
            aria-label="Home"
            corners={28}
            className="aspect-square h-full bg-soft"
          >
            <House size={28} strokeWidth={2.4} aria-hidden />
          </SquishLink>
          <SquishButton
            corners={44}
            onClick={onAgain}
            className="wide-125 h-full min-w-0 flex-1 bg-deep text-[1.625rem] text-white"
          >
            Play again
          </SquishButton>
        </div>
      </div>
    </main>
  );
}
