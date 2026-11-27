import { useState } from "react";
import {
  X,
  CheckCircle,
  XCircle,
  Save,
  Award,
  MessageSquare,
  AlertCircle,
  LightbulbIcon,
} from "lucide-react";
import { ModalComponent } from "@/shared/components/ui/ModalComponent";
import { Button, Label, TextArea } from "react-aria-components";
import { ExerciseTeacherApi } from "@/features/teacher/api/exerciseTeacher.api";
import type { AnswerResponseDTO } from "@/shared/types/AnswerResponseDTO";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";
import type { QuestionResponseDTO } from "@/shared/types/QuestionResponseDTO";

interface EssayAnswer {
  questionId: number;
  answerId?: number;
  questionType?: AnswerResponseDTO["questionType"];
  questionText: string;
  studentAnswer: string;
  maxPoints: number;
  pointsEarned: number;
  isCorrect: boolean;
  feedback: string;
  isAnswered: boolean;
}

// Modal de Correção
export function GradingModal({
  attempt,
  questions,
  onClose,
  onSaved,
}: {
  attempt: AttemptResponseDTO;
  questions: QuestionResponseDTO[];
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [essayAnswers, setEssayAnswers] = useState<EssayAnswer[]>(() =>
    questions.length > 0
      ? [...questions]
          .sort((first, second) => first.order - second.order)
          .map((question) => {
            const answer = attempt.answers?.find(
              (item) => item.questionId === question.id,
            );
            const isAnswered = hasStudentAnswer(answer);

            return {
              questionId: question.id,
              answerId: answer?.id,
              questionType: question.type,
              questionText: question.questionText,
              studentAnswer: answer
                ? formatStudentAnswer(answer, question)
                : "Não respondida",
              maxPoints: question.points,
              pointsEarned: Number(answer?.pointsEarned ?? 0),
              isCorrect: answer?.isCorrect ?? false,
              feedback: answer?.feedback ?? "",
              isAnswered,
            };
          })
      : (attempt.answers ?? []).map((answer) => ({
          questionId: answer.questionId,
          answerId: answer.id,
          questionType: answer.questionType,
          questionText: answer.questionText ?? "Questão",
          studentAnswer: formatStudentAnswer(answer),
          maxPoints: answer.maxPoints ?? 0,
          pointsEarned: Number(answer.pointsEarned ?? 0),
          isCorrect: answer.isCorrect ?? false,
          feedback: answer.feedback ?? "",
          isAnswered: hasStudentAnswer(answer),
        })),
  );
  const [isSaving, setIsSaving] = useState(false);

  const updateEssay = (questionId: number, updates: Partial<EssayAnswer>) => {
    setEssayAnswers(
      essayAnswers.map((essay) =>
        essay.questionId === questionId ? { ...essay, ...updates } : essay,
      ),
    );
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      for (const essay of essayAnswers.filter(
        (answer) =>
          answer.questionType === "ESSAY" &&
          answer.isAnswered &&
          answer.answerId !== undefined,
      )) {
        if (essay.answerId === undefined) continue;
        await ExerciseTeacherApi.gradeAnswer(essay.answerId, {
          answerId: essay.answerId,
          isCorrect: essay.pointsEarned > 0,
          pointsEarned: essay.pointsEarned,
          feedback: essay.feedback,
        });
      }
      onSaved?.();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar correcoes:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const totalEarned = essayAnswers.reduce((sum, e) => sum + e.pointsEarned, 0);
  const totalMax = essayAnswers.reduce((sum, e) => sum + e.maxPoints, 0);
  const percentage = totalMax > 0 ? (totalEarned / totalMax) * 100 : 0;
  const objectiveAnswers = essayAnswers.filter(
    (answer) => answer.questionType !== "ESSAY",
  );
  const correctObjectiveAnswers = objectiveAnswers.filter(
    (answer) => answer.isCorrect,
  ).length;
  const objectivePercentage =
    objectiveAnswers.length > 0
      ? (correctObjectiveAnswers / objectiveAnswers.length) * 100
      : 0;
  return (
    <ModalComponent
      onClose={onClose}
      size="4xl"
      overlayClassName="bg-black/60"
      dialogClassName="flex h-full min-h-0 flex-col overflow-hidden"
      className="flex h-[90vh] max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">
              Respostas da Tentativa
            </h2>
            <p className="mt-1 text-text-secondary">
              {attempt.studentName} - Tentativa #{attempt.attemptNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-background hover:text-text-primary"
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-medium text-text-secondary">
                Objetivas corretas: {correctObjectiveAnswers} de{" "}
                {objectiveAnswers.length} · Questões: {essayAnswers.length}
              </span>
              <span className="font-bold text-text-primary">
                {totalEarned}/{totalMax} pontos ({percentage.toFixed(1)}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-border">
              <div
                className="h-full bg-linear-to-r from-blue-500 to-blue-600 transition-all duration-500"
                style={{
                  width: `${objectivePercentage}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
        {essayAnswers.map((essay, index) => (
          <div
            key={essay.questionId}
            className="overflow-hidden rounded-xl border-2 border-border bg-surface"
          >
            {/* Question Header */}
            <div className="border-b border-border bg-background p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                      Questão #{index + 1}
                    </span>
                    <span className="text-xs font-semibold text-text-secondary">
                      {formatQuestionType(essay.questionType)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-text-primary">
                    {essay.questionText}
                  </h3>
                </div>
                <div className="ml-4 text-right">
                  <p className="mb-1 text-xs text-text-secondary">Pontos</p>
                  <p className="text-xl font-bold text-text-primary">
                    {essay.maxPoints}
                  </p>
                </div>
              </div>
            </div>

            {/* Student Answer */}
            <div className="border-b border-primary/20 bg-primary/5 p-5">
              <div className="flex items-start gap-3 mb-2">
                <MessageSquare size={18} className="mt-1 text-primary" />
                <div className="flex-1">
                  <p className="mb-2 text-sm font-semibold text-text-primary">
                    Resposta do Aluno
                  </p>
                  {essay.isAnswered ? (
                    <>
                      <p className="whitespace-pre-wrap leading-relaxed text-text-primary">
                        {essay.studentAnswer}
                      </p>
                      <div className="mt-3 flex items-center gap-4 text-xs text-primary">
                        <span>
                          {essay.studentAnswer.trim().split(/\s+/).length}{" "}
                          palavras
                        </span>
                        <span>{essay.studentAnswer.length} caracteres</span>
                      </div>
                    </>
                  ) : (
                    <p className="font-medium text-amber-700 dark:text-amber-300">
                      Não respondida
                    </p>
                  )}
                </div>
              </div>
            </div>

            {essay.questionType === "ESSAY" && essay.isAnswered ? (
              <div className="p-5 space-y-4">
                {/* Quick Actions */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-text-primary">
                    Ação Rápida:
                  </span>
                  <button
                    onClick={() =>
                      updateEssay(essay.questionId, {
                        pointsEarned: essay.maxPoints,
                        isCorrect: true,
                        feedback: "Resposta completa e correta!",
                      })
                    }
                    className="rounded-lg bg-green-100 px-3 py-1.5 text-sm font-medium text-green-700 transition-colors hover:bg-green-200 dark:bg-green-950/40 dark:text-green-300"
                  >
                    <CheckCircle size={14} className="inline mr-1" />
                    Nota Máxima
                  </button>
                  <button
                    onClick={() =>
                      updateEssay(essay.questionId, {
                        pointsEarned: Math.floor(essay.maxPoints * 0.7),
                        isCorrect: true,
                        feedback: "Boa resposta, mas pode melhorar.",
                      })
                    }
                    className="rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    70%
                  </button>
                  <button
                    onClick={() =>
                      updateEssay(essay.questionId, {
                        pointsEarned: 0,
                        isCorrect: false,
                        feedback: "Resposta incorreta ou incompleta.",
                      })
                    }
                    className="rounded-lg bg-red-100 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-200 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <XCircle size={14} className="inline mr-1" />
                    Incorreta
                  </button>
                </div>

                {/* Manual Grading */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-text-primary">
                      <Award size={16} className="inline mr-1" />
                      Pontos Obtidos
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max={essay.maxPoints}
                        step="0.01"
                        value={essay.pointsEarned}
                        onChange={(e) => {
                          const enteredPoints = Number(e.target.value);
                          const pointsEarned = Number.isFinite(enteredPoints)
                            ? Math.min(
                                Math.max(enteredPoints, 0),
                                essay.maxPoints,
                              )
                            : 0;

                          updateEssay(essay.questionId, {
                            pointsEarned,
                            isCorrect: pointsEarned > 0,
                          });
                        }}
                        className="flex-1 rounded-lg border border-border bg-background px-4 py-3 text-lg font-bold text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                      />
                      <span className="font-medium text-text-secondary">
                        / {essay.maxPoints}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-text-secondary">
                      Minimo: 0 ponto | Maximo: {essay.maxPoints} pontos
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-text-primary">
                      Porcentagem
                    </label>
                    <div className="rounded-lg border border-border bg-background px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-text-primary">
                          {(
                            (essay.pointsEarned / essay.maxPoints) *
                            100
                          ).toFixed(1)}
                          %
                        </span>
                        {essay.pointsEarned >= essay.maxPoints * 0.7 ? (
                          <CheckCircle size={20} className="text-green-600" />
                        ) : (
                          <XCircle size={20} className="text-red-600" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feedback */}
                <div>
                  <Label className="mb-2 block text-sm font-semibold text-text-primary">
                    Feedback para o Aluno
                  </Label>
                  <TextArea
                    placeholder="Escreva um feedback construtivo..."
                    rows={3}
                    value={essay.feedback}
                    onChange={(e) =>
                      updateEssay(essay.questionId, {
                        feedback: e.target.value,
                      })
                    }
                    className="w-full resize-none rounded-lg border border-border bg-background px-4 py-3 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                {/* AI Suggestion (placeholder) */}
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <AlertCircle size={18} className="text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="mb-1 text-sm font-semibold text-text-primary">
                        <div className="justify-center">
                          <LightbulbIcon size={16} color="yellow" />
                          Sugestão da IA
                        </div>
                      </p>
                      <p className="text-sm text-text-secondary">
                        Esta resposta demonstra compreensão dos conceitos
                        principais. Sugestão: 16-18 pontos (80-90%)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : essay.questionType === "ESSAY" ? (
              <div className="flex items-center gap-2 border-t border-amber-200 bg-amber-50 p-5 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                <AlertCircle size={18} />
                <span>
                  Esta questão não foi respondida e não pode ser corrigida
                  manualmente.
                </span>
                <span className="ml-auto font-semibold">
                  0/{essay.maxPoints} pontos
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 border-t border-border p-5 text-sm">
                {essay.isCorrect ? (
                  <CheckCircle size={18} className="text-green-600" />
                ) : (
                  <XCircle size={18} className="text-red-600" />
                )}
                <span
                  className={
                    essay.isCorrect
                      ? "text-green-600 dark:text-green-300"
                      : "text-red-600 dark:text-red-300"
                  }
                >
                  Resposta {essay.isCorrect ? "correta" : "incorreta"}. Correção
                  automática.
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex shrink-0 items-center justify-between border-t border-border bg-background p-6">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-sm text-text-secondary">Pontuação Total</p>
            <p className="text-2xl font-bold text-text-primary">
              {totalEarned}/{totalMax}
            </p>
          </div>
          <div
            className={`px-4 py-2 rounded-lg font-bold ${
              percentage >= 70
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {percentage.toFixed(1)}%
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={onClose}
            isDisabled={isSaving}
            className="rounded-lg px-6 py-3 font-medium text-text-secondary transition-colors hover:bg-surface-hover"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            isDisabled={isSaving || essayAnswers.length === 0}
            className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <Save size={18} />
            Salvar Correção
          </Button>
        </div>
      </div>
    </ModalComponent>
  );
}

function formatQuestionType(type: AnswerResponseDTO["questionType"]) {
  const labels: Record<
    NonNullable<AnswerResponseDTO["questionType"]>,
    string
  > = {
    MULTIPLE_CHOICE_SINGLE: "Múltipla escolha",
    MULTIPLE_CHOICE_MULTIPLE: "Múltipla escolha",
    TRUE_FALSE: "Verdadeiro ou falso",
    ESSAY: "Dissertativa",
    FILL_BLANKS: "Preencher lacunas",
    ORDERING: "Ordenação",
    MATCHING: "Correspondência",
  };

  return type ? labels[type] : "Questão";
}

function formatStudentAnswer(
  answer: AnswerResponseDTO,
  question?: QuestionResponseDTO,
) {
  if (answer.textAnswer) return answer.textAnswer;
  if (answer.selectedOptions?.length) {
    const selectedOptions = answer.selectedOptions.map(
      (optionId) =>
        question?.options.find((option) => option.id === optionId)
          ?.optionText ?? `ID ${optionId}`,
    );
    return `Opções selecionadas: ${selectedOptions.join(", ")}`;
  }
  if (answer.orderAnswer?.length) {
    const orderedOptions = answer.orderAnswer.map(
      (optionId) =>
        question?.options.find((option) => option.id === optionId)
          ?.optionText ?? `ID ${optionId}`,
    );
    return `Ordem enviada: ${orderedOptions.join(" -> ")}`;
  }
  if (answer.matchAnswer && Object.keys(answer.matchAnswer).length > 0) {
    return Object.entries(answer.matchAnswer)
      .map(([optionId, pair]) => {
        const optionText = question?.options.find(
          (option) => option.id === Number(optionId),
        )?.optionText;
        return `${optionText ?? `ID ${optionId}`} -> ${pair}`;
      })
      .join(" | ");
  }

  return "Sem resposta";
}

function hasStudentAnswer(answer?: AnswerResponseDTO): boolean {
  if (!answer) return false;

  return Boolean(
    answer.textAnswer?.trim() ||
    answer.selectedOptions?.length ||
    answer.orderAnswer?.length ||
    (answer.matchAnswer && Object.keys(answer.matchAnswer).length > 0),
  );
}

// Componentes auxiliares
export function StatsCard({
  title,
  value,
  icon,
  trend,
  trendLabel,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: number;
  trendLabel: string;
  color: "blue" | "green" | "purple" | "amber";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    green: "bg-green-50 text-green-600 border-green-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-6">
      <div className={`inline-flex p-3 rounded-lg ${colors[color]} mb-4`}>
        {icon}
      </div>
      <p className="text-sm text-zinc-600 mb-2">{title}</p>
      <p className="text-3xl font-bold text-zinc-900 mb-3">{value}</p>
      {trend !== 0 && (
        <div className="flex items-center gap-1.5">
          <span
            className={`text-sm font-semibold ${trend > 0 ? "text-green-600" : "text-red-600"}`}
          >
            {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
          </span>
          <span className="text-xs text-zinc-500">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}

export function DistributionBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const percentage = (count / total) * 100;

  const colors: Record<string, string> = {
    green: "bg-green-500",
    blue: "bg-blue-500",
    yellow: "bg-yellow-500",
    orange: "bg-orange-500",
    red: "bg-red-500",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-zinc-700">{label}</span>
        <span className="text-sm font-bold text-zinc-900">
          {count} ({percentage.toFixed(1)}%)
        </span>
      </div>
      <div className="h-3 bg-zinc-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colors[color]} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function QuestionsTab({ questions }: { questions: any[] }) {
  return (
    <div className="space-y-4">
      {questions.map((q) => (
        <div
          key={q.id}
          className="bg-white border border-zinc-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-full">
                  #{q.id}
                </span>
                <span className="text-xs font-semibold text-zinc-600">
                  {q.type}
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-900">{q.text}</h3>
            </div>

            {q.pendingReview && (
              <span className="ml-4 px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg text-sm font-semibold">
                {q.pendingReview} pendentes
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-zinc-600 mb-1">Respostas</p>
              <p className="text-2xl font-bold text-zinc-900">
                {q.totalAnswers}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-600 mb-1">Acertos</p>
              <p className="text-2xl font-bold text-green-600">
                {q.correctAnswers}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-600 mb-1">Taxa de Erro</p>
              <p
                className={`text-2xl font-bold ${
                  q.errorRate > 20
                    ? "text-red-600"
                    : q.errorRate > 10
                      ? "text-orange-600"
                      : "text-green-600"
                }`}
              >
                {q.errorRate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-green-500 to-green-600"
                style={{
                  width: `${q.totalAnswers > 0 ? (q.correctAnswers / q.totalAnswers) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
