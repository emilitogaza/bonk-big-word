import orangeWords01 from "@/app/words/orange/words-01.json";
import orangeWords02 from "@/app/words/orange/words-02.json";
import purpleWords01 from "@/app/words/purple/words-01.json";
import purpleWords02 from "@/app/words/purple/words-02.json";
import { seenWords, type Team } from "./store";

export interface Word {
  easy: string;
  hard: string;
}

const allWords: Record<Team, Word[]> = {
  orange: [...orangeWords01.words, ...orangeWords02.words],
  purple: [...purpleWords01.words, ...purpleWords02.words],
};

const keyOf = (team: Team, word: Word) => `${team}-${word.easy}-${word.hard}`;

export function randomWord(team: Team): Word {
  const seen = new Set(seenWords.get());
  const unseen = allWords[team].filter((word) => !seen.has(keyOf(team, word)));
  const pool = unseen.length > 0 ? unseen : allWords[team];
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Marks a word as seen. When a team has seen every word, its list starts over. */
export function markSeen(team: Team, word: Word) {
  const seen = new Set(seenWords.get()).add(keyOf(team, word));
  const done = allWords[team].every((other) => seen.has(keyOf(team, other)));
  seenWords.set(done ? [...seen].filter((key) => !key.startsWith(`${team}-`)) : [...seen]);
}
