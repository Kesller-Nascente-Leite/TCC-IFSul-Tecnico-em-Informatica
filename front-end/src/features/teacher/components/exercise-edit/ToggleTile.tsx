interface ToggleTileProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  accentColor: string;
  variant?: "card" | "plain";
}

export function ToggleTile({
  label,
  description,
  checked,
  onChange,
  accentColor,
  variant = "card",
}: ToggleTileProps) {
  return (
    <label
      className={`box-border block w-full min-w-0 cursor-pointer transition-colors ${
        variant === "card"
          ? "rounded-2xl border p-4"
          : "rounded-none border-0 bg-transparent p-0"
      }`}
      style={{
        borderColor: checked ? accentColor : "var(--color-border)",
        backgroundColor: checked
          ? "var(--color-surface-secondary)"
          : "var(--color-surface)",
      }}
    >
      <div className="flex min-w-0 items-start gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 h-4 w-4 shrink-0"
          style={{ accentColor }}
        />
        <div className="min-w-0 flex-1">
          <p
            className="break-words font-semibold"
            style={{ color: "var(--color-text-primary)" }}
          >
            {label}
          </p>
          <p
            className="mt-1 break-words text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {description}
          </p>
        </div>
      </div>
    </label>
  );
}