import { ArrowLeft, Hammer, Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";

interface UnderDevelopmentPageProps {
  title: string;
  description?: string;
  backPath: string;
}

export function UnderDevelopmentPage({
  title,
  description = "Estamos preparando esta experiência para você. Ela estará disponível em uma próxima atualização.",
  backPath,
}: UnderDevelopmentPageProps) {
  const navigate = useNavigate();

  return (
    <section className="relative isolate flex min-h-[min(620px,calc(100vh-11rem))] items-center justify-center overflow-hidden rounded-3xl border border-border bg-surface px-6 py-12 shadow-sm sm:px-10">
      <div className="absolute -right-24 -top-24 -z-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 -z-10 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="w-full max-w-xl text-center">
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary ring-8 ring-primary/5">
          <Hammer size={36} strokeWidth={1.8} aria-hidden="true" />
        </div>

        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <Sparkles size={14} aria-hidden="true" />
          Atualizações futuras
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-text-secondary">
          {description}
        </p>

        <ButtonComponent
          type="button"
          className="mx-auto mt-8"
          onPress={() => navigate(backPath)}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar ao painel
        </ButtonComponent>
      </div>
    </section>
  );
}