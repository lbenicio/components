import type { FormHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { classNames } from "../lib/class-names.js";

export interface FilterBarProps extends FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode;
  summary?: ReactNode;
}

export function FilterBar({
  children,
  className,
  summary,
  ...props
}: FilterBarProps) {
  return (
    <form className={classNames("lbc-filter-bar", className)} {...props}>
      <div className="lbc-filter-fields">{children}</div>
      {summary && <p className="lbc-filter-summary">{summary}</p>}
    </form>
  );
}

export function FilterActions({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={classNames("lbc-filter-actions", className)} {...props}>
      {children}
    </div>
  );
}
