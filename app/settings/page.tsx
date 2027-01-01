"use client";

import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useId, useState } from "react";
import { SquishButton, SquishLink } from "@/components/squish";
import { play } from "@/lib/feedback";
import { bouncy, glide } from "@/lib/motion";
import { newGame, type Settings, seenWords, settings, type Team } from "@/lib/store";
import { cn } from "@/lib/utils";

function update(change: Partial<Settings>) {
  settings.set({ ...settings.get(), ...change });
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="wide-115 pl-1 font-bold">{label}</h2>
      {children}
    </section>
  );
}

function Choice({
  label,
  value,
  options,
  onPick,
  small,
}: {
  label: string;
  value: number;
  options: [value: number, label: string][];
  onPick: (value: number) => void;
  small?: boolean;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset can't be a flex row in every browser
    <div role="group" aria-label={label} className={cn("flex gap-1", small ? "h-12" : "h-15")}>
      {options.map(([option, text], index) => {
        const on = option === value;
        const left = on || index === 0 ? 30 : 12;
        const right = on || index === options.length - 1 ? 30 : 12;
        return (
          <SquishButton
            key={option}
            aria-pressed={on}
            corners={[left, right, right, left]}
            grow={(on ? 1.3 : 1) * (text.length > 3 ? 1.25 : 1)}
            onClick={() => onPick(option)}
            className={cn(
              "wide-110 h-full whitespace-nowrap transition-colors duration-200",
              small ? "text-lg" : "text-xl",
              on ? "bg-lilac-700 text-white" : "bg-lilac-200 text-lilac-900",
            )}
          >
            {text}
          </SquishButton>
        );
      })}
    </div>
  );
}

function Switch({
  label,
  note,
  on,
  onFlip,
  className,
}: {
  label: string;
  note?: string;
  on: boolean;
  onFlip: (on: boolean) => void;
  className?: string;
}) {
  const noteId = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      aria-describedby={note && noteId}
      onClick={() => onFlip(!on)}
      className={cn(
        "flex h-16 items-center justify-between rounded-xl bg-white pr-3.5 pl-5 text-left",
        className,
      )}
    >
      <span className="flex flex-col">
        <span className="wide-115 font-bold text-lg leading-tight">{label}</span>
        {note && (
          <span id={noteId} className="wide-105 font-medium text-lilac-600 text-sm">
            {note}
          </span>
        )}
      </span>
      <span
        className={cn(
          "h-10 w-16 rounded-full p-1 transition-colors duration-200",
          on ? "bg-lilac-700" : "bg-lilac-300",
        )}
      >
        <motion.span
          className={cn("block size-8 rounded-full", on ? "bg-white" : "bg-lilac-600")}
          initial={false}
          animate={{ x: on ? 24 : 0, scale: on ? 1 : 0.7 }}
          transition={bouncy}
        />
      </span>
    </button>
  );
}

function NameField({ team, className }: { team: Team; className: string }) {
  const { names } = settings.use();
  const fallback = team === "orange" ? "Orange" : "Purple";
  return (
    <input
      type="text"
      aria-label={`${fallback} team name`}
      placeholder={fallback}
      maxLength={10}
      autoComplete="off"
      enterKeyHint="done"
      value={names[team]}
      onChange={(event) => update({ names: { ...names, [team]: event.target.value } })}
      className={cn(
        "wide-110 h-15 min-w-0 flex-1 px-3.5 font-bold text-base text-ink placeholder:text-ink placeholder:opacity-75",
        className,
      )}
      data-team={team}
    />
  );
}

/** Asks "Sure?" on the first tap and resets on the second. */
function ResetButton({
  label,
  corners,
  onReset,
}: {
  label: string;
  corners: [number, number, number, number];
  onReset: () => void;
}) {
  const [step, setStep] = useState<"idle" | "sure" | "done">("idle");

  const handleClick = () => {
    if (step === "sure") onReset();
    setStep(step === "sure" ? "done" : "sure");
  };

  return (
    <SquishButton
      corners={corners}
      grow={1}
      onClick={handleClick}
      onBlur={() => setStep("idle")}
      className={cn(
        "wide-115 h-15 text-lg transition-colors duration-200",
        step === "sure" ? "bg-[#b93a12] text-white" : "bg-lilac-200 text-lilac-900",
      )}
    >
      <span aria-live="polite">{{ idle: label, sure: "Sure?", done: "Done" }[step]}</span>
    </SquishButton>
  );
}

export default function SettingsPage() {
  const { roundTime, goal, skipCost, sound, vibration } = settings.use();

  return (
    <main className="safe-screen mx-auto min-h-dvh max-w-md px-4">
      <motion.div
        className="flex flex-col gap-4.5"
        initial={{ y: 60, scale: 0.9 }}
        animate={{ y: 0, scale: 1 }}
        transition={glide}
      >
        <header className="flex items-center gap-3.5">
          <SquishLink
            href="/"
            aria-label="Back"
            corners={30}
            className="size-15 bg-lilac-200 text-lilac-900"
          >
            <ArrowLeft size={28} strokeWidth={2.4} aria-hidden />
          </SquishLink>
          <h1 className="wide-135 font-[850] text-4xl tracking-[-0.03em]">Settings</h1>
        </header>

        <Group label="Round time, seconds">
          <Choice
            label="Round time, seconds"
            value={roundTime}
            options={[
              [30, "30"],
              [60, "60"],
              [90, "90"],
              [120, "120"],
            ]}
            onPick={(value) => update({ roundTime: value })}
          />
        </Group>

        <Group label="Play to">
          <Choice
            label="Play to"
            value={goal}
            options={[
              [25, "25"],
              [50, "50"],
              [100, "100"],
              [0, "No end"],
            ]}
            onPick={(value) => update({ goal: value })}
          />
        </Group>

        <Group label="Team names">
          <div className="flex gap-1">
            <NameField team="orange" className="rounded-r-xl rounded-l-[30px] bg-soft" />
            <NameField team="purple" className="rounded-r-[30px] rounded-l-xl bg-soft" />
          </div>
        </Group>

        <div className="flex flex-col gap-1">
          <div className="flex h-16 items-center justify-between rounded-t-[28px] rounded-b-xl bg-white pr-2 pl-5">
            <h2 className="wide-115 font-bold text-lg">Skip costs</h2>
            <div className="w-33">
              <Choice
                small
                label="Skip costs"
                value={skipCost}
                options={[
                  [0, "0"],
                  [1, "−1"],
                ]}
                onPick={(value) => update({ skipCost: value })}
              />
            </div>
          </div>
          <Switch
            label="Sound"
            on={sound}
            onFlip={(on) => {
              update({ sound: on });
              if (on) play("easy");
            }}
          />
          <Switch
            label="Vibration"
            note="Not on iPhone"
            on={vibration}
            onFlip={(on) => update({ vibration: on })}
            className="rounded-b-[28px]"
          />
        </div>

        <Group label="Reset">
          <div className="flex gap-1">
            <ResetButton label="Scores" corners={[30, 12, 12, 30]} onReset={newGame} />
            <ResetButton
              label="Seen words"
              corners={[12, 30, 30, 12]}
              onReset={() => seenWords.set([])}
            />
          </div>
        </Group>
      </motion.div>
    </main>
  );
}
