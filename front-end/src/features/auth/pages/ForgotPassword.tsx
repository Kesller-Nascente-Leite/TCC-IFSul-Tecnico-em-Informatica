import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { AuthApi } from "@/features/auth/api/auth.api";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import { PasswordInput } from "@/shared/components/ui/PasswordInput";
import { ThemeLogo } from "@/shared/components/common/ThemeLogo";

const PASSWORD_RESET_EMAIL_KEY = "password_reset_pending_email";

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(
    () => localStorage.getItem(PASSWORD_RESET_EMAIL_KEY) ?? "",
  );
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(
    () => Boolean(localStorage.getItem(PASSWORD_RESET_EMAIL_KEY)),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getErrorMessage = (requestError: unknown) => {
    if (axios.isAxiosError(requestError)) {
      return requestError.response?.data?.message || "Não foi possível concluir a operação.";
    }
    return "Ocorreu um erro inesperado.";
  };

  const requestCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Informe um email válido.");
      return;
    }

    try {
      setIsLoading(true);
      const normalizedEmail = email.trim().toLowerCase();
      const response = await AuthApi.requestPasswordReset(normalizedEmail);
      localStorage.setItem(PASSWORD_RESET_EMAIL_KEY, normalizedEmail);
      setEmail(normalizedEmail);
      setMessage(response.data.message);
      setIsCodeSent(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const resendCode = async () => {
    setError("");
    setMessage("");

    try {
      setIsLoading(true);
      const response = await AuthApi.requestPasswordReset(email.trim().toLowerCase());
      setMessage(response.data.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!/^\d{5,6}$/.test(code)) {
      setError("Informe o código de 5 ou 6 dígitos.");
      return;
    }
    if (newPassword.length < 8) {
      setError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    try {
      setIsLoading(true);
      const response = await AuthApi.resetPassword({
        email: email.trim().toLowerCase(),
        code,
        newPassword,
      });
      localStorage.removeItem(PASSWORD_RESET_EMAIL_KEY);
      navigate("/login", { state: { successMessage: response.data.message } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const useAnotherEmail = () => {
    localStorage.removeItem(PASSWORD_RESET_EMAIL_KEY);
    setEmail("");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setIsCodeSent(false);
    setMessage("");
    setError("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-main p-4">
      <div className="relative w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="absolute left-4 top-4 rounded-lg p-2 text-text-secondary transition-all hover:bg-bg-main hover:text-text-primary"
          aria-label="Voltar para login"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="pt-4 text-center">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center">
            <ThemeLogo className="max-w-12" alt="Estuda Fácil" />
          </div>
          {isCodeSent ? <KeyRound className="mx-auto mb-3 text-primary" size={28} /> : <Mail className="mx-auto mb-3 text-primary" size={28} />}
          <h1 className="text-2xl font-bold text-text-primary">
            {isCodeSent ? "Atualizar senha" : "Esqueceu sua senha?"}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            {isCodeSent
              ? `Informe o código enviado para ${email} e escolha uma nova senha.`
              : "Enviaremos um código de recuperação para o seu email."}
          </p>
        </div>

        {message && <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-950/30 dark:text-green-300">{message}</div>}
        {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">{error}</div>}

        {!isCodeSent ? (
          <form onSubmit={requestCode} className="space-y-5">
            <InputComponent
              required
              type="email"
              labelText="E-mail da conta"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seu@email.com"
            />
            <ButtonComponent type="submit" fullWidth size="lg" isLoading={isLoading}>
              Enviar código
            </ButtonComponent>
          </form>
        ) : (
          <form onSubmit={updatePassword} className="space-y-5">
            <InputComponent
              required
              type="text"
              inputMode="numeric"
              maxLength={6}
              labelText="Código recebido"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              placeholder="000000"
            />
            <PasswordInput
              label="Nova senha"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="********"
              required
            />
            <PasswordInput
              label="Confirmar nova senha"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="********"
              required
            />
            <ButtonComponent type="submit" fullWidth size="lg" isLoading={isLoading}>
              Atualizar senha
            </ButtonComponent>
            <ButtonComponent
              type="button"
              variant="ghost"
              fullWidth
              isLoading={isLoading}
              onPress={() => void resendCode()}
            >
              Reenviar código
            </ButtonComponent>
            <ButtonComponent
              type="button"
              variant="outline"
              fullWidth
              onClick={useAnotherEmail}
            >
              Usar outro email
            </ButtonComponent>
          </form>
        )}
      </div>
    </main>
  );
}