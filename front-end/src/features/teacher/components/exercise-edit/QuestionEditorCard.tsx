import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import type { CreateQuestionDTO } from "@/shared/types/CreateQuestionDTO";
import type { CreateQuestionOptionDTO } from "@/shared/types/CreateQuestionOptionDTO";
import type { QuestionConfigDTO } from "@/shared/types/QuestionConfigDTO";
import { FieldLabel } from "./FieldLabel";
import { TextAreaField } from "./TextAreaField";
import { IconButton } from "./IconButton";
import { getQuestionTypeLabel } from "./utils";
import { QuestionOptionsEditor } from "@/features/teacher/components/create-exercise/QuestionOptionsEditor";

interface QuestionOptionForm extends Omit<CreateQuestionOptionDTO, "order"> {
  tempId: string;
  order: number;
}

interface QuestionForm extends Omit<CreateQuestionDTO, "options" | "order"> {
  tempId: string;
  order: number;
  options: QuestionOptionForm[];
}

interface QuestionEditorCardProps {
  question: QuestionForm;
  index: number;
  accentColor: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onUpdate: (updates: Partial<QuestionForm>) => void;
  onUpdateConfig: (updates: Partial<QuestionConfigDTO>) => void;
  onRemove: () => void;
  onAddOption: () => void;
  onRemoveOption: (optionTempId: string) => void;
  onMoveOption: (optionTempId: string, direction: "up" | "down") => void;
  onUpdateOption: (
    optionTempId: string,
    updates: Partial<QuestionOptionForm>,
  ) => void;
  onToggleCorrect: (optionTempId: string) => void;
  onUpdateFillBlankAnswers: (value: string) => void;
}

export function QuestionEditorCard({
  question,
  index,
  accentColor,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onUpdate,
  onUpdateConfig,
  onRemove,
  onAddOption,
  onRemoveOption,
  onMoveOption,
  onUpdateOption,
  onToggleCorrect,
  onUpdateFillBlankAnswers,
}: QuestionEditorCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <article
      className="overflow-hidden rounded-3xl border"
      style={{
        backgroundColor: "var(--color-surface-secondary)",
        borderColor: "var(--color-border)",
      }}
    >
      <header
        className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold"
            style={{
              backgroundColor: "var(--color-surface)",
              color: accentColor,
            }}
          >
            {index + 1}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-surface)",
                  color: accentColor,
                }}
              >
                {getQuestionTypeLabel(question.type)}
              </span>
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-surface)",
                  color: "var(--color-text-secondary)",
                }}
              >
                {question.points} pts
              </span>
            </div>
            <p
              className="mt-3 line-clamp-2 break-words text-base font-semibold"
              style={{ color: "var(--color-text-primary)" }}
            >
              {question.questionText.trim() || "Nova questao"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <IconButton
            title="Mover para cima"
            onClick={onMoveUp}
            isDisabled={!canMoveUp}
          >
            <ArrowUp size={16} />
          </IconButton>
          <IconButton
            title="Mover para baixo"
            onClick={onMoveDown}
            isDisabled={!canMoveDown}
          >
            <ArrowDown size={16} />
          </IconButton>
          <IconButton
            title={isExpanded ? "Recolher" : "Expandir"}
            onClick={() => setIsExpanded((current) => !current)}
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </IconButton>
          <IconButton title="Remover questao" onClick={onRemove} tone="danger">
            <Trash2 size={16} />
          </IconButton>
        </div>
      </header>

      {isExpanded && (
        <div className="space-y-5 p-4 sm:p-5">
          <div className="grid gap-4 xl:grid-cols-[1fr_180px]">
            <div>
              <TextAreaField
                label="Enunciado"
                value={question.questionText}
                onChange={(value) => onUpdate({ questionText: value })}
                placeholder="Digite o texto da questao aqui."
                rows={4}
              />
            </div>
            <div>
              <FieldLabel required>Pontos</FieldLabel>
              <InputComponent
                type="number"
                min={1}
                value={question.points}
                onChange={(event) => {
                  const nextValue = (event.target as HTMLInputElement)
                    .valueAsNumber;
                  onUpdate({
                    points: Number.isFinite(nextValue) ? nextValue : 0,
                  });
                }}
              />
            </div>
          </div>

          <QuestionOptionsEditor
            question={question}
            accentColor={accentColor}
            onAddOption={onAddOption}
            onRemoveOption={onRemoveOption}
            onMoveOption={onMoveOption}
            onUpdateOption={onUpdateOption}
            onToggleCorrect={onToggleCorrect}
            onUpdateConfig={onUpdateConfig}
            onUpdateFillBlankAnswers={onUpdateFillBlankAnswers}
          />

          <TextAreaField
            label="Explicacao opcional"
            value={question.explanation ?? ""}
            onChange={(value) => onUpdate({ explanation: value })}
            placeholder="Use esse campo para registrar um comentario, explicacao ou observacao para a correcao."
            rows={3}
          />
        </div>
      )}
    </article>
  );
}