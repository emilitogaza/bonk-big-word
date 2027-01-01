"use client";

import { useEffect, useState } from "react";
import { Round } from "@/components/round";
import { RoundOver } from "@/components/round-over";
import { Win } from "@/components/win";
import { play } from "@/lib/feedback";
import {
  newGame,
  otherTeam,
  type Scores,
  scores,
  settings,
  type Team,
  turn,
  useHydrated,
} from "@/lib/store";

type Stage =
  | { name: "round"; team: Team; round: number }
  | { name: "over"; team: Team; round: number; score: number; totals: Scores }
  | { name: "win"; round: number; totals: Scores };

/** The team from a link like /play?purple, or else the team whose turn it is. */
function firstTeam(): Team {
  const params = new URLSearchParams(window.location.search);
  if (params.has("purple")) return "purple";
  if (params.has("orange")) return "orange";
  return turn.get();
}

function Game() {
  const [stage, setStage] = useState<Stage>(() => ({ name: "round", team: firstTeam(), round: 0 }));

  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", "/play");
  }, []);

  const startRound = (team: Team) => {
    turn.set(team);
    setStage({ name: "round", team, round: stage.round + 1 });
  };

  const endRound = (team: Team, score: number) => {
    const { goal } = settings.get();
    const before = scores.get();
    const totals = { ...before, [team]: before[team] + score };
    // Purple goes second, so a game only ends after purple and both teams get as many turns.
    const won =
      goal > 0 &&
      team === "purple" &&
      totals.orange !== totals.purple &&
      Math.max(totals.orange, totals.purple) >= goal;

    play(won ? "win" : "end");
    if (won) {
      newGame();
      setStage({ name: "win", round: stage.round, totals });
    } else {
      scores.set(totals);
      turn.set(otherTeam(team));
      setStage({ name: "over", team, round: stage.round, score, totals });
    }
  };

  if (stage.name === "win") {
    return <Win totals={stage.totals} onAgain={() => startRound("orange")} />;
  }

  if (stage.name === "over") {
    return (
      <RoundOver
        team={stage.team}
        score={stage.score}
        totals={stage.totals}
        onNext={() => startRound(otherTeam(stage.team))}
      />
    );
  }

  return (
    <Round key={stage.round} team={stage.team} onEnd={(score) => endRound(stage.team, score)} />
  );
}

export default function Play() {
  return useHydrated() ? <Game /> : null;
}
