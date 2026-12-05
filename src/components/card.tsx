import type { HTMLAttributes } from "react";
import { classNames } from "../lib/class-names.js";

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={classNames("lbc-card", className)} {...props} />;
}
