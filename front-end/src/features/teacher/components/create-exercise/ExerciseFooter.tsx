import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import type { WizardStep } from "./types";

interface ExerciseFooterProps {
  currentStep: WizardStep;
  isCreating: boolean;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
}

export function ExerciseFooter({
  currentStep,
  isCreating,
  onBack,
  onNext,
  onSubmit,
}: ExerciseFooterProps) {
  return (
    <div className="mt-8 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border)" }}>
      <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
        {currentStep === 0 && "Primeiro definimos as regras gerais do exercício."}
        {currentStep === 1 && "Depois montamos as questões e o gabarito."}
        {currentStep === 2 && "Por fim, confira tudo antes de salvar."}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        {currentStep > 0 && (
          <ButtonComponent type="button" variant="secondary" onClick={onBack} className="gap-2">
            <ArrowLeft size={16} />
            Voltar
          </ButtonComponent>
        )}

        {currentStep < 2 ? (
          <ButtonComponent type="button" onClick={onNext} className="gap-2">
            Próximo
            <ArrowRight size={16} />
          </ButtonComponent>
        ) : (
          <ButtonComponent type="button" onClick={onSubmit} isLoading={isCreating} className="gap-2">
            Salvar exercício
            <CheckCircle2 size={16} />
          </ButtonComponent>
        )}
      </div>
    </div>
  );
}