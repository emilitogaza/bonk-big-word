"use client";

import { type HTMLMotionProps, motion } from "motion/react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { bouncy } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Radius in px, or one for each corner from top left and clockwise. */
type Corners = number | [number, number, number, number];

interface SquishProps {
  corners: Corners;
  /** Share of the row. A button in a row also grows while it is pressed. */
  grow?: number;
}

const MotionLink = motion.create(Link);

function radii(corners: Corners) {
  const [topLeft, topRight, bottomRight, bottomLeft] =
    typeof corners === "number" ? [corners, corners, corners, corners] : corners;
  return {
    borderTopLeftRadius: topLeft,
    borderTopRightRadius: topRight,
    borderBottomRightRadius: bottomRight,
    borderBottomLeftRadius: bottomLeft,
  };
}

function squish({ corners, grow }: SquishProps) {
  return {
    initial: false as const,
    animate: { ...radii(corners), ...(grow && { flexGrow: grow }) },
    whileTap: { ...radii(20), scale: 0.94, ...(grow && { flexGrow: grow * 1.25 }) },
    transition: bouncy,
  };
}

const base = "flex shrink-0 items-center justify-center font-bold";
const inRow = "min-w-0 shrink basis-0";

export function SquishButton({
  corners,
  grow,
  className,
  ...props
}: SquishProps & HTMLMotionProps<"button">) {
  return (
    <motion.button
      type="button"
      className={cn(base, grow && inRow, className)}
      {...squish({ corners, grow })}
      {...props}
    />
  );
}

export function SquishLink({
  corners,
  grow,
  className,
  ...props
}: SquishProps & ComponentProps<typeof MotionLink>) {
  return (
    <MotionLink
      className={cn(base, grow && inRow, className)}
      {...squish({ corners, grow })}
      {...props}
    />
  );
}
