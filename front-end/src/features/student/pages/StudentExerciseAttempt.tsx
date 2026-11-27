import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
} from "lucide-react";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";
import type { AnswerResponseDTO } from "@/shared/types/AnswerResponseDTO";
import type { ExerciseResponseDTO } from "@/shared/types/ExerciseResponseDTO";
import type { QuestionResponseDTO } from "@/shared/types/QuestionResponseDTO";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { NotificationComponent } from "@/shared/components/ui/NotificationComponent";
import { ExerciseStudentApi } from "@/features/student/api/exerciseStudent.api";
import {
  QuestionRenderer,
  type DraftAnswer,
} from "@/features/student/components/exercise/QuestionRenderer";

type AttemptLocationState = {
  lesson?: { id?: number; title?: string };
  module?: { id?: number; title?: string };
  course?: { id?: number; title?: string };
};

export function StudentExerciseAttempt() {
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId, moduleId, lessonId, exerciseId, attemptId } = useParams<{
    courseId: string;
    moduleId: string;
    lessonId: string;
    exerciseId: string;
    attemptId: string;
  }>();

  const routeState = (location.state as AttemptLocationState | null) ?? null;

  const parsedExerciseId = Number(exerciseId);
  const parsedAttemptId = Number(attemptId);

  const [exercise, setExercise] = useState<ExerciseResponseDTO | null>(null);
  const [attempt, setAttempt] = useState<AttemptResponseDTO | null>(null);
  const [answers, setAnswers] = useState<Record<number, DraftAnswer>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingAnswer, setIsSavingAnswer] = useState(false);
  const [isSubmittingAttempt, setIsSubmittingAttempt] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const invalidRoute =
    !courseId ||
    !moduleId ||
    !lessonId ||
    !exerciseId ||
    !attemptId ||
    Number.isNaN(parsedExerciseId) ||
    Number.isNaN(parsedAttemptId);

  const questions = useMemo(() => {
    const base = exercise?.questions ?? [];
    return [...base].sort((a, b) => a.order - b.order);
  }, [exercise?.questions]);

  const answeredCount = useMemo(() => {
    return questions.filter((question) =>
      isQuestionAnswered(question, answers[question.id]),
    ).length;
  }, [answers, questions]);

  const isSequentialMode = exercise?.questionDisplayMode === "SEQUENTIAL";
  const currentQuestion = questions[currentQuestionIndex] ?? null;
  const isReviewMode = Boolean(attempt && attempt.status !== "IN_PROGRESS");
  const isReadOnly = isReviewMode || isSubmittingAttempt;

  useEffect(() => {
    const loadAttemptData = async () => {
      if (invalidRoute) {
        setIsLoading(false);
        setNotification({
          type: "error",
          message: "Tentativa invalida. Volte para a tela anterior.",
        });
        return;
      }

      try {
        setIsLoading(true);

        const [exerciseResponse, attemptResponse] = await Promise.all([
          ExerciseStudentApi.getById(parsedExerciseId, true),
          ExerciseStudentApi.getAttempt(parsedAttemptId),
        ]);

        const loadedExercise = exerciseResponse.data;
        const loadedAttempt = attemptResponse.data;

        setExercise(loadedExercise);
        setAttempt(loadedAttempt);

        if (loadedExercise.timeLimit) {
          const fallbackSeconds = loadedExercise.timeLimit * 60;
          const loadedRemainingSeconds = loadedAttempt.remainingTime;
          setRemainingSeconds(
            typeof loadedRemainingSeconds === "number"
              ? Math.max(loadedRemainingSeconds, 0)
              : fallbackSeconds,
          );
        }

        const initialAnswers: Record<number, DraftAnswer> = {};

        for (const question of loadedExercise.questions ?? []) {
          const existingAnswer = loadedAttempt.answers?.find(
            (answer) => answer.questionId === question.id,
          );

          if (existingAnswer) {
            initialAnswers[question.id] = {
              selectedOptions: existingAnswer.selectedOptions,
              textAnswer: existingAnswer.textAnswer,
              orderAnswer: existingAnswer.orderAnswer,
              matchAnswer: existingAnswer.matchAnswer,
            };
            continue;
          }

          if (question.type === "ORDERING") {
            initialAnswers[question.id] = {
              orderAnswer: question.options
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((option) => option.id),
            };
          }
        }

        setAnswers(initialAnswers);
      } catch (error) {
        console.error("Erro ao carregar tentativa:", error);
        setNotification({
          type: "error",
          message: "Não foi possível carregar a resolução deste exercício.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadAttemptData();
  }, [invalidRoute, parsedAttemptId, parsedExerciseId]);

  const goBackToDetails = useCallback(() => {
    navigate(
      `/student/my-courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/exercises/${exerciseId}`,
      {
        state: routeState,
      },
    );
  }, [courseId, exerciseId, lessonId, moduleId, navigate, routeState]);

  const updateQuestionAnswer = (questionId: number, next: DraftAnswer) => {
    setAnswers((current) => ({
      ...current,
      [questionId]: {
        ...current[questionId],
        ...next,
      },
    }));
  };

  const saveQuestionAnswer = async (question: QuestionResponseDTO) => {
    if (!attempt?.id || isSavingAnswer || isReadOnly) return;

    const answer = answers[question.id] ?? {};

    if (question.isRequired && !isQuestionAnswered(question, answer)) {
      setNotification({
        type: "error",
        message: "Preencha a resposta da questao antes de salvar.",
      });
      return;
    }

    try {
      setIsSavingAnswer(true);
      await ExerciseStudentApi.submitAnswer({
        attemptId: attempt.id,
        questionId: question.id,
        selectedOptions: answer.selectedOptions,
        textAnswer: answer.textAnswer?.trim() || undefined,
        orderAnswer: answer.orderAnswer,
        matchAnswer: answer.matchAnswer,
      });

      setNotification({
        type: "success",
        message: "Resposta salva com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao salvar resposta:", error);
      setNotification({
        type: "error",
        message:
          "Não foi possível salvar essa resposta. Verifique os dados e tente novamente.",
      });
    } finally {
      setIsSavingAnswer(false);
    }
  };

  const submitAttempt = useCallback(async (isAutomatic = false) => {
    if (!attempt?.id || !exercise) return;
    if (isSubmittingAttempt || attempt.status !== "IN_PROGRESS") return;

    if (!isAutomatic) {
      const unansweredRequired = questions.find(
        (question) =>
          question.isRequired && !isQuestionAnswered(question, answers[question.id]),
      );

      if (unansweredRequired) {
        const index = questions.findIndex((item) => item.id === unansweredRequired.id);
        if (index >= 0) {
          setCurrentQuestionIndex(index);
        }

        setNotification({
          type: "error",
          message: "Existem questoes obrigatorias sem resposta.",
        });
        return;
      }
    }

    try {
      setIsSubmittingAttempt(true);

      for (const question of questions) {
        const answer = answers[question.id] ?? {};

        if (!isQuestionAnswered(question, answer)) {
          continue;
        }

        await ExerciseStudentApi.submitAnswer({
          attemptId: attempt.id,
          questionId: question.id,
          selectedOptions: answer.selectedOptions,
          textAnswer: answer.textAnswer?.trim() || undefined,
          orderAnswer: answer.orderAnswer,
          matchAnswer: answer.matchAnswer,
        });
      }

      await ExerciseStudentApi.submitAttempt(attempt.id);

      setNotification({
        type: "success",
        message: isAutomatic
          ? "O tempo acabou. Suas respostas foram enviadas automaticamente."
          : "Tentativa enviada com sucesso.",
      });

      setTimeout(() => {
        goBackToDetails();
      }, 700);
    } catch (error) {
      console.error("Erro ao enviar tentativa:", error);
      setNotification({
        type: "error",
        message:
          "Nao foi possivel enviar a tentativa agora. Tente novamente em alguns instantes.",
      });
    } finally {
      setIsSubmittingAttempt(false);
    }
  }, [attempt, answers, exercise, goBackToDetails, isSubmittingAttempt, questions]);

  useEffect(() => {
    if (!exercise?.timeLimit || !attempt || attempt.status !== "IN_PROGRESS") {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current === null) return null;

        const next = Math.max(current - 1, 0);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [attempt, exercise?.timeLimit, submitAttempt]);

  useEffect(() => {
    if (
      remainingSeconds !== 0 ||
      !attempt ||
      attempt.status !== "IN_PROGRESS" ||
      isSubmittingAttempt
    ) {
      return;
    }

    void submitAttempt(true);
  }, [attempt, isSubmittingAttempt, remainingSeconds, submitAttempt]);

  const formattedRemainingTime = formatRemainingTime(remainingSeconds);
  const isTimeRunningOut = remainingSeconds !== null && remainingSeconds <= 60;

  return (
    <div className="space-y-6">
      <div>
        <ButtonComponent
          type="button"
          variant="ghost"
          size="sm"
          className="mb-3 w-fit"
          onClick={goBackToDetails}
        >
          <div className="flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Voltar para detalhes</span>
          </div>
        </ButtonComponent>

        <h1 className="text-2xl font-bold text-text-primary">
          {isLoading ? "Carregando tentativa..." : exercise?.title || "Resolver exercicio"}
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          {isReviewMode
            ? "Revisao da tentativa. As respostas nao podem ser alteradas."
            : routeState?.lesson?.title
            ? `Aula: ${routeState.lesson.title}`
            : "Responda as questoes e finalize a tentativa."}
        </p>
      </div>

      {notification && (
        <NotificationComponent
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
          duration={2500}
        />
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : !exercise || !attempt ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
          <ClipboardList size={52} className="mb-3 text-text-secondary opacity-40" />
          <h3 className="font-bold text-text-primary">Tentativa nao encontrada</h3>
          <p className="mt-1 max-w-md text-sm text-text-secondary">
            Nao foi possivel carregar os dados desta tentativa.
          </p>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-text-primary">
                  {isReviewMode ? "Revisao" : "Tentativa"} #{attempt.attemptNumber}
                </h2>
                <p className="text-sm text-text-secondary">
                  Questao {Math.min(currentQuestionIndex + 1, Math.max(questions.length, 1))} de {questions.length}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text-secondary">
                Progresso: <strong className="text-text-primary">{answeredCount}/{questions.length}</strong>
              </div>

              {remainingSeconds !== null && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                    isTimeRunningOut
                      ? "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
                      : "border-border bg-background text-text-primary"
                  }`}
                  role="timer"
                  aria-live="polite"
                >
                  {isTimeRunningOut ? <AlertTriangle size={16} /> : <Clock3 size={16} />}
                  <span>Tempo: {formattedRemainingTime}</span>
                </div>
              )}
            </div>
          </section>

          {questions.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-border bg-surface p-6 text-center">
              <p className="text-sm text-text-secondary">
                Este exercicio ainda nao possui questoes disponiveis.
              </p>
            </section>
          ) : isSequentialMode && currentQuestion ? (
            <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
              <QuestionCard
                index={currentQuestionIndex}
                total={questions.length}
                question={currentQuestion}
                answer={answers[currentQuestion.id] ?? {}}
                answerResult={getAnswerResult(attempt, currentQuestion.id)}
                isReviewMode={isReviewMode}
                onChange={(next) => updateQuestionAnswer(currentQuestion.id, next)}
                isDisabled={isReadOnly}
              />

              <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2">
                  <ButtonComponent
                    type="button"
                    variant="outline"
                    isDisabled={currentQuestionIndex === 0 || isSubmittingAttempt}
                    onClick={() =>
                      setCurrentQuestionIndex((current) => Math.max(current - 1, 0))
                    }
                  >
                    <div className="flex items-center gap-2">
                      <ArrowLeft size={16} />
                      <span>Anterior</span>
                    </div>
                  </ButtonComponent>

                  <ButtonComponent
                    type="button"
                    variant="outline"
                    isDisabled={
                      currentQuestionIndex >= questions.length - 1 || isSubmittingAttempt
                    }
                    onClick={() =>
                      setCurrentQuestionIndex((current) =>
                        Math.min(current + 1, questions.length - 1),
                      )
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span>Proxima</span>
                      <ArrowRight size={16} />
                    </div>
                  </ButtonComponent>
                </div>

                <ButtonComponent
                  type="button"
                  onClick={() => saveQuestionAnswer(currentQuestion)}
                  isLoading={isSavingAnswer}
                  isDisabled={isReadOnly}
                >
                  Salvar resposta
                </ButtonComponent>
              </div>
            </section>
          ) : (
            <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
              {questions.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  index={index}
                  total={questions.length}
                  question={question}
                  answer={answers[question.id] ?? {}}
                  answerResult={getAnswerResult(attempt, question.id)}
                  isReviewMode={isReviewMode}
                  onChange={(next) => updateQuestionAnswer(question.id, next)}
                  isDisabled={isReadOnly}
                />
              ))}
            </section>
          )}

          {!isReviewMode && (
          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-text-secondary">
                Revise suas respostas antes de finalizar. O envio conclui esta tentativa.
              </p>

              <ButtonComponent
                type="button"
                className="gap-2"
                isLoading={isSubmittingAttempt}
                isDisabled={attempt.status !== "IN_PROGRESS"}
                onClick={() => setIsSubmitModalOpen(true)}
              >
                <CheckCircle2 size={16} />
                Finalizar tentativa
              </ButtonComponent>
            </div>
          </section>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={isSubmitModalOpen}
        onOpenChange={setIsSubmitModalOpen}
        title="Enviar tentativa?"
        message="Ao confirmar, sua tentativa sera finalizada e enviada para correcao. Voce nao podera continuar editando as respostas desta tentativa."
        confirmText="Enviar"
        cancelText="Cancelar"
        variant="warning"
        useThemeColors
        onConfirm={submitAttempt}
        isLoading={isSubmittingAttempt}
      />
    </div>
  );
}

function formatRemainingTime(seconds: number | null) {
  if (seconds === null) return "";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function QuestionCard({
  index,
  total,
  question,
  answer,
  answerResult,
  isReviewMode,
  onChange,
  isDisabled,
}: {
  index: number;
  total: number;
  question: QuestionResponseDTO;
  answer: DraftAnswer;
  answerResult?: AnswerResponseDTO;
  isReviewMode: boolean;
  onChange: (next: DraftAnswer) => void;
  isDisabled: boolean;
}) {
  const isUnansweredEssay =
    isReviewMode &&
    question.type === "ESSAY" &&
    !answerResult?.textAnswer?.trim();

  return (
    <article className="rounded-xl border border-border bg-background p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          Questao {index + 1} de {total}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-text-secondary dark:bg-slate-800">
          {question.points} pts
        </span>
      </div>

      <p className="text-sm font-semibold text-text-primary sm:text-base">
        {question.questionText}
      </p>

      {isReviewMode && (answerResult || question.type === "ESSAY") && (
        <AnswerResultSummary
          answer={answerResult}
          questionType={question.type}
          maxPoints={question.points}
        />
      )}

      {!isUnansweredEssay && (
        <div className="mt-4">
          <QuestionRenderer
            question={question}
            answer={answer}
            onChange={onChange}
            isDisabled={isDisabled}
          />
        </div>
      )}
    </article>
  );
}

function AnswerResultSummary({
  answer,
  questionType,
  maxPoints,
}: {
  answer?: AnswerResponseDTO;
  questionType: QuestionResponseDTO["type"];
  maxPoints: number;
}) {
  const isUnanswered =
    questionType === "ESSAY" && !answer?.textAnswer?.trim();
  const isPendingManualGrade =
    questionType === "ESSAY" && !isUnanswered && answer?.isCorrect === false;
  const isCorrect = answer?.isCorrect === true;

  return (
    <div
      className={`mt-4 rounded-xl border p-3 text-sm ${
        isUnanswered || isPendingManualGrade
          ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
          : isCorrect
            ? "border-green-300 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/30 dark:text-green-200"
            : "border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200"
      }`}
    >
      <div className="flex items-center gap-2 font-semibold">
        {isUnanswered || isPendingManualGrade ? (
          <AlertTriangle size={16} />
        ) : isCorrect ? (
          <CheckCircle2 size={16} />
        ) : (
          <AlertTriangle size={16} />
        )}
        <span>
          {isUnanswered
            ? "Não respondida"
            : isPendingManualGrade
              ? "Aguardando correção do professor"
              : isCorrect
                ? "Resposta correta"
                : "Resposta incorreta"}
        </span>
      </div>
      <p className="mt-1">
        {isUnanswered
          ? "Nenhuma resposta foi enviada."
          : `Pontos: ${answer?.pointsEarned ?? 0}/${answer?.maxPoints ?? maxPoints}`}
      </p>
      {answer?.feedback && (
        <p className="mt-1 whitespace-pre-wrap">Feedback: {answer.feedback}</p>
      )}
    </div>
  );
}

function getAnswerResult(attempt: AttemptResponseDTO, questionId: number) {
  return attempt.answers?.find((answer) => answer.questionId === questionId);
}

function isQuestionAnswered(question: QuestionResponseDTO, answer?: DraftAnswer) {
  if (!answer) return false;

  if (
    question.type === "MULTIPLE_CHOICE_SINGLE" ||
    question.type === "MULTIPLE_CHOICE_MULTIPLE" ||
    question.type === "TRUE_FALSE"
  ) {
    return (answer.selectedOptions?.length ?? 0) > 0;
  }

  if (question.type === "ESSAY" || question.type === "FILL_BLANKS") {
    return Boolean(answer.textAnswer?.trim());
  }

  if (question.type === "ORDERING") {
    return (answer.orderAnswer?.length ?? 0) === question.options.length;
  }

  if (question.type === "MATCHING") {
    const matchAnswer = answer.matchAnswer ?? {};
    return question.options.every(
      (option) => Boolean(matchAnswer[option.id]?.trim()),
    );
  }

  return false;
}
