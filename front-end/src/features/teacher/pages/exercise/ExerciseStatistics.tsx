import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Download,
  LoaderCircle,
  MessageSquare,
  RefreshCw,
  Users,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { NotificationComponent } from "@/shared/components/ui/NotificationComponent";
import { OverviewTab } from "@/features/teacher/components/OverviewTab";
import { AttemptsTab } from "@/features/teacher/components/AttemptsTab";
import { QuestionsTab } from "@/features/teacher/components/QuestionsTab";
import { ExerciseTeacherApi } from "@/features/teacher/api/exerciseTeacher.api";
import type { ExerciseResponseDTO } from "@/shared/types/ExerciseResponseDTO";
import type { ExerciseStatisticsDTO } from "@/shared/types/ExerciseStatisticsDTO";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";
import type { AttemptStatus } from "@/shared/types/AttemptStatus";
import type { ReactNode } from "react";
import { useTheme } from "@/app/providers/ThemeContext";
import { Button, Header } from "react-aria-components";

type TabType = "overview" | "attempts" | "questions";

const attemptStatusLabels: Record<AttemptStatus, string> = {
  IN_PROGRESS: "Em andamento",
  SUBMITTED: "Enviada",
  GRADED: "Corrigida",
  EXPIRED: "Expirada",
};

const escapeCsvCell = (value: string | number) => {
  const text = String(value);
  const safeText = /^[\s]*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
};

const formatCsvDate = (value?: string | number | Date) => {
  if (value === undefined || value === null || value === "") {
    return "Não informado";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString("pt-BR");
};

const getAttemptResult = (attempt: AttemptResponseDTO) => {
  switch (attempt.status) {
    case "IN_PROGRESS":
      return "Em andamento";
    case "SUBMITTED":
      return "Aguardando correção";
    case "EXPIRED":
      return "Expirada";
    case "GRADED":
      return attempt.passed ? "Aprovado" : "Reprovado";
  }
};

export function ExerciseStatistics() {
  const { exerciseId, courseId, moduleId, lessonId } = useParams<{
    exerciseId: string;
    courseId: string;
    moduleId: string;
    lessonId: string;
  }>();
  const { accentColor, isDark } = useTheme();
  const navigate = useNavigate();

  const [selectedTab, setSelectedTab] = useState<TabType>("overview");
  const [statistics, setStatistics] = useState<ExerciseStatisticsDTO | null>(
    null,
  );
  const [exercise, setExercise] = useState<ExerciseResponseDTO | null>(null);
  const [attempts, setAttempts] = useState<AttemptResponseDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  useEffect(() => {
    let isActive = true;

    const loadData = async () => {
      const parsedExerciseId = Number(exerciseId);
      if (!exerciseId || !Number.isInteger(parsedExerciseId) || parsedExerciseId <= 0) {
        setLoadError(true);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setLoadError(false);

      try {
        const [statsResponse, attemptsResponse, exerciseResponse] =
          await Promise.all([
            ExerciseTeacherApi.getStatistics(parsedExerciseId),
            ExerciseTeacherApi.listAttempts(parsedExerciseId),
            ExerciseTeacherApi.getById(parsedExerciseId, true),
          ]);

        if (!isActive) return;
        setStatistics(statsResponse.data);
        setAttempts(attemptsResponse.data ?? []);
        setExercise(exerciseResponse.data);
      } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
        if (isActive) setLoadError(true);
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadData();

    return () => {
      isActive = false;
    };
  }, [exerciseId, reloadKey]);

  const formatDateTime = (value?: string) => {
    if (!value) return "Não definido";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(date);
  };

  const handleExport = () => {
    const parsedExerciseId = Number(exerciseId);
    if (
      !Number.isInteger(parsedExerciseId) ||
      parsedExerciseId <= 0 ||
      !statistics
    ) {
      return;
    }

    try {
      const generatedAt = new Date();
      const exerciseTitle =
        statistics.exerciseTitle ?? exercise?.title ?? "Exercício";
      const rows: Array<Array<string | number>> = [
        ["RELATÓRIO DE DESEMPENHO DO EXERCÍCIO"],
        ["Exercício", exerciseTitle],
        ["ID do exercício", parsedExerciseId],
        ["Relatório gerado em", generatedAt.toLocaleString("pt-BR")],
        ["Alunos registrados", statistics.totalStudents],
        ["Total de tentativas", statistics.totalAttempts],
        ["Média da turma (%)", statistics.averagePercentage],
        ["Taxa de aprovação (%)", statistics.passRate ??
          (statistics.totalAttempts > 0
            ? (statistics.passedCount / statistics.totalAttempts) * 100
            : 0)],
        ["Tentativas aprovadas", statistics.passedCount],
        ["Tentativas reprovadas", statistics.failedCount],
        [
          "Tentativas em andamento",
          attempts.filter((attempt) => attempt.status === "IN_PROGRESS").length,
        ],
        [
          "Tentativas enviadas aguardando correção",
          attempts.filter((attempt) => attempt.status === "SUBMITTED").length,
        ],
        [
          "Tentativas corrigidas",
          attempts.filter((attempt) => attempt.status === "GRADED").length,
        ],
        [
          "Tentativas expiradas",
          attempts.filter((attempt) => attempt.status === "EXPIRED").length,
        ],
        ["Tempo médio (segundos)", statistics.averageTimeSpent],
        ["Maior nota", statistics.highestScore],
        ["Menor nota", statistics.lowestScore],
        ["Nota máxima do exercício", exercise?.totalPoints ?? "Não informado"],
        ["Nota mínima para aprovação", exercise?.passingScore ?? "Não informado"],
        [],
        [
          "ID da tentativa",
          "ID do aluno",
          "Nome do aluno",
          "E-mail do aluno",
          "Número da tentativa",
          "Status da tentativa",
          "Resultado",
          "Nota",
          "Percentual (%)",
          "Questões respondidas",
          "Total de questões",
          "Tempo gasto (segundos)",
          "Tempo restante (segundos)",
          "Iniciada em",
          "Enviada em",
          "Corrigida em",
          "Feedback do professor",
        ],
        ...attempts.map((attempt) => [
          attempt.id,
          attempt.studentId,
          attempt.studentName || "Não informado",
          attempt.studentEmail || "Não informado",
          attempt.attemptNumber,
          attemptStatusLabels[attempt.status] ?? attempt.status,
          getAttemptResult(attempt),
          attempt.score,
          attempt.percentage,
          attempt.answeredQuestions ?? "Não informado",
          attempt.totalQuestions ?? "Não informado",
          attempt.timeSpent,
          attempt.remainingTime ?? "Não informado",
          formatCsvDate(attempt.startedAt),
          formatCsvDate(attempt.submittedAt),
          formatCsvDate(attempt.gradedAt),
          attempt.teacherFeedback || "Não informado",
        ]),
      ];

      const csvContent = `\uFEFFsep=;\r\n${rows
        .map((row) => row.map(escapeCsvCell).join(";"))
        .join("\r\n")}`;
      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeTitle = exerciseTitle
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
      link.href = url;
      link.download = `desempenho-${safeTitle || parsedExerciseId}-${generatedAt
        .toISOString()
        .slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setNotification({
        type: "success",
        message: "Resultados exportados com sucesso!",
      });
    } catch (error) {
      console.error("Erro ao exportar:", error);
      setNotification({
        type: "error",
        message: "Erro ao exportar resultados",
      });
    }
  };

  const backToExercises = () =>
    navigate(
      `/teacher/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/exercises`,
    );

  return (
    <div
      className="min-h-screen pb-12"
      style={{ backgroundColor: "var(--color-bg-main)" }}
    >
      <Header
        className="border-b backdrop-blur-lg lg:sticky lg:top-0 lg:z-10"
        style={{
          backgroundColor: isDark
            ? "rgba(24, 24, 27, 0.88)"
            : "rgba(255, 255, 255, 0.88)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <Button
            onPress={backToExercises}
            className="mb-4 inline-flex items-center gap-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2"
            style={{ color: "var(--color-text-secondary)" }}
          >
            <ArrowLeft size={18} />
            Voltar para exercícios
          </Button>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 items-start gap-4">
              <div
                className="hidden rounded-2xl p-3 sm:block"
                style={{
                  backgroundColor: `${accentColor}18`,
                  color: accentColor,
                }}
              >
                <BarChart3 size={28} />
              </div>
              <div className="min-w-0">
                <p
                  className="mb-1 text-xs font-bold uppercase tracking-[0.16em]"
                  style={{ color: accentColor }}
                >
                  Desempenho da turma
                </p>
                <h1
                  className="text-2xl font-bold leading-tight sm:text-3xl"
                  style={{ color: "var(--color-text-primary)" }}
                >
                  Estatísticas do exercício
                </h1>
                <p
                  className="mt-1 break-words text-sm sm:text-base"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {statistics?.exerciseTitle ??
                    exercise?.title ??
                    "Resultados e tentativas"}
                </p>
              </div>
            </div>

            <div className="flex w-full items-center gap-2 lg:w-auto">
              <ButtonComponent
                onPress={() => setReloadKey((current) => current + 1)}
                variant="outline"
                size="sm"
                isDisabled={isLoading}
                aria-label="Atualizar estatísticas"
                className="w-11 shrink-0 gap-2 sm:w-auto"
              >
                <RefreshCw
                  size={16}
                  className={isLoading ? "animate-spin" : ""}
                />
                <span className="hidden sm:inline">Atualizar</span>
              </ButtonComponent>
              <ButtonComponent
                onPress={handleExport}
                variant="primary"
                size="sm"
                className="min-w-0 flex-1 gap-2 lg:flex-none"
              >
                <Download size={16} />
                <span className="truncate">Exportar resultados</span>
              </ButtonComponent>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <AvailabilityChip
              label="Disponível a partir de"
              value={formatDateTime(exercise?.availableFrom)}
              accentColor={accentColor}
            />
            <AvailabilityChip
              label="Disponível até"
              value={formatDateTime(exercise?.availableUntil)}
              accentColor={accentColor}
            />
          </div>

          <nav
            className="-mb-px mt-5 flex gap-1 overflow-x-auto border-b"
            style={{ borderColor: "var(--color-border)" }}
            aria-label="Seções das estatísticas"
          >
            <TabButton
              active={selectedTab === "overview"}
              onClick={() => setSelectedTab("overview")}
              icon={<BarChart3 size={17} />}
              label="Visão geral"
              accentColor={accentColor}
            />
            <TabButton
              active={selectedTab === "attempts"}
              onClick={() => setSelectedTab("attempts")}
              icon={<Users size={17} />}
              label={`Tentativas (${attempts.length})`}
              accentColor={accentColor}
            />
            <TabButton
              active={selectedTab === "questions"}
              onClick={() => setSelectedTab("questions")}
              icon={<MessageSquare size={17} />}
              label="Questões"
              accentColor={accentColor}
            />
          </nav>
        </div>
      </Header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {notification && (
          <div className="mb-6">
            <NotificationComponent
              type={notification.type}
              message={notification.message}
              onClose={() => setNotification(null)}
              duration={3000}
            />
          </div>
        )}

        {isLoading ? (
          <div className="space-y-5" aria-live="polite" aria-busy="true">
            <div
              className="flex items-center gap-2 text-sm font-medium"
              style={{ color: accentColor }}
            >
              <LoaderCircle className="animate-spin" size={18} />
              Carregando dados do exercício...
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-2xl border"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    borderColor: "var(--color-border)",
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {Array.from({ length: 2 }, (_, index) => (
                <div
                  key={index}
                  className="h-64 animate-pulse rounded-2xl border"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    borderColor: "var(--color-border)",
                  }}
                />
              ))}
            </div>
          </div>
        ) : loadError || !statistics ? (
          <div
            className="rounded-2xl border px-6 py-12 text-center"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
            role="alert"
          >
            <AlertCircle
              className="mx-auto mb-4"
              size={40}
              style={{ color: "var(--color-error)" }}
            />
            <h2
              className="text-lg font-bold"
              style={{ color: "var(--color-text-primary)" }}
            >
              Não foi possível carregar as estatísticas
            </h2>
            <p
              className="mx-auto mt-2 max-w-md text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Verifique sua conexão e tente novamente. Os dados serão buscados
              novamente sem sair desta página.
            </p>
            <ButtonComponent
              onPress={() => setReloadKey((current) => current + 1)}
              className="mx-auto mt-5 gap-2"
            >
              <RefreshCw size={16} />
              Tentar novamente
            </ButtonComponent>
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">
            {selectedTab === "overview" && (
              <OverviewTab
                statistics={statistics}
                attempts={attempts}
                accentColor={accentColor}
              />
            )}
            {selectedTab === "attempts" && (
              <AttemptsTab
                attempts={attempts}
                accentColor={accentColor}
                questions={exercise?.questions ?? []}
              />
            )}
            {selectedTab === "questions" && (
              <QuestionsTab
                statistics={statistics}
                accentColor={accentColor}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function AvailabilityChip({
  label,
  value,
  accentColor,
}: {
  label: string;
  value: string;
  accentColor: string;
}) {
  return (
    <div
      className="flex min-w-0 items-center gap-3 rounded-xl border px-3 py-3 sm:px-4"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <CalendarDays className="shrink-0" size={18} style={{ color: accentColor }} />
      <div className="min-w-0">
        <p
          className="text-xs font-medium"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {label}
        </p>
        <p
          className="truncate text-sm font-semibold"
          style={{ color: "var(--color-text-primary)" }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  accentColor,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  accentColor: string;
}) {
  return (
    <Button
      onPress={onClick}
      aria-current={active ? "page" : undefined}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 sm:px-4 ${
        active ? "" : "border-transparent"
      }`}
      style={{
        color: active ? accentColor : "var(--color-text-secondary)",
        borderColor: active ? accentColor : "transparent",
      }}
    >
      {icon}
      {label}
    </Button>
  );
}
