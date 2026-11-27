import type { QuestionResponseDTO } from "@/shared/types/QuestionResponseDTO";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface DraftAnswer {
  selectedOptions?: number[];
  textAnswer?: string;
  orderAnswer?: number[];
  matchAnswer?: Record<number, string>;
}

interface QuestionRendererProps {
  question: QuestionResponseDTO;
  answer: DraftAnswer;
  onChange: (next: DraftAnswer) => void;
  isDisabled?: boolean;
}

function normalizeOptionOrder(question: QuestionResponseDTO, answer: DraftAnswer) {
  const fallback = question.options.map((option) => option.id);

  if (!answer.orderAnswer || answer.orderAnswer.length === 0) {
    return fallback;
  }

  const onlyExistingIds = answer.orderAnswer.filter((id) =>
    fallback.includes(id),
  );
  const missingIds = fallback.filter((id) => !onlyExistingIds.includes(id));

  return [...onlyExistingIds, ...missingIds];
}

export function QuestionRenderer({
  question,
  answer,
  onChange,
  isDisabled = false,
}: QuestionRendererProps) {
  if (
    question.type === "MULTIPLE_CHOICE_SINGLE" ||
    question.type === "TRUE_FALSE"
  ) {
    const selectedOptionId = answer.selectedOptions?.[0];

    return (
      <div className="space-y-2">
        {question.options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-3 transition hover:border-primary/40"
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              checked={selectedOptionId === option.id}
              onChange={() => onChange({ selectedOptions: [option.id] })}
              disabled={isDisabled}
              className="mt-1 h-4 w-4 appearance-none rounded-full border-2 border-border bg-surface checked:border-primary checked:bg-primary checked:ring-2 checked:ring-primary/30 checked:ring-offset-1 disabled:opacity-100"
            />
            <span className="text-sm text-text-primary">{option.optionText}</span>
          </label>
        ))}
      </div>
    );
  }

  if (question.type === "MULTIPLE_CHOICE_MULTIPLE") {
    const selected = answer.selectedOptions ?? [];

    return (
      <div className="space-y-2">
        {question.options.map((option) => {
          const isChecked = selected.includes(option.id);

          return (
            <label
              key={option.id}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-3 transition hover:border-primary/40"
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => {
                  if (isChecked) {
                    onChange({
                      selectedOptions: selected.filter((id) => id !== option.id),
                    });
                    return;
                  }

                  onChange({ selectedOptions: [...selected, option.id] });
                }}
                disabled={isDisabled}
                className="mt-1 h-4 w-4 appearance-none rounded-sm border-2 border-border bg-surface checked:border-primary checked:bg-primary checked:ring-2 checked:ring-primary/30 checked:ring-offset-1 disabled:opacity-100"
              />
              <span className="text-sm text-text-primary">{option.optionText}</span>
            </label>
          );
        })}
      </div>
    );
  }

  if (question.type === "ESSAY" || question.type === "FILL_BLANKS") {
    return (
      <textarea
        value={answer.textAnswer ?? ""}
        onChange={(event) => onChange({ textAnswer: event.target.value })}
        disabled={isDisabled}
        rows={question.type === "ESSAY" ? 8 : 5}
        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary/50"
        placeholder={
          question.type === "ESSAY"
            ? "Digite sua resposta aqui..."
            : "Preencha sua resposta aqui..."
        }
      />
    );
  }

  if (question.type === "ORDERING") {
    const order = normalizeOptionOrder(question, answer);

    return (
      <div className="space-y-2">
        {order.map((optionId, index) => {
          const option = question.options.find((item) => item.id === optionId);
          if (!option) return null;

          return (
            <div
              key={option.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {index + 1}
              </span>

              <span className="flex-1 text-sm text-text-primary">{option.optionText}</span>

              <div className="flex gap-2">
                <ButtonComponent
                  type="button"
                  variant="ghost"
                  size="sm"
                  isDisabled={isDisabled || index === 0}
                  onClick={() => {
                    const next = [...order];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    onChange({ orderAnswer: next });
                  }}
                >
                  <ArrowUp size={14} />
                </ButtonComponent>
                <ButtonComponent
                  type="button"
                  variant="ghost"
                  size="sm"
                  isDisabled={isDisabled || index === order.length - 1}
                  onClick={() => {
                    const next = [...order];
                    [next[index + 1], next[index]] = [next[index], next[index + 1]];
                    onChange({ orderAnswer: next });
                  }}
                >
                  <ArrowDown size={14} />
                </ButtonComponent>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (question.type === "MATCHING") {
    const pairValues = Array.from(
      new Set(
        question.options
          .map((option) => option.matchPair?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    );

    return (
      <div className="space-y-2">
        {question.options.map((option) => (
          <div
            key={option.id}
            className="grid gap-3 rounded-xl border border-border bg-surface p-3 sm:grid-cols-[1fr_1fr]"
          >
            <span className="text-sm text-text-primary">{option.optionText}</span>

            <select
              disabled={isDisabled}
              value={answer.matchAnswer?.[option.id] ?? ""}
              onChange={(event) =>
                onChange({
                  matchAnswer: {
                    ...(answer.matchAnswer ?? {}),
                    [option.id]: event.target.value,
                  },
                })
              }
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none"
            >
              <option value="">Selecione...</option>
              {pairValues.map((pair) => (
                <option key={`${option.id}-${pair}`} value={pair}>
                  {pair}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-border p-4 text-sm text-text-secondary">
      Tipo de questão não suportado.
    </div>
  );
}
