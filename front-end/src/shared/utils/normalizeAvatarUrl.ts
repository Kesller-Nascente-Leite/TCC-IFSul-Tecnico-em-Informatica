export function normalizeAvatarUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const avatarUrl = value.trim();
  if (
    !avatarUrl ||
    ["indefinido", "undefined", "null", "none", "n/a"].includes(
      avatarUrl.toLowerCase(),
    )
  ) {
    return null;
  }

  return avatarUrl;
}
