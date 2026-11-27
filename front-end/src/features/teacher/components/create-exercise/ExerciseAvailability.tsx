import { InputComponent } from "@/shared/components/ui/InputComponent";
import { SectionBlock } from "@/features/teacher/components/exercise-edit/SectionBlock";
import { FieldLabel } from "@/features/teacher/components/exercise-edit/FieldLabel";
import type { ExerciseFormState } from "./types";

interface ExerciseAvailabilityProps {
  form: ExerciseFormState;
  onChange: (updates: Partial<ExerciseFormState>) => void;
}

export function ExerciseAvailability({ form, onChange }: ExerciseAvailabilityProps) {
  return (
    <SectionBlock
      title="Disponibilidade do exercicio"
      description="Defina quando o exercício fica disponível para os alunos e quando deixa de aceitar respostas."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <FieldLabel>Data/Hora de abertura</FieldLabel>
          <InputComponent
            type="datetime-local"
            value={form.availableFrom}
            onChange={(event) => onChange({ availableFrom: event.target.value })}
          />
        </div>
        <div>
          <FieldLabel>Data/Hora de fechamento</FieldLabel>
          <InputComponent
            type="datetime-local"
            value={form.availableUntil}
            onChange={(event) => onChange({ availableUntil: event.target.value })}
          />
        </div>
      </div>
    </SectionBlock>
  );
}