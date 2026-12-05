import type { HTMLAttributes, ReactNode, ThHTMLAttributes } from "react";
import { AppLink, type LinkComponent } from "./link.js";
import { classNames } from "../lib/class-names.js";

export function TableContainer({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={classNames("lbc-table-container", className)} {...props} />
  );
}

export function Table({
  className,
  ...props
}: HTMLAttributes<HTMLTableElement>) {
  return <table className={classNames("lbc-table", className)} {...props} />;
}

export function TableHead({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={className} {...props} />;
}

export function TableBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={className} {...props} />;
}

export function TableRow({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={className} {...props} />;
}

export function TableCell({
  className,
  ...props
}: HTMLAttributes<HTMLTableCellElement>) {
  return <td className={className} {...props} />;
}

export type SortDirection = "ascending" | "descending" | "none";

export interface SortableHeaderProps extends Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  "children"
> {
  direction: SortDirection;
  href: string;
  label: ReactNode;
  linkComponent?: LinkComponent;
}

export function SortableHeader({
  direction,
  href,
  label,
  linkComponent,
  ...props
}: SortableHeaderProps) {
  const ariaLabel = `Sort by ${typeof label === "string" ? label : "column"}${direction === "none" ? "" : `, ${direction}`}`;
  const indicator =
    direction === "ascending" ? "↑" : direction === "descending" ? "↓" : "↕";
  return (
    <th aria-sort={direction} scope="col" {...props}>
      <AppLink
        aria-label={ariaLabel}
        className="lbc-sort-link"
        component={linkComponent}
        href={href}
      >
        {label}
        <span aria-hidden="true" className="lbc-sort-indicator">
          {indicator}
        </span>
      </AppLink>
    </th>
  );
}
