"use client";

import { House } from "lucide-react";
import { motion } from "motion/react";
import { bouncy } from "@/lib/motion";
import { burst } from "@/lib/shapes";
import { otherTeam, type Scores, settings, type Team, teamName } from "@/lib/store";
import { SquishButton, SquishLink } from "./squish";

export function BigScore({ score, className }: { score: number; className: string }) {
  const text = String(score).replace("-", "−");
  return (
    <motion.div
      className={`relative grid aspect-square place-items-center overflow-hidden [container-type:inline-size] ${className}`}
      initial={{ y: 60, scale: 0.7 }}
      animate={{ y: 0, scale: 1 }}
      transition={bouncy}
    >
      <span className="absolute inset-0 animate-turn bg-current" style={{ clipPath: burst }} />
      <span
        className="wide-125 relative font-[850] leading-none tracking-[-0.05em]"
        style={{ fontSize: `${[48, 46, 33, 26][Math.min(text.length, 4) - 1]}cqw` }}
      >
        {text}
      </span>
    </motion.div>
  );
}

export function RoundOver({
  team,
  score,
  totals,
  onNext,
}: {
  team: Team;
  score: number;
  totals: Scores;
  onNext: () => void;
}) {
  const saved = settings.use();
  const name = teamName(team, saved);
  const next = teamName(otherTeam(team), saved);
  const lastGo = saved.goal > 0 && team === "orange" && totals.orange >= saved.goal;

  return (
    <main data-team={team} className="bg-ground text-ink">
      <div className="safe-screen mx-auto flex h-dvh max-w-lg flex-col items-center justify-between gap-4 px-5">
        <h1 className="wide-135 pt-4 text-center font-[850] text-[min(2.9rem,11.5vw,7dvh)] leading-[1.1] tracking-[-0.03em]">
          Time up,
          <span
            className="block whitespace-nowrap"
            style={{ fontSize: `min(1em, ${94 / name.length}vw, ${27 / name.length}rem)` }}
          >
            {name}
          </span>
        </h1>

        <BigScore
          score={score}
          className="w-[min(100%,max(20dvh,calc(100dvh-21rem)))] shrink-0 text-easy [&>span:last-child]:text-easy-ink"
        />

        <div className="wide-115 flex flex-col items-center gap-2 font-bold">
          <p className="flex gap-6 whitespace-nowrap text-[min(1.375rem,4.6vw)]">
            <span>
              {teamName("orange", saved)} {totals.orange}
            </span>
            <span>
              {teamName("purple", saved)} {totals.purple}
            </span>
          </p>
          {saved.goal > 0 && (
            <p className="font-semibold text-lg">
              {lastGo ? `${next} get one last go` : `Play to ${saved.goal}`}
            </p>
          )}
        </div>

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
            onClick={onNext}
            className="wide-125 h-full min-w-0 flex-1 whitespace-nowrap bg-deep text-white"
            style={{ fontSize: `min(1.625rem, ${86 / (next.length + 6)}vw)` }}
          >
            Next: {next}
          </SquishButton>
        </div>
      </div>
    </main>
  );
}
