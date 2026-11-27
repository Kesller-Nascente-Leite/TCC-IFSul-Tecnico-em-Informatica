import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import axios from "axios";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AuthApi } from "@/features/auth/api/auth.api";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import { ThemeLogo } from "@/shared/components/common/ThemeLogo";

interface VerificationLocationState {
  email?: string;
  successMessage?: string;
}

export function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as VerificationLocationState | null) ?? null;
  const [email, setEmail] = useState(state?.email ?? "");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState(state?.successMessage ?? "");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const getErrorMessage = (requestError: unknown) => {
    if (axios.isAxiosError(requestError)) {
      return requestError.response?.data?.message || "Não foi possível concluir a operação.";
    }
    return "Ocorreu um erro inesperado.";
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Informe um email válido.");
      return;
    }
    if (!/^\d{5,6}$/.test(code)) {
      setError("Informe o código de 5 ou 6 dígitos recebido por email.");
      return;
    }

    try {
      setIsLoading(true);
      const response = await AuthApi.verifyEmail({ email: email.trim(), code });
      navigate("/login", { state: { successMessage: response.data.message } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Informe um email válido para reenviar o código.");
      return;
    }

    try {
      setIsResending(true);
      const response = await AuthApi.resendVerification(email.trim());
      setMessage(response.data.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-main p-4">
      <div className="relative w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <button
          type="button"
          onClick={() => navigate("/register")}
          className="absolute left-4 top-4 rounded-lg p-2 text-text-secondary transition-all hover:bg-bg-main hover:text-text-primary"
          aria-label="Voltar para cadastro"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="pt-4 text-center">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center">
            <ThemeLogo className="max-w-12" alt="Estuda Fácil" />
          </div>
          <MailCheck className="mx-auto mb-3 text-primary" size={28} />
          <h1 className="text-2xl font-bold text-text-primary">Confirme seu email</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Enviamos um código de confirmação de 6 dígitos para o seu email.
          </p>
        </div>

        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-950/30 dark:text-green-300">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-5">
          <InputComponent
            required
            type="email"
            labelText="E-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="seu@email.com"
          />
          <InputComponent
            required
            type="text"
            inputMode="numeric"
            maxLength={6}
            labelText="Código de confirmação"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            placeholder="000000"
          />
          <ButtonComponent type="submit" fullWidth size="lg" isLoading={isLoading}>
            Confirmar email
          </ButtonComponent>
        </form>

        <div className="border-t border-border pt-5 text-center">
          <p className="mb-3 text-sm text-text-secondary">Não recebeu o código?</p>
          <ButtonComponent
            type="button"
            variant="outline"
            fullWidth
            isLoading={isResending}
            onClick={() => void handleResend()}
          >
            Reenviar código
          </ButtonComponent>
        </div>
      </div>
    </main>
  );
}