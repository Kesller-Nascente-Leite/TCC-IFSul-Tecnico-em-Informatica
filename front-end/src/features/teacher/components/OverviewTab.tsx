import {
  Award,
  CheckCircle2,
  Clock3,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import type { ExerciseStatisticsDTO } from "@/shared/types/ExerciseStatisticsDTO";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";

interface OverviewTabProps {
  statistics: ExerciseStatisticsDTO;
  attempts: AttemptResponseDTO[];
  accentColor: string;
}

const attemptStatuses = [
  { value: "IN_PROGRESS", label: "Em andamento", color: "#d97706" },
  { value: "SUBMITTED", label: "Enviada", color: "#2563eb" },
  { value: "GRADED", label: "Corrigida", color: "#16a34a" },
  { value: "EXPIRED", label: "Expirada", color: "#ef4444" },
] as const;

export function OverviewTab({
  statistics,
  attempts,
  accentColor,
}: OverviewTabProps) {
  const passRate =
    statistics.passRate ??
    (statistics.totalAttempts > 0
      ? (statistics.passedCount / statistics.totalAttempts) * 100
      : 0);
  const safePassRate = clampPercentage(passRate);
  const averagePercentage = clampPercentage(statistics.averagePercentage);
  const completedAttempts = statistics.passedCount + statistics.failedCount;
  const passingShare =
    completedAttempts > 0
      ? (statistics.passedCount / completedAttempts) * 100
      : 0;

  return (
    <div className="space-y-6">
      <section aria-labelledby="performance-summary">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="performance-summary"
              className="text-xl font-bold"
              style={{ color: "var(--color-text-primary)" }}
            >
              Visão geral
            </h2>
            <p
              className="text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Acompanhe os principais indicadores de desempenho.
            </p>
          </div>
          <p
            className="text-xs font-medium"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {statistics.totalStudents}{" "}
            {statistics.totalStudents === 1 ? "aluno" : "alunos"} ·{" "}
            {statistics.totalAttempts}{" "}
            {statistics.totalAttempts === 1 ? "tentativa" : "tentativas"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <MetricCard
            icon={<Users size={20} />}
            label="Tentativas"
            value={formatNumber(statistics.totalAttempts)}
            detail={`${formatNumber(statistics.totalStudents)} alunos`}
            color={accentColor}
          />
          <MetricCard
            icon={<Award size={20} />}
            label="Média da turma"
            value={`${Math.round(averagePercentage)}%`}
            detail="Média percentual"
            color="#6366f1"
          />
          <MetricCard
            icon={<TrendingUp size={20} />}
            label="Taxa de aprovação"
            value={`${Math.round(safePassRate)}%`}
            detail={`${statistics.passedCount} aprovados`}
            color="#16a34a"
          />
          <MetricCard
            icon={<Clock3 size={20} />}
            label="Tempo médio"
            value={formatTime(statistics.averageTimeSpent)}
            detail="Por tentativa"
            color="#d97706"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-5">
        <section
          className="rounded-2xl border p-5 sm:p-6 lg:col-span-3"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
          aria-labelledby="score-distribution"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3
                id="score-distribution"
                className="text-base font-bold"
                style={{ color: "var(--color-text-primary)" }}
              >
                Distribuição de resultados
              </h3>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                Comparativo entre alunos aprovados e reprovados
              </p>
            </div>
            <div
              className="rounded-xl p-2.5"
              style={{
                color: accentColor,
                backgroundColor: `${accentColor}18`,
              }}
            >
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="mb-5 flex h-3 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">
            <div
              className="rounded-full transition-all duration-500"
              style={{
                width: `${passingShare}%`,
                backgroundColor: "#16a34a",
              }}
            />
            <div
              className="transition-all duration-500"
              style={{
                width: `${100 - passingShare}%`,
                backgroundColor: completedAttempts > 0 ? "#ef4444" : "transparent",
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <ResultCount
              label="Aprovados"
              count={statistics.passedCount}
              color="#16a34a"
              icon={<CheckCircle2 size={18} />}
            />
            <ResultCount
              label="Reprovados"
              count={statistics.failedCount}
              color="#ef4444"
              icon={<XCircle size={18} />}
            />
          </div>
        </section>

        <section
          className="rounded-2xl border p-5 sm:p-6 lg:col-span-2"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
          aria-labelledby="score-range"
        >
          <h3
            id="score-range"
            className="text-base font-bold"
            style={{ color: "var(--color-text-primary)" }}
          >
            Faixa de notas
          </h3>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Notas registradas neste exercício
          </p>

          <div className="mt-5 space-y-4">
            <ScoreRow
              label="Maior nota"
              value={statistics.highestScore}
              color="#16a34a"
            />
            <ScoreRow
              label="Média de pontos"
              value={statistics.averageScore}
              color={accentColor}
            />
            <ScoreRow
              label="Menor nota"
              value={statistics.lowestScore}
              color="#ef4444"
            />
          </div>
        </section>
      </div>

      <section
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
        aria-labelledby="attempt-status-distribution"
      >
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="attempt-status-distribution"
              className="text-base font-bold"
              style={{ color: "var(--color-text-primary)" }}
            >
              Situação das tentativas
            </h3>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Acompanhe o andamento, envios e correções da turma.
            </p>
          </div>
          <p
            className="text-xs font-medium"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {formatNumber(attempts.length)}{" "}
            {attempts.length === 1 ? "tentativa registrada" : "tentativas registradas"}
          </p>
        </div>

        {attempts.length === 0 ? (
          <p
            className="rounded-xl border border-dashed p-5 text-center text-sm"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-secondary)",
            }}
          >
            Ainda não há tentativas para exibir.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {attemptStatuses.map((status) => {
              const count = attempts.filter(
                (attempt) => attempt.status === status.value,
              ).length;
              const percentage = (count / attempts.length) * 100;

              return (
                <div
                  key={status.value}
                  className="rounded-xl border p-4"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span
                      className="flex items-center gap-2 text-sm font-semibold"
                      style={{ color: "var(--color-text-primary)" }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: status.color }}
                      />
                      {status.label}
                    </span>
                    <span
                      className="text-sm font-bold tabular-nums"
                      style={{ color: status.color }}
                    >
                      {formatNumber(count)}{" "}
                      <span className="font-medium">
                        ({formatNumber(percentage)}%)
                      </span>
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--color-bg-main)" }}
                    role="img"
                    aria-label={`${status.label}: ${count} de ${attempts.length} tentativas`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: status.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  detail,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  color: string;
}) {
  return (
    <article
      className="group relative min-w-0 overflow-hidden rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: color }}
      />
      <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p
            className="text-xs font-medium sm:text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {label}
          </p>
          <p
            className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--color-text-primary)" }}
          >
            {value}
          </p>
          <p
            className="mt-1 text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {detail}
          </p>
        </div>
        <div
          className="shrink-0 rounded-xl p-2"
          style={{ color, backgroundColor: `${color}18` }}
        >
          <span className="block [&>svg]:h-[18px] [&>svg]:w-[18px] sm:[&>svg]:h-5 sm:[&>svg]:w-5">
            {icon}
          </span>
        </div>
      </div>
    </article>
  );
}

function ResultCount({
  label,
  count,
  color,
  icon,
}: {
  label: string;
  count: number;
  color: string;
  icon: ReactNode;
}) {
  return (
    <div
      className="flex min-w-0 items-center gap-2 rounded-xl border p-3 sm:gap-3"
      style={{ borderColor: "var(--color-border)" }}
    >
      <span style={{ color }}>{icon}</span>
      <div className="min-w-0">
        <p
          className="text-xs"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {label}
        </p>
        <p className="text-lg font-bold" style={{ color }}>
          {formatNumber(count)}
        </p>
      </div>
    </div>
  );
}

function ScoreRow({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span
        className="text-sm font-medium"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {label}
      </span>
      <span className="text-xl font-bold tabular-nums" style={{ color }}>
        {formatNumber(value)}
      </span>
    </div>
  );
}

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(
    Number.isFinite(value) ? value : 0,
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0 min";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  if (minutes === 0) return `${remainingSeconds} s`;
  return remainingSeconds > 0
    ? `${minutes} min ${remainingSeconds} s`
    : `${minutes} min`;
}
