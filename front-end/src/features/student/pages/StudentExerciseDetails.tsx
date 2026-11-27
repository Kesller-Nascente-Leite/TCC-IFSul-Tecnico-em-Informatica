import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CircleCheckBig,
  ClipboardList,
  Clock3,
  Layers3,
  Trophy,
  X,
} from "lucide-react";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";
import type { ExerciseResponseDTO } from "@/shared/types/ExerciseResponseDTO";
import { DISPLAY_MODE_LABELS } from "@/shared/constants/Questionlabels";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { ModalComponent } from "@/shared/components/ui/ModalComponent";
import { NotificationComponent } from "@/shared/components/ui/NotificationComponent";
import { ExerciseStudentApi } from "@/features/student/api/exerciseStudent.api";

type ExerciseLocationState = {
  lesson?: { id?: number; title?: string };
  module?: { id?: number; title?: string };
  course?: { id?: number; title?: string };
};

export function StudentExerciseDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId, moduleId, lessonId, exerciseId } = useParams<{
    courseId: string;
    moduleId: string;
    lessonId: string;
    exerciseId: string;
  }>();

  const routeState = (location.state as ExerciseLocationState | null) ?? null;
  const parsedExerciseId = Number(exerciseId);

  const [exercise, setExercise] = useState<ExerciseResponseDTO | null>(null);
  const [attempts, setAttempts] = useState<AttemptResponseDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isAttemptsModalOpen, setIsAttemptsModalOpen] = useState(false);
  const [startBlockedReason, setStartBlockedReason] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const invalidRoute =
    !courseId ||
    !moduleId ||
    !lessonId ||
    !exerciseId ||
    Number.isNaN(parsedExerciseId);

  const inProgressAttempt = useMemo(
    () => attempts.find((attempt) => attempt.status === "IN_PROGRESS") ?? null,
    [attempts],
  );

  const latestAttempt = useMemo(() => {
    if (attempts.length === 0) return null;

    return [...attempts].sort((a, b) => b.attemptNumber - a.attemptNumber)[0];
  }, [attempts]);

  const completedAttempts = useMemo(
    () => attempts.filter((attempt) => attempt.status !== "IN_PROGRESS"),
    [attempts],
  );

  const bestAttempt = useMemo(() => {
    if (completedAttempts.length === 0) return null;

    return completedAttempts.reduce((best, attempt) => {
      if (!best) return attempt;

      return (attempt.score ?? 0) > (best.score ?? 0) ||
        ((attempt.score ?? 0) === (best.score ?? 0) &&
          (attempt.percentage ?? 0) > (best.percentage ?? 0))
        ? attempt
        : best;
    }, null as AttemptResponseDTO | null);
  }, [completedAttempts]);

  const questionCount =
    exercise?.questionsCount ??
    exercise?.questions?.length ??
    latestAttempt?.totalQuestions ??
    0;

  const attemptsUsed = attempts.length;
  const hasAttemptLimit = Boolean(exercise && exercise.maxAttempts > 0);
  const remainingAttempts = hasAttemptLimit
    ? Math.max(exercise!.maxAttempts - attemptsUsed, 0)
    : null;
  const canStartNewAttempt = Boolean(
    exercise &&
      exercise.isAvailable !== false &&
      (!hasAttemptLimit || remainingAttempts! > 0),
  );

  const getStartBlockedReason = () => {
    if (exercise?.isAvailable === false) {
      return "Este exercício não está disponível no momento. Ele pode estar inativo ou fora do período definido pelo professor.";
    }

    if (hasAttemptLimit && remainingAttempts === 0) {
      return `Você atingiu o limite de ${exercise?.maxAttempts} tentativa(s) para este exercício.`;
    }

    return "Não foi possível iniciar este exercício no momento.";
  };

  useEffect(() => {
    const loadExerciseData = async () => {
      if (invalidRoute) {
        setIsLoading(false);
        setNotification({
          type: "error",
          message: "Exercício inválido. Volte para a aula e tente novamente.",
        });
        return;
      }

      try {
        setIsLoading(true);

        const [exerciseResponse, attemptsResponse] = await Promise.all([
          ExerciseStudentApi.getById(parsedExerciseId, true),
          ExerciseStudentApi.listAttempts(parsedExerciseId),
        ]);

        setExercise(exerciseResponse.data);
        setAttempts(attemptsResponse.data ?? []);
      } catch (error) {
        console.error("Erro ao carregar exercicio:", error);
        setNotification({
          type: "error",
          message: "Não foi possível carregar os detalhes do exercício.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadExerciseData();
  }, [invalidRoute, parsedExerciseId]);

  const goBackToLessons = () => {
    navigate(`/student/my-courses/${courseId}/modules/${moduleId}/lessons`);
  };

  const openAttempt = (attemptId: number) => {
    navigate(
      `/student/my-courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/exercises/${exerciseId}/attempts/${attemptId}`,
      {
        state: routeState,
      },
    );
  };

  const handleStartAttempt = async () => {
    if (!exercise?.id || isStarting) return;

    if (inProgressAttempt) {
      setIsStartModalOpen(false);
      openAttempt(inProgressAttempt.id);
      return;
    }

    if (!canStartNewAttempt) {
      setIsStartModalOpen(false);
      setStartBlockedReason(getStartBlockedReason());
      return;
    }

    try {
      setIsStarting(true);
      const response = await ExerciseStudentApi.startAttempt(exercise.id, {
        exerciseId: exercise.id,
      });

      if (response.data?.id) {
        openAttempt(response.data.id);
        return;
      }

      setNotification({
        type: "error",
        message: "A tentativa foi iniciada, mas não foi possivel abrir a resolucao.",
      });
    } catch (error) {
      console.error("Erro ao iniciar tentativa:", error);
      setNotification({
        type: "error",
        message: "Não foi possivel iniciar a tentativa agora.",
      });
      setStartBlockedReason(getApiErrorMessage(error) ?? getStartBlockedReason());
    } finally {
      setIsStarting(false);
    }
  };

  const handleStartClick = () => {
    if (inProgressAttempt) {
      openAttempt(inProgressAttempt.id);
      return;
    }

    if (!canStartNewAttempt) {
      setStartBlockedReason(getStartBlockedReason());
      return;
    }

    setIsStartModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <ButtonComponent
          type="button"
          variant="ghost"
          size="sm"
          className="mb-3 w-fit"
          onClick={goBackToLessons}
        >
          <div className="flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Voltar para aulas</span>
          </div>
        </ButtonComponent>

        <h1 className="text-2xl font-bold text-text-primary">
          {isLoading ? "Carregando exercício..." : exercise?.title || "Exercício"}
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          {routeState?.lesson?.title
            ? `Aula: ${routeState.lesson.title}`
            : "Confira as informacoes antes de iniciar a tentativa."}
        </p>
      </div>

      {notification && (
        <NotificationComponent
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : !exercise ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
          <ClipboardList size={52} className="mb-3 text-text-secondary opacity-40" />
          <h3 className="font-bold text-text-primary">Exercicio não encontrado</h3>
          <p className="mt-1 max-w-md text-sm text-text-secondary">
            Este exercicio pode ter sido removido ou não esta disponivel no momento.
          </p>
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <InfoCard icon={<BookOpen size={16} />} label="Questoes" value={`${questionCount}`} />
            <InfoCard icon={<Trophy size={16} />} label="Pontuacao" value={`${exercise.totalPoints} pts`} />
            <InfoCard icon={<CircleCheckBig size={16} />} label="Aprovacao" value={`${exercise.passingScore}%`} />
            <InfoCard
              icon={<ClipboardList size={16} />}
              label="Tentativas"
              value={
                hasAttemptLimit
                  ? `${attemptsUsed}/${exercise.maxAttempts}`
                  : `${attemptsUsed} usadas`
              }
            />
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <InfoCard
              icon={<Clock3 size={16} />}
              label="Tempo limite"
              value={exercise.timeLimit ? `${exercise.timeLimit} min` : "Sem limite"}
            />
            <InfoCard
              icon={<Layers3 size={16} />}
              label="Tentativas restantes"
              value={remainingAttempts === null ? "Ilimitadas" : `${remainingAttempts}`}
            />
          </section>

          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <h2 className="text-lg font-bold text-text-primary">Resumo do exercicio</h2>

            {exercise.description && (
              <p className="mt-3 text-sm text-text-secondary">{exercise.description}</p>
            )}

            {exercise.instructions && (
              <div className="mt-4 rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  Instrucoes
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-text-primary">
                  {exercise.instructions}
                </p>
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <DetailItem
                label="Tentativas maximas"
                value={exercise.maxAttempts > 0 ? `${exercise.maxAttempts}` : "Ilimitadas"}
              />
              <DetailItem
                label="Modo de exibicao"
                value={DISPLAY_MODE_LABELS[exercise.questionDisplayMode]}
              />
              <DetailItem
                label="Embaralhar questoes"
                value={exercise.shuffleQuestions ? "Sim" : "Não"}
              />
              <DetailItem
                label="Embaralhar opcoes"
                value={exercise.shuffleOptions ? "Sim" : "Não"}
              />
              <DetailItem
                label="Mostrar pontuacao"
                value={exercise.showScore ? "Sim" : "Não"}
              />
              <DetailItem
                label="Permitir revisao"
                value={exercise.allowReview ? "Sim" : "Não"}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-primary" />
              <h2 className="text-lg font-bold text-text-primary">Disponibilidade</h2>
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              Periodo em que este exercicio pode ser realizado.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <DetailItem
                label="Abre em"
                value={formatAvailabilityDate(exercise.availableFrom)}
              />
              <DetailItem
                label="Fecha em"
                value={formatAvailabilityDate(exercise.availableUntil)}
              />
              <DetailItem
                label="Situacao atual"
                value={exercise.isAvailable === false ? "Indisponivel" : "Disponivel"}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-bold text-text-primary">Seu melhor resultado</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  A maior nota entre todas as tentativas concluidas.
                </p>
              </div>
              <div className="text-left sm:text-right">
                <strong className="block text-2xl text-primary">
                  {bestAttempt ? `${bestAttempt.percentage ?? 0}%` : "Ainda não há nota"}
                </strong>
                {bestAttempt && (
                  <span className="text-sm text-text-secondary">
                    {bestAttempt.score ?? 0} pontos na tentativa #{bestAttempt.attemptNumber}
                  </span>
                )}
              </div>
            </div>

            {bestAttempt && (
              <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <DetailItem
                  label="Resultado"
                  value={bestAttempt.passed ? "Aprovado" : "Não aprovado"}
                />
                <DetailItem
                  label="Tentativa"
                  value={`#${bestAttempt.attemptNumber}`}
                />
                <DetailItem
                  label="Questoes respondidas"
                  value={`${bestAttempt.answeredQuestions ?? 0}/${bestAttempt.totalQuestions ?? questionCount}`}
                />
                <DetailItem
                  label="Tempo gasto"
                  value={formatDuration(bestAttempt.timeSpent)}
                />
              </div>
            )}

            {latestAttempt && (
              <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <DetailItem label="Ultima tentativa" value={`#${latestAttempt.attemptNumber}`} />
                <DetailItem label="Status" value={formatAttemptStatus(latestAttempt.status)} />
                <DetailItem
                  label="Respondidas"
                  value={`${latestAttempt.answeredQuestions ?? 0}/${latestAttempt.totalQuestions ?? questionCount}`}
                />
                <DetailItem
                  label="Nota desta tentativa"
                  value={`${latestAttempt.score ?? 0} (${latestAttempt.percentage ?? 0}%)`}
                />
              </div>
            )}

            {attempts.length > 0 && (
              <ButtonComponent
                type="button"
                variant="outline"
                className="mt-4 gap-2"
                onClick={() => setIsAttemptsModalOpen(true)}
              >
                <ClipboardList size={16} />
                Ver minhas tentativas ({attempts.length})
              </ButtonComponent>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold text-text-primary">
                  {hasAttemptLimit && remainingAttempts === 0 && !inProgressAttempt
                    ? "Tentativas esgotadas"
                    : exercise.isAvailable === false
                    ? "Exercicio indisponivel"
                    : "Pronto para comecar?"}
                </h3>
                <p className="text-sm text-text-secondary">
                  {hasAttemptLimit && remainingAttempts === 0 && !inProgressAttempt
                    ? "Voce ja utilizou todas as tentativas permitidas para este exercicio."
                    : exercise.isAvailable === false
                    ? "Este exercicio não pode ser iniciado fora do periodo de disponibilidade."
                    : "Ao iniciar, sua tentativa sera registrada no sistema."}
                </p>
              </div>

              {hasAttemptLimit && remainingAttempts === 0 && !inProgressAttempt ? (
                <div className="flex shrink-0 items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <AlertTriangle size={20} className="shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold">Nenhuma tentativa restante</span>
                </div>
              ) : exercise.isAvailable !== false && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  {inProgressAttempt && (
                    <ButtonComponent
                      type="button"
                      variant="outline"
                      onClick={() => openAttempt(inProgressAttempt.id)}
                      className="gap-2"
                    >
                      <Layers3 size={16} />
                      Continuar tentativa
                    </ButtonComponent>
                  )}

                  <ButtonComponent
                    type="button"
                    onClick={handleStartClick}
                    isDisabled={isStarting}
                    className="gap-2"
                  >
                    <ClipboardList size={16} />
                    {inProgressAttempt ? "Continuar exercicio" : "Comecar exercicio"}
                  </ButtonComponent>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      <ConfirmDialog
        isOpen={isStartModalOpen}
        onOpenChange={setIsStartModalOpen}
        title="Iniciar exercicio?"
        message="Ao iniciar, sua tentativa sera registrada. Certifique-se de estar preparado antes de continuar."
        confirmText="Comecar"
        cancelText="Cancelar"
        useThemeColors
        onConfirm={handleStartAttempt}
        isLoading={isStarting}
      />

      <ConfirmDialog
        isOpen={Boolean(startBlockedReason)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setStartBlockedReason(null);
        }}
        title="Exercicio indisponivel"
        message={startBlockedReason}
        confirmText="Entendi"
        showCancelButton={false}
        variant="warning"
      />

      <ModalComponent
        isOpen={isAttemptsModalOpen}
        onOpenChange={setIsAttemptsModalOpen}
        size="3xl"
      >
        {(close) => (
          <div className="max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <h2 className="text-lg font-bold text-text-primary">
                  Todas as suas tentativas ({attempts.length})
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Confira suas notas e o andamento de cada tentativa deste exercicio.
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                className="rounded-lg p-2 text-text-secondary hover:bg-background hover:text-text-primary"
                aria-label="Fechar resumo das tentativas"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 p-5">
              {attempts
                .slice()
                .sort((a, b) => a.attemptNumber - b.attemptNumber)
                .map((attempt) => (
                  <div
                    key={attempt.id}
                    className={`rounded-xl border p-4 ${
                      bestAttempt?.id === attempt.id
                        ? "border-primary/50 bg-primary/5"
                        : "border-border bg-background"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-text-primary">
                            Tentativa #{attempt.attemptNumber}
                          </h3>
                          {bestAttempt?.id === attempt.id && (
                            <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                              Melhor nota
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-text-secondary">
                          {formatAttemptStatus(attempt.status)} - {formatAttemptDate(attempt.submittedAt ?? attempt.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-left sm:text-right">
                          <strong className="block text-lg text-text-primary">
                            {attempt.percentage ?? 0}%
                          </strong>
                          <span className="text-xs text-text-secondary">
                            {attempt.score ?? 0} pontos
                          </span>
                        </div>
                         {attempt.status === "IN_PROGRESS" ? (
                          <ButtonComponent
                            type="button"
                            size="sm"
                            onClick={() => {
                              close();
                              openAttempt(attempt.id);
                            }}
                          >
                            Continuar
                          </ButtonComponent>
                        ) : exercise?.allowReview ? (
                          <ButtonComponent
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              close();
                              openAttempt(attempt.id);
                            }}
                          >
                            Revisar
                          </ButtonComponent>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 border-t border-border pt-3 text-sm sm:grid-cols-3">
                      <span className="text-text-secondary">
                        Respondidas: <strong className="text-text-primary">{attempt.answeredQuestions ?? 0}/{attempt.totalQuestions ?? questionCount}</strong>
                      </span>
                      <span className="text-text-secondary">
                        Resultado: <strong className="text-text-primary">{attempt.passed ? "Aprovado" : "Não aprovado"}</strong>
                      </span>
                      <span className="text-text-secondary">
                        Tempo: <strong className="text-text-primary">{formatDuration(attempt.timeSpent)}</strong>
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </ModalComponent>
    </div>
  );
}

function formatAttemptStatus(status: AttemptResponseDTO["status"]) {
  const labels: Record<AttemptResponseDTO["status"], string> = {
    IN_PROGRESS: "Em andamento",
    SUBMITTED: "Enviada",
    GRADED: "Corrigida",
    EXPIRED: "Expirada",
  };

  return labels[status];
}

function formatAttemptDate(value?: string | number | Date) {
  if (!value) return "Data não informada";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não informada";

  return date.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formatAvailabilityDate(value?: string) {
  if (!value) return "Não definida";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Não definida";

  return date.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formatDuration(seconds?: number) {
  if (!seconds || seconds < 0) return "0s";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes > 0 ? `${minutes}min ${remainingSeconds}s` : `${remainingSeconds}s`;
}

function getApiErrorMessage(error: unknown) {
  if (!error || typeof error !== "object" || !("response" in error)) {
    return null;
  }

  const response = error.response;
  if (!response || typeof response !== "object" || !("data" in response)) {
    return null;
  }

  const data = response.data;
  if (!data || typeof data !== "object") return null;

  if ("message" in data && typeof data.message === "string") {
    return data.message;
  }

  return null;
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-text-secondary">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <strong className="mt-2 block text-xl text-text-primary">{value}</strong>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-xs font-medium text-text-secondary">{label}</p>
      <p className="mt-1 text-sm font-semibold text-text-primary">{value}</p>
    </div>
  );
}
