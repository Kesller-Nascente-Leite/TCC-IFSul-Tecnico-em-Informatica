import { CheckCircle2 } from "lucide-react";
import type { QuestionForm } from "./types";

interface QuestionPreviewProps {
  question: QuestionForm;
  accentColor: string;
}

export function QuestionPreview({ question, accentColor }: QuestionPreviewProps) {
  if (question.type === "ESSAY") {
    return (
      <p className="mt-4 text-sm" style={{ color: "var(--color-text-secondary)" }}>
        Resposta aberta com correcao manual.
      </p>
    );
  }

  if (question.type === "FILL_BLANKS") {
    const acceptableAnswers = question.config?.acceptableAnswers ?? [];

    return (
      <div className="mt-4 rounded-2xl border p-4" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
          Respostas aceitas
        </p>
        <p className="mt-2 text-sm" style={{ color: "var(--color-text-primary)" }}>
          {acceptableAnswers.length > 0
            ? acceptableAnswers.join(", ")
            : "Nenhuma resposta aceita configurada."}
        </p>
      </div>
    );
  }

  if (question.type === "ORDERING") {
    return (
      <div className="mt-4 space-y-2">
        {question.options.map((option, index) => (
          <div key={option.tempId} className="flex items-center gap-3 rounded-2xl border px-4 py-3" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
            <span className="text-sm font-semibold" style={{ color: accentColor }}>
              {index + 1}.
            </span>
            <span style={{ color: "var(--color-text-primary)" }}>
              {option.optionText || "Item sem texto"}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (question.type === "MATCHING") {
    return (
      <div className="mt-4 space-y-2">
        {question.options.map((option) => (
          <div key={option.tempId} className="grid gap-2 rounded-2xl border px-4 py-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
            <span style={{ color: "var(--color-text-primary)" }}>
              {option.optionText || "Item sem texto"}
            </span>
            <span className="text-center text-sm font-semibold" style={{ color: accentColor }}>
              combina com
            </span>
            <span style={{ color: "var(--color-text-primary)" }}>
              {option.matchPair || "Par nao informado"}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-2">
      {question.options.map((option, index) => (
        <div key={option.tempId} className="flex items-center gap-3 rounded-2xl border px-4 py-3" style={{ backgroundColor: "var(--color-surface)", borderColor: option.isCorrect ? accentColor : "var(--color-border)" }}>
          <span className="text-sm font-semibold" style={{ color: option.isCorrect ? accentColor : "var(--color-text-secondary)" }}>
            {String.fromCharCode(65 + index)}
          </span>
          <span className="flex-1 text-sm" style={{ color: option.isCorrect ? accentColor : "var(--color-text-primary)", fontWeight: option.isCorrect ? 600 : 400 }}>
            {option.optionText || "Opção sem texto"}
          </span>
          {option.isCorrect && <CheckCircle2 size={16} color={accentColor} />}
        </div>
      ))}
    </div>
  );
}