import { Input, TextArea } from "react-aria-components";
import { CirclePlus, ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import { FieldLabel } from "@/features/teacher/components/exercise-edit/FieldLabel";
import { ToggleTile } from "@/features/teacher/components/exercise-edit/ToggleTile";
import { IconButton } from "@/features/teacher/components/exercise-edit/IconButton";
import type { QuestionConfigDTO } from "@/shared/types/QuestionConfigDTO";
import type { QuestionOptionForm, QuestionForm } from "./types";
import {
  isSingleChoiceQuestion,
  supportsQuestionOptions,
} from "./utils";

const TEXTAREA_CLASSNAME =
  "min-h-[112px] w-full rounded-2xl border px-4 py-3 text-sm outline-none transition-colors resize-y";

interface QuestionOptionsEditorProps {
  question: QuestionForm;
  accentColor: string;
  onAddOption: () => void;
  onRemoveOption: (optionTempId: string) => void;
  onMoveOption: (optionTempId: string, direction: "up" | "down") => void;
  onUpdateOption: (
    optionTempId: string,
    updates: Partial<QuestionOptionForm>,
  ) => void;
  onToggleCorrect: (optionTempId: string) => void;
  onUpdateConfig: (updates: Partial<QuestionConfigDTO>) => void;
  onUpdateFillBlankAnswers: (value: string) => void;
}

export function QuestionOptionsEditor({
  question,
  accentColor,
  onAddOption,
  onRemoveOption,
  onMoveOption,
  onUpdateOption,
  onToggleCorrect,
  onUpdateConfig,
  onUpdateFillBlankAnswers,
}: QuestionOptionsEditorProps) {
  const isSingleChoice = isSingleChoiceQuestion(question.type);

  if (question.type === "FILL_BLANKS") {
    return (
      <div className="rounded-2xl border p-3 sm:p-4" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
        <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
          Respostas aceitas
        </p>
        <p className="mt-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>
          Separe por virgula ou linha. Exemplo: React, reactjs, biblioteca React.
        </p>
        <TextArea
          value={question.config?.acceptableAnswers?.join(", ") ?? ""}
          onChange={(event) => onUpdateFillBlankAnswers(event.target.value)}
          rows={3}
          placeholder="Digite as respostas aceitas"
          className={`${TEXTAREA_CLASSNAME} mt-3 min-h-24`}
          style={{
            backgroundColor: "var(--color-surface-secondary)",
            borderColor: "var(--color-border)",
            color: "var(--color-text-primary)",
          }}
        />
        <div className="mt-4 w-full max-w-xl">
          <ToggleTile
            label="Diferenciar maiusculas e minusculas"
            description="Ative somente se a resposta precisar respeitar exatamente a capitalizacao."
            checked={Boolean(question.config?.caseSensitive)}
            onChange={(checked) => onUpdateConfig({ caseSensitive: checked })}
            accentColor={accentColor}
          />
        </div>
      </div>
    );
  }

  if (question.type === "ESSAY") {
    return (
      <div className="rounded-2xl border p-3 sm:p-4" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
        <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
          Questão dissertativa não precisa de opções. O aluno responderá com texto livre e a correção será manual.
        </p>
      </div>
    );
  }

  if (!supportsQuestionOptions(question.type)) {
    return null;
  }

  return (
    <div className="rounded-2xl border p-3 sm:p-4" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold" style={{ color: "var(--color-text-primary)" }}>
            {question.type === "MATCHING" ? "Pares" : "Opções"}
          </p>
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
            {question.type === "ORDERING" && "A ordem exibida aqui será a ordem correta da resposta."}
            {question.type === "MATCHING" && "Preencha cada item com seu par correspondente."}
            {question.type === "MULTIPLE_CHOICE_MULTIPLE" && "Você pode marcar mais de uma alternativa como correta."}
            {question.type === "MULTIPLE_CHOICE_SINGLE" && "Marque somente uma alternativa correta."}
            {question.type === "TRUE_FALSE" && "Selecione se a resposta correta é verdadeiro ou falso."}
          </p>
        </div>
        {question.type !== "TRUE_FALSE" && (
          <ButtonComponent type="button" variant="ghost" onClick={onAddOption} className="gap-2">
            <CirclePlus size={16} />
            Adicionar
          </ButtonComponent>
        )}
      </div>

      <div className="space-y-3">
        {question.options.map((option, optionIndex) => (
          <div key={option.tempId} className="grid min-w-0 gap-3 rounded-2xl border p-3 sm:p-4" style={{ backgroundColor: "var(--color-surface-secondary)", borderColor: "var(--color-border)" }}>
            {(question.type === "MULTIPLE_CHOICE_SINGLE" || question.type === "MULTIPLE_CHOICE_MULTIPLE" || question.type === "TRUE_FALSE") && (
              <div className="grid min-w-0 grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2 gap-y-1">
                <Input
                  type={isSingleChoice ? "radio" : "checkbox"}
                  checked={option.isCorrect}
                  onChange={() => onToggleCorrect(option.tempId)}
                  name={`correct-${question.tempId}`}
                  className="col-start-1 row-start-1 mt-1 h-4 w-4 shrink-0 hover:cursor-pointer"
                  style={{ accentColor }}
                />
                <FieldLabel className="col-start-2 row-start-1">
                  Opção {String.fromCharCode(65 + optionIndex)}
                </FieldLabel>
                <InputComponent
                  wrapperClassName="col-span-2 row-start-2"
                  value={option.optionText}
                  onChange={(event) =>
                    onUpdateOption(option.tempId, {
                      optionText: event.target.value,
                    })
                  }
                  disabled={question.type === "TRUE_FALSE"}
                  placeholder={`Digite a opção ${String.fromCharCode(65 + optionIndex)}`}
                />
                {question.type !== "TRUE_FALSE" && (
                  <div className="col-span-2 row-start-3">
                    <ButtonComponent
                      type="button"
                      variant="outline"
                      size="sm"
                      fullWidth
                      onClick={() => onRemoveOption(option.tempId)}
                      className="gap-2 border-red-200 text-red-600 hover:border-red-500 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                      aria-label="Remover opção"
                    >
                      <Trash2 size={16} />
                      Remover opção
                    </ButtonComponent>
                  </div>
                )}
              </div>
            )}

            {question.type === "ORDERING" && (
              <div className="grid min-w-0 gap-3 sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:items-end">
                <div className="min-w-0">
                  <FieldLabel>Posicao</FieldLabel>
                  <div className="flex h-10 items-center justify-center rounded-2xl border text-sm font-semibold" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)", color: accentColor }}>
                    {optionIndex + 1}
                  </div>
                </div>
                <div className="min-w-0">
                  <FieldLabel>Item</FieldLabel>
                  <InputComponent
                    value={option.optionText}
                    onChange={(event) => onUpdateOption(option.tempId, { optionText: event.target.value })}
                    placeholder="Digite o texto do item"
                  />
                </div>
                <div className="flex items-center gap-2 pb-1">
                  <IconButton title="Mover item para cima" onClick={() => onMoveOption(option.tempId, "up")} isDisabled={optionIndex === 0}>
                    <ArrowUp size={16} />
                  </IconButton>
                  <IconButton title="Mover item para baixo" onClick={() => onMoveOption(option.tempId, "down")} isDisabled={optionIndex === question.options.length - 1}>
                    <ArrowDown size={16} />
                  </IconButton>
                  <IconButton title="Remover item" onClick={() => onRemoveOption(option.tempId)} tone="danger">
                    <Trash2 size={16} />
                  </IconButton>
                </div>
              </div>
            )}

            {question.type === "MATCHING" && (
              <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
                <div className="min-w-0">
                  <FieldLabel>Coluna A</FieldLabel>
                  <InputComponent
                    value={option.optionText}
                    onChange={(event) => onUpdateOption(option.tempId, { optionText: event.target.value })}
                    placeholder="Item da coluna A"
                  />
                </div>
                <div className="min-w-0">
                  <FieldLabel>Coluna B</FieldLabel>
                  <InputComponent
                    value={option.matchPair ?? ""}
                    onChange={(event) => onUpdateOption(option.tempId, { matchPair: event.target.value })}
                    placeholder="Par correspondente"
                  />
                </div>
                <div className="flex items-center gap-2 pb-1">
                  <IconButton title="Remover par" onClick={() => onRemoveOption(option.tempId)} tone="danger">
                    <Trash2 size={16} />
                  </IconButton>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {(question.type === "MULTIPLE_CHOICE_MULTIPLE" || question.type === "MATCHING") && (
        <div className="mt-4 w-full sm:max-w-xl">
          <ToggleTile
            label="Permitir pontuacao parcial"
            description="A pontuacao podera ser proporcional aos acertos do aluno."
            checked={Boolean(question.config?.partialCredit)}
            onChange={(checked) => onUpdateConfig({ partialCredit: checked })}
            accentColor={accentColor}
            variant="plain"
          />
        </div>
      )}
    </div>
  );
}