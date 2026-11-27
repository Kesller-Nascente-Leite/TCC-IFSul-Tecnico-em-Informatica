import { ArrowLeft, ClipboardList } from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";

interface ExerciseHeaderProps {
  onBack: () => void;
  accentColor: string;
}

export function ExerciseHeader({ onBack, accentColor }: ExerciseHeaderProps) {
  return (
    <section
      className="rounded-3xl border p-6 shadow-sm"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <ButtonComponent type="button" variant="ghost" onClick={onBack} className="mb-5 gap-2 px-0">
        <ArrowLeft size={18} />
        Voltar para exercicios
      </ButtonComponent>

      <div
        className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
        style={{
          backgroundColor: "var(--color-surface-secondary)",
          color: accentColor,
        }}
      >
        <ClipboardList size={14} />
        Criacao guiada
      </div>

      <h1
        className="text-3xl font-bold sm:text-4xl"
        style={{ color: "var(--color-text-primary)" }}
      >
        Novo exercício
      </h1>
      <p
        className="mt-3 max-w-2xl text-sm sm:text-base"
        style={{ color: "var(--color-text-secondary)" }}
      >
        Preencha os dados do exercício em etapas simples. Cada passo valida as informações automaticamente para garantir consistência e envio correto ao backend.
      </p>
    </section>
  );
}