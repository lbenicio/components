import type { HTMLAttributes, ReactNode } from "react";
import { classNames } from "../lib/class-names.js";

export type NoticeTone = "info" | "success" | "warning" | "danger";

export interface NoticeProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  children: ReactNode;
  tone?: NoticeTone;
}

export function Notice({
  children,
  className,
  tone = "info",
  ...props
}: NoticeProps) {
  return (
    <div
      className={classNames("lbc-notice", `lbc-notice--${tone}`, className)}
      role={tone === "danger" ? "alert" : "status"}
      {...props}
    >
      {children}
    </div>
  );
}
