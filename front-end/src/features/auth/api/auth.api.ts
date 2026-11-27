import { api } from "@/shared/api/http";

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: "TEACHER" | "STUDENT";
}

export interface RegisterResponse {
  message: string;
}

export interface EmailVerificationRequest {
  email: string;
  code: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AccountDeletionRequest {
  password: string;
  confirmationPhrase: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  message: string;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
}

export const AuthApi = {
  register: (payload: RegisterRequest) => {
    return api.post<RegisterResponse>("/auth/register", payload);
  },

  verifyEmail: (payload: EmailVerificationRequest) =>
    api.post<RegisterResponse>("/auth/verify-email", payload),

  resendVerification: (email: string) =>
    api.post<RegisterResponse>("/auth/resend-verification", { email }),

  requestPasswordReset: (email: string) =>
    api.post<RegisterResponse>("/auth/request-password-reset", { email }),

  resetPassword: (payload: ResetPasswordRequest) =>
    api.post<RegisterResponse>("/auth/reset-password", payload),

  login: (payload: LoginRequest) => {
    return api.post<LoginResponse>("/auth/login", payload);
  },

  validateToken: () => api.get("/auth/validate"),

  deleteAccount: (payload: AccountDeletionRequest) =>
    api.delete("/account", { data: payload }),

  refreshToken: (refreshToken: string) =>
    api.post<LoginResponse>("/auth/refresh", { refreshToken }),
};
