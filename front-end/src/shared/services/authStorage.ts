const AUTH_STORAGE_KEYS = [
  "user",
  "access_token",
  "refresh_token",
  "last_token_validation",
] as const;

export function clearStoredAuth(): void {
  AUTH_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
}

export function getStoredUserRole(): string | null {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return null;

  try {
    const user: unknown = JSON.parse(storedUser);
    if (
      typeof user === "object" &&
      user !== null &&
      !Array.isArray(user) &&
      "role" in user &&
      typeof user.role === "string"
    ) {
      return user.role;
    }
    console.error("Dados do usuário salvos em formato inválido.");
  } catch (error) {
    console.error("Não foi possível ler os dados do usuário salvos.", error);
  }

  clearStoredAuth();
  return null;
}
