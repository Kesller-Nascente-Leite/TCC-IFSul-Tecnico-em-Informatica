import { useId, type ComponentPropsWithRef } from "react";
import { Input, Label } from "react-aria-components";

interface InputProps extends ComponentPropsWithRef<"input"> {
  labelText?: string;
  error?: string;
  wrapperClassName?: string;
}

export function InputComponent({
  labelText,
  error,
  wrapperClassName = "",
  ref,
  className,
  ...props
}: InputProps) {
  const inputId = useId();

  return (
    <div className={`flex w-full min-w-0 flex-col gap-1.5 text-left ${wrapperClassName}`}>
      {labelText && (
        <Label
          htmlFor={inputId}
          className="text-sm font-medium text-text-primary"
        >
          {labelText}
        </Label>
      )}

      <Input
        id={inputId}
        ref={ref}
        data-error={!!error}
        className={`
          bg-surface
          text-text-primary
          placeholder:text-text-secondary
          border 
          border-border
          rounded-lg
          p-2
          text-sm
          box-border
          w-full
          min-w-0
          max-w-full
          outline-none
          transition-all
          duration-300

          focus:border-primary
          focus:ring-1
          focus:ring-primary/30

          data-[error=true]:border-error
          data-[error=true]:focus:ring-error/30

          ${className || ""}
        `}
        {...props}
      />

      {error && <span className="text-xs text-error font-medium text-red-600">{error}</span>}
    </div>
  );
}
