import type { ReactNode } from "react";

interface FieldLabelProps {
  children: ReactNode;
  required?: boolean;
  className?: string;
}

export function FieldLabel({
  children,
  required = false,
  className = "",
}: FieldLabelProps) {
  return (
    <label
      className={`mb-2 block text-sm font-medium ${className}`}
      style={{ color: "var(--color-text-secondary)" }}
    >
      {children}
      {required && " *"}
    </label>
  );
}