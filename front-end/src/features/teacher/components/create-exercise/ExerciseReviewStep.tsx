import { Eye } from "lucide-react";
import { PointsSummary } from "@/features/teacher/components/PointsSummary";
import { MetricCard } from "@/features/teacher/components/exercise-edit/MetricCard";
import { ReviewRow } from "@/features/teacher/components/exercise-edit/ReviewRow";
import { SectionBlock } from "@/features/teacher/components/exercise-edit/SectionBlock";
import type { ExerciseFormState, QuestionForm } from "./types";
import {
  formatDateTimeDisplay,
  getAvailabilityStatusLabel,
  getDisplayModeLabel,
  getQuestionTypeLabel,
} from "./utils";
import { QuestionPreview } from "./QuestionPreview";

interface ExerciseReviewStepProps {
  form: ExerciseFormState;
  questions: QuestionForm[];
  totalQuestionPoints: number;
  accentColor: string;
}

export function ExerciseReviewStep({
  form,
  questions,
  totalQuestionPoints,
  accentColor,
}: ExerciseReviewStepProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl border p-6" style={{ backgroundColor: "var(--color-surface-secondary)", borderColor: "var(--color-border)" }}>
          <div className="flex items-start gap-3">
            <div className="mt-1 rounded-2xl p-3" style={{ backgroundColor: "var(--color-surface)", color: accentColor }}>
              <Eye size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold" style={{ color: "var(--color-text-primary)" }}>
                Revisao final
              </h2>
              <p className="mt-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>
                Confira o resumo, o gabarito e as configuracoes antes de salvar.
              </p>
            </div>
          </div>

          <h3 className="mt-6 text-2xl font-bold" style={{ color: "var(--color-text-primary)" }}>
            {form.title.trim() || "Exercicio sem titulo"}
          </h3>
          {form.description.trim() && (
            <p className="mt-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
              {form.description}
            </p>
          )}
          {form.instructions.trim() && (
            <div className="mt-5 rounded-2xl border p-4" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                Instrucoes
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm" style={{ color: "var(--color-text-primary)" }}>
                {form.instructions}
              </p>
            </div>
          )}
        </div>

        <div className="rounded-3xl border p-6" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
          <h3 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
            Indicadores
          </h3>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <MetricCard label="Questões" value={questions.length.toString()} />
            <MetricCard label="Pontos" value={form.totalPoints.toString()} />
            <MetricCard label="Minimo" value={`${form.passingScore}%`} />
            <MetricCard label="Tempo" value={form.timeLimit === "" ? "Livre" : `${form.timeLimit} min`} />
          </div>
          <div className="mt-4 rounded-2xl border p-4" style={{ borderColor: "var(--color-border)" }}>
            <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
              Tentativas: {form.maxAttempts === 0 ? "Ilimitadas" : form.maxAttempts}
            </p>
            <p className="mt-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
              Exibicao: {getDisplayModeLabel(form.questionDisplayMode)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <SectionBlock
          title="Comportamento"
          description="Visao rapida das configuracoes que vao impactar a tentativa do aluno."
        >
          <div className="grid gap-3 md:grid-cols-2">
            <ReviewRow label="Embaralhar questões" value={form.shuffleQuestions ? "Sim" : "Nao"} />
            <ReviewRow label="Embaralhar opções" value={form.shuffleOptions ? "Sim" : "Nao"} />
            <ReviewRow label="Mostrar pontuacao" value={form.showScore ? "Sim" : "Nao"} />
            <ReviewRow label="Mostrar respostas corretas" value={form.showCorrectAnswers ? "Sim" : "Nao"} />
            <ReviewRow label="Permitir revisao" value={form.allowReview ? "Sim" : "Nao"} />
            <ReviewRow label="Distribuicao atual" value={`${totalQuestionPoints}/${form.totalPoints} pts`} />
          </div>
        </SectionBlock>

        <PointsSummary questions={questions} totalPoints={form.totalPoints} accentColor={accentColor} />
      </div>

      <SectionBlock
        title="Disponibilidade"
        description="Confirme quando o exercício abre, quando encerra e qual o status final.">
        <div className="grid gap-3 md:grid-cols-3">
          <ReviewRow label="Data de abertura" value={formatDateTimeDisplay(form.availableFrom)} />
          <ReviewRow label="Data de fechamento" value={formatDateTimeDisplay(form.availableUntil)} />
          <ReviewRow label="Status" value={getAvailabilityStatusLabel(form)} />
        </div>
      </SectionBlock>

      <SectionBlock
        title="Preview das questões"
        description="Esse resumo ajuda a validar rapidamente o tipo, a pontuacao e o gabarito de cada item."
      >
        <div className="space-y-4">
          {questions.map((question, index) => (
            <div key={question.tempId} className="rounded-2xl border p-5" style={{ backgroundColor: "var(--color-surface-secondary)", borderColor: "var(--color-border)" }}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold" style={{ backgroundColor: "var(--color-surface)", color: accentColor }}>
                      {index + 1}
                    </span>
                    <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: "var(--color-surface)", color: accentColor }}>
                      {getQuestionTypeLabel(question.type)}
                    </span>
                  </div>
                  <p className="mt-3 text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>
                    {question.questionText.trim() || "Pergunta sem enunciado"}
                  </p>
                </div>

                <div className="rounded-2xl px-4 py-2 text-sm font-semibold" style={{ backgroundColor: "var(--color-surface)", color: "var(--color-text-primary)" }}>
                  {question.points} pts
                </div>
              </div>

              <QuestionPreview question={question} accentColor={accentColor} />

              {question.explanation?.trim() && (
                <div className="mt-4 rounded-2xl border p-4" style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}>
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
                    Explicacao
                  </p>
                  <p className="mt-2 text-sm" style={{ color: "var(--color-text-primary)" }}>
                    {question.explanation}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionBlock>
    </div>
  );
}