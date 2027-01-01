"use client";

import { ArrowRight, Settings } from "lucide-react";
import { motion } from "motion/react";
import { SquishLink } from "@/components/squish";
import { wakeSound } from "@/lib/feedback";
import { bouncy, glide } from "@/lib/motion";
import { clover, cookie } from "@/lib/shapes";
import { scores, settings, type Team, teamName } from "@/lib/store";
import { cn } from "@/lib/utils";

const blobs = {
  orange: { shape: cookie, className: "top-0 left-0" },
  purple: { shape: clover, className: "right-0 bottom-0 [&>span]:[animation-direction:reverse]" },
};

function ScoreBlob({ team }: { team: Team }) {
  const score = scores.use()[team];
  const name = teamName(team, settings.use());
  const { shape, className } = blobs[team];
  const size = [5.2, 5.2, 3.9, 3.1][Math.min(String(score).length, 4) - 1];

  return (
    <motion.div
      data-team={team}
      className={cn(
        "absolute grid aspect-square w-[56.5%] place-items-center overflow-hidden text-easy-ink",
        className,
      )}
      initial={{ scale: 0.6 }}
      animate={{ scale: 1 }}
      transition={{ ...bouncy, delay: team === "orange" ? 0 : 0.06 }}
    >
      <span className="absolute inset-0 animate-turn bg-easy" style={{ clipPath: shape }} />
      <p className="relative flex flex-col items-center gap-1">
        <span
          className="wide-130 font-extrabold leading-[0.9]"
          style={{ fontSize: `${(size / 23) * 100}cqw` }}
        >
          {score}
        </span>
        <span
          className="wide-120 font-bold leading-tight"
          style={{ fontSize: `${Math.min(4.4, 36 / name.length)}cqw` }}
        >
          {name}
        </span>
      </p>
    </motion.div>
  );
}

export default function Home() {
  return (
    <main className="safe-screen mx-auto grid h-dvh max-w-5xl grid-rows-[auto_1fr_auto] gap-4 px-5 md:grid-cols-2 md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-12 md:gap-y-[min(2.5rem,4dvh)] md:px-10">
      <motion.div
        className="relative md:col-start-1 md:row-start-2"
        initial={{ y: 60, scale: 0.9 }}
        animate={{ y: 0, scale: 1 }}
        transition={glide}
      >
        <h1 className="wide-140 font-[850] text-[min(18.6vw,9.4dvh)] leading-[0.9] tracking-[-0.04em] md:text-[min(7.5vw,6rem,14dvh)]">
          Bonk
          <br />
          big
          <br />
          word
        </h1>
        <p className="wide-115 mt-4 max-w-80 font-medium text-xl leading-snug">
          Why say lot word when few word do trick?
        </p>
      </motion.div>

      <SquishLink
        href="/settings"
        aria-label="Settings"
        corners={32}
        className="absolute top-[max(1.25rem,calc(env(safe-area-inset-top)+0.5rem))] right-4 size-16 bg-lilac-200 text-lilac-900 md:right-10"
      >
        <Settings size={28} strokeWidth={2.2} aria-hidden />
      </SquishLink>

      <div className="grid min-h-0 place-items-center [container-type:size] md:col-start-2 md:row-span-4 md:row-start-1">
        <div className="relative aspect-[1.375] w-[min(100cqw,137cqh)] [container-type:inline-size]">
          <ScoreBlob team="orange" />
          <ScoreBlob team="purple" />
        </div>
      </div>

      <SquishLink
        href="/play"
        corners={44}
        onClick={wakeSound}
        className="wide-130 h-[clamp(4rem,10.4dvh,5.5rem)] w-full gap-3 bg-lilac-700 text-[1.75rem] text-white md:col-start-1 md:row-start-3"
      >
        Play now <ArrowRight size={30} strokeWidth={2.6} aria-hidden />
      </SquishLink>
    </main>
  );
}
