import type { Transition } from "motion/react";

export const bouncy = { type: "spring", stiffness: 420, damping: 16 } satisfies Transition;
export const glide = { type: "spring", stiffness: 260, damping: 22 } satisfies Transition;
