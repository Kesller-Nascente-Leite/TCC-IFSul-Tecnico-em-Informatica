import { Label } from "react-aria-components";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import { SectionBlock } from "@/features/teacher/components/exercise-edit/SectionBlock";
import { ToggleTile } from "@/features/teacher/components/exercise-edit/ToggleTile";
import { FieldLabel } from "@/features/teacher/components/exercise-edit/FieldLabel";
import type { ExerciseFormState } from "./types";
import { DISPLAY_MODE_OPTIONS } from "./constants";

interface ExerciseSettingsProps {
  form: ExerciseFormState;
  accentColor: string;
  onChange: (updates: Partial<ExerciseFormState>) => void;
}

export function ExerciseSettings({ form, accentColor, onChange }: ExerciseSettingsProps) {
  return (
    <>
      <SectionBlock
        title="Pontuacao e tentativas"
        description="A nota minima é percentual. O valor 0 em tentativas significa ilimitado."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <FieldLabel required>Pontos totais</FieldLabel>
            <InputComponent
              type="number"
              min={1}
              value={form.totalPoints}
              onChange={(event) => {
                const nextValue = event.target.valueAsNumber;
                onChange({ totalPoints: Number.isFinite(nextValue) ? nextValue : 0 });
              }}
            />
          </div>
          <div>
            <FieldLabel required>Nota minima (%)</FieldLabel>
            <InputComponent
              type="number"
              min={0}
              max={100}
              value={form.passingScore}
              onChange={(event) => {
                const nextValue = event.target.valueAsNumber;
                onChange({ passingScore: Number.isFinite(nextValue) ? nextValue : 0 });
              }}
            />
          </div>
          <div>
            <FieldLabel>Tempo limite (min)</FieldLabel>
            <InputComponent
              type="number"
              min={1}
              value={form.timeLimit}
              onChange={(event) => {
                onChange({
                  timeLimit:
                    event.target.value === ""
                      ? ""
                      : Number.isFinite(event.target.valueAsNumber)
                        ? event.target.valueAsNumber
                        : "",
                });
              }}
              placeholder="Opcional"
            />
          </div>
          <div>
            <FieldLabel>Maximo de tentativas</FieldLabel>
            <InputComponent
              type="number"
              min={1}
              value={form.maxAttempts}
              onChange={(event) => {
                const nextValue = event.target.valueAsNumber;
                onChange({ maxAttempts: Number.isFinite(nextValue) ? nextValue : 0 });
              }}
            />
          </div>
        </div>
      </SectionBlock>

      <SectionBlock
        title="Experiencia do aluno"
        description="Escolha como as questões serao apresentadas e quais informacoes aparecem ao final."
      >
        <div className="grid gap-3 lg:grid-cols-3">
          {DISPLAY_MODE_OPTIONS.map((option) => {
            const isSelected = form.questionDisplayMode === option.value;
            return (
              <Label
                key={option.value}
                className="cursor-pointer rounded-2xl border p-4 transition-colors"
                style={{
                  borderColor: isSelected ? accentColor : "var(--color-border)",
                  backgroundColor: isSelected
                    ? "var(--color-surface-secondary)"
                    : "var(--color-surface)",
                }}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="questionDisplayMode"
                    checked={isSelected}
                    onChange={() => onChange({ questionDisplayMode: option.value })}
                    className="mt-1 h-4 w-4 shrink-0"
                    style={{ accentColor }}
                  />
                  <div>
                    <p className="font-semibold" style={{ color: "var(--color-text-primary)" }}>
                      {option.label}
                    </p>
                    <p className="mt-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>
                      {option.description}
                    </p>
                  </div>
                </div>
              </Label>
            );
          })}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <ToggleTile
            label="Embaralhar questões"
            description="Muda a ordem das questões para cada tentativa."
            checked={form.shuffleQuestions}
            onChange={(checked) => onChange({ shuffleQuestions: checked })}
            accentColor={accentColor}
          />
          <ToggleTile
            label="Embaralhar opções"
            description="Embaralha alternativas de questões objetivas."
            checked={form.shuffleOptions}
            onChange={(checked) => onChange({ shuffleOptions: checked })}
            accentColor={accentColor}
          />
          <ToggleTile
            label="Mostrar pontuacao"
            description="Exibe o desempenho do aluno ao concluir."
            checked={form.showScore}
            onChange={(checked) => onChange({ showScore: checked })}
            accentColor={accentColor}
          />
          <ToggleTile
            label="Mostrar respostas corretas"
            description="Permite revelar o gabarito apos o envio."
            checked={form.showCorrectAnswers}
            onChange={(checked) => onChange({ showCorrectAnswers: checked })}
            accentColor={accentColor}
          />
          <ToggleTile
            label="Permitir revisao"
            description="Libera consulta posterior da tentativa do aluno."
            checked={form.allowReview}
            onChange={(checked) => onChange({ allowReview: checked })}
            accentColor={accentColor}
          />
        </div>
      </SectionBlock>
    </>
  );
}