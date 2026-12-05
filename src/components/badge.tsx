import type { HTMLAttributes } from "react";
import { classNames } from "../lib/class-names.js";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={classNames("lbc-badge", `lbc-badge--${tone}`, className)}
      {...props}
    />
  );
}
