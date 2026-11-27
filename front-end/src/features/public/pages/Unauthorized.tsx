import { useNavigate } from "react-router";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[--color-bg-main] p-4">
      <div className="w-full max-w-md rounded-4xl border border-[--color-border] bg-[--color-surface] p-8 text-center shadow-xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[--color-error-light] text-[--color-error]">
          <h1 className="text-3xl font-bold">403</h1>
        </div>

        <h2 className="mt-4 text-2xl font-bold tracking-tight text-[--color-text-primary]">
          Acesso Negado
        </h2>

        <p className="mb-8 mt-2 text-[--color-text-secondary]">
          Desculpe, você não tem permissão para acessar esta página. Se você
          acha que isso é um erro, contate o administrador.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer rounded-2xl border border-[--color-border] px-6 py-2.5 font-medium text-[--color-text-primary] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[--color-bg-main]"
          >
            Voltar
          </button>

          <button
            onClick={() => navigate("/")}
            className="cursor-pointer rounded-2xl border border-[--color-border] bg-[--color-primary] px-6 py-2.5 font-medium text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[--color-primary-hover]"
          >
            Ir para o Início
          </button>
        </div>
      </div>
    </div>
  );
}
