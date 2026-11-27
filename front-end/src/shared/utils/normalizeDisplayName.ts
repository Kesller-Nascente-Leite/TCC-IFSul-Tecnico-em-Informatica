export function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const displayName = value.trim();
  if (
    !displayName ||
    ["indefinido", "undefined", "null", "none", "n/a"].includes(
      displayName.toLowerCase(),
    )
  ) {
    return null;
  }

  return displayName;
}
