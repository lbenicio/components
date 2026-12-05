import type { ButtonHTMLAttributes } from "react";
import { classNames } from "../lib/class-names.js";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "small" | "medium";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  className,
  size = "medium",
  type = "button",
  variant = "secondary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={classNames(
        "lbc-button",
        `lbc-button--${variant}`,
        `lbc-button--${size}`,
        className,
      )}
      type={type}
      {...props}
    />
  );
}
