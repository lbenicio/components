import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { classNames } from "../lib/class-names.js";

export interface FormFieldProps {
  children: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  label: ReactNode;
}

export function FormField({
  children,
  description,
  error,
  htmlFor,
  label,
}: FormFieldProps) {
  return (
    <div
      className={classNames(
        "lbc-field",
        error ? "lbc-field--invalid" : undefined,
      )}
    >
      <label className="lbc-field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {description && <p className="lbc-field-description">{description}</p>}
      {children}
      {error && (
        <p className="lbc-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={classNames("lbc-input", className)} {...props} />;
}

export function SelectInput({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={classNames("lbc-input", className)} {...props} />;
}

export function TextArea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={classNames("lbc-input", "lbc-textarea", className)}
      {...props}
    />
  );
}
