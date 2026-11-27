import { InputComponent } from "@/shared/components/ui/InputComponent";
import { SectionBlock } from "@/features/teacher/components/exercise-edit/SectionBlock";
import { TextAreaField } from "@/features/teacher/components/exercise-edit/TextAreaField";
import { FieldLabel } from "@/features/teacher/components/exercise-edit/FieldLabel";
import type { ExerciseFormState } from "./types";

interface ExerciseBasicInfoProps {
  form: ExerciseFormState;
  onChange: (updates: Partial<ExerciseFormState>) => void;
}

export function ExerciseBasicInfo({ form, onChange }: ExerciseBasicInfoProps) {
  return (
    <SectionBlock
      title="Base do exercicio"
      description="Esses campos ajudam o aluno a entender rapidamente o objetivo da atividade."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <FieldLabel required>Titulo do exercicio</FieldLabel>
          <InputComponent
            value={form.title}
            onChange={(event) => onChange({ title: event.target.value })}
            maxLength={120}
            placeholder="Ex: Revisao de logica e estruturas condicionais"
          />
        </div>
        <div className="lg:col-span-2">
          <TextAreaField
            label="Descrição"
            value={form.description}
            onChange={(value) => onChange({ description: value })}
            placeholder="Explique em poucas linhas o objetivo desse exercicio."
          />
        </div>
        <div className="lg:col-span-2">
          <TextAreaField
            label="Instruções para o aluno"
            value={form.instructions}
            onChange={(value) => onChange({ instructions: value })}
            placeholder="Ex: leia cada questao com calma e revise antes de enviar."
            rows={4}
          />
        </div>
      </div>
    </SectionBlock>
  );
}