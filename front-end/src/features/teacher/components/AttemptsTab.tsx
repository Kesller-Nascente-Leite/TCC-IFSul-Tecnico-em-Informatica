import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Eye,
  Send,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";
import type { QuestionResponseDTO } from "@/shared/types/QuestionResponseDTO";
import { GradingModal } from "@/features/teacher/components/Grading";

const getAttemptStatus = (
  attempt: AttemptResponseDTO,
): { label: string; color: string; Icon: LucideIcon } => {
  switch (attempt.status) {
    case "IN_PROGRESS":
      return { label: "Em andamento", color: "#d97706", Icon: Clock3 };
    case "SUBMITTED":
      return { label: "Aguardando correção", color: "#2563eb", Icon: Send };
    case "GRADED":
      return attempt.passed
        ? { label: "Aprovado", color: "#10b981", Icon: CheckCircle2 }
        : { label: "Reprovado", color: "#ef4444", Icon: XCircle };
    case "EXPIRED":
      return { label: "Expirada", color: "#64748b", Icon: AlertCircle };
  }
};

interface AttemptsTabProps {
  attempts: AttemptResponseDTO[];
  accentColor: string;
  questions: QuestionResponseDTO[];
}

export function AttemptsTab({
  attempts,
  accentColor,
  questions,
}: AttemptsTabProps) {
  const [filter, setFilter] = useState<"all" | "passed" | "failed">("all");
  const [selectedAttempt, setSelectedAttempt] =
    useState<AttemptResponseDTO | null>(null);

  const gradedAttempts = attempts.filter(
    (attempt) => attempt.status === "GRADED",
  );
  const filteredAttempts = attempts.filter((attempt) => {
    if (filter === "passed")
      return attempt.status === "GRADED" && attempt.passed;
    if (filter === "failed")
      return attempt.status === "GRADED" && !attempt.passed;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-3 gap-2">
        <FilterButton
          active={filter === "all"}
          onClick={() => setFilter("all")}
          label="Todos"
          count={attempts.length}
        />
        <FilterButton
          active={filter === "passed"}
          onClick={() => setFilter("passed")}
          label="Aprovados"
          shortLabel="Aprov."
          count={gradedAttempts.filter((attempt) => attempt.passed).length}
        />
        <FilterButton
          active={filter === "failed"}
          onClick={() => setFilter("failed")}
          label="Reprovados"
          shortLabel="Reprov."
          count={gradedAttempts.filter((attempt) => !attempt.passed).length}
        />
      </div>

      <div
        className="overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        {filteredAttempts.length === 0 ? (
          <div className="p-12 text-center">
            <AlertCircle
              size={48}
              className="mx-auto mb-4 opacity-50"
              style={{ color: "var(--color-text-secondary)" }}
            />
            <p style={{ color: "var(--color-text-secondary)" }}>
              Nenhuma tentativa encontrada
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3 p-3 md:hidden">
              {filteredAttempts.map((attempt) => (
                <AttemptCard
                  key={attempt.id}
                  attempt={attempt}
                  accentColor={accentColor}
                  onView={() => setSelectedAttempt(attempt)}
                />
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px]">
              <thead
                className="border-b"
                style={{ borderColor: "var(--color-border)" }}
              >
                <tr>
                  <th
                    className="px-4 py-4 text-left text-xs font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Aluno
                  </th>
                  <th
                    className="px-4 py-4 text-left text-xs font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Nota
                  </th>
                  <th
                    className="px-4 py-4 text-left text-xs font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Status
                  </th>
                  <th
                    className="px-4 py-4 text-left text-xs font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Tempo
                  </th>
                  <th
                    className="px-4 py-4 text-left text-xs font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Data
                  </th>
                  <th
                    className="px-4 py-4 text-left text-xs font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAttempts.map((attempt) => (
                  <AttemptRow
                    key={attempt.id}
                    attempt={attempt}
                    accentColor={accentColor}
                    onView={() => setSelectedAttempt(attempt)}
                  />
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {selectedAttempt && (
        <GradingModal
          attempt={selectedAttempt}
          questions={questions}
          onClose={() => setSelectedAttempt(null)}
          onSaved={() => setSelectedAttempt(null)}
        />
      )}
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  label,
  shortLabel = label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  shortLabel?: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className="min-w-0 rounded-lg px-2 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm"
      style={{
        backgroundColor: active
          ? "var(--color-accent)"
          : "var(--color-surface)",
        color: active ? "white" : "var(--color-text-primary)",
        border: `1px solid ${active ? "var(--color-accent)" : "var(--color-border)"}`,
      }}
    >
      <span className="sm:hidden">
        {shortLabel} ({count})
      </span>
      <span className="hidden sm:inline">
        {label} ({count})
      </span>
    </button>
  );
}

function AttemptCard({
  attempt,
  accentColor,
  onView,
}: {
  attempt: AttemptResponseDTO;
  accentColor: string;
  onView: () => void;
}) {
  const { label, color: statusColor, Icon } = getAttemptStatus(attempt);

  return (
    <article
      className="min-w-0 rounded-xl border p-4"
      style={{
        backgroundColor: "var(--color-bg-main)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="break-words font-semibold"
            style={{ color: "var(--color-text-primary)" }}
          >
            {attempt.studentName || "Aluno"}
          </p>
          {attempt.studentEmail && (
            <p
              className="break-all text-xs"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {attempt.studentEmail}
            </p>
          )}
        </div>
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold"
          style={{
            color: statusColor,
            backgroundColor: `${statusColor}18`,
          }}
        >
          <Icon size={14} />
          {label}
        </span>
      </div>

      <div className="my-3 grid grid-cols-2 gap-3">
        <div>
          <p
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Nota
          </p>
          <p
            className="mt-0.5 font-bold"
            style={{ color: "var(--color-text-primary)" }}
          >
            {attempt.score}{" "}
            <span
              className="text-xs font-semibold"
              style={{ color: statusColor }}
            >
              ({attempt.percentage}%)
            </span>
          </p>
        </div>
        <div>
          <p
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Tempo
          </p>
          <p
            className="mt-0.5 text-sm font-medium"
            style={{ color: "var(--color-text-primary)" }}
          >
            {formatTime(attempt.timeSpent)}
          </p>
        </div>
        <div className="col-span-2">
          <p
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Envio
          </p>
          <p
            className="mt-0.5 text-sm font-medium"
            style={{ color: "var(--color-text-primary)" }}
          >
            {attempt.submittedAt
              ? new Date(attempt.submittedAt).toLocaleDateString("pt-BR")
              : "Não enviado"}
          </p>
        </div>
      </div>

      <button
        onClick={onView}
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2"
        style={{
          backgroundColor: accentColor,
          color: "white",
        }}
      >
        <Eye size={16} />
        Ver tentativa
      </button>
    </article>
  );
}

function AttemptRow({
  attempt,
  accentColor,
  onView,
}: {
  attempt: AttemptResponseDTO;
  accentColor: string;
  onView: () => void;
}) {
  const { label, color, Icon } = getAttemptStatus(attempt);

  return (
    <tr
      className="border-b transition-colors hover:bg-opacity-50"
      style={{ borderColor: "var(--color-border)" }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "var(--color-surface-hover)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      <td className="px-4 py-4">
        <div className="min-w-0">
          <p
            className="break-words font-semibold"
            style={{ color: "var(--color-text-primary)" }}
          >
            {attempt.studentName}
          </p>
          <p
            className="break-all text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {attempt.studentEmail}
          </p>
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span
            className="text-2xl font-bold"
            style={{ color: "var(--color-text-primary)" }}
          >
            {attempt.score}
          </span>
          <span
            className="px-2 py-0.5 rounded text-xs font-bold"
            style={{
              backgroundColor: `${color}15`,
              color,
            }}
          >
            {attempt.percentage}%
          </span>
        </div>
      </td>
      <td className="px-4 py-4">
        <span
          className="flex items-center gap-1.5 text-sm font-medium"
          style={{ color }}
        >
          <Icon size={16} />
          {label}
        </span>
      </td>
      <td className="px-4 py-4">
        <span
          className="text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {formatTime(attempt.timeSpent)}
        </span>
      </td>
      <td className="px-4 py-4">
        <span
          className="text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {attempt.submittedAt
            ? new Date(attempt.submittedAt).toLocaleDateString("pt-BR")
            : "Não enviado"}
        </span>
      </td>
      <td className="px-4 py-4">
        <button
          onClick={onView}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105"
          style={{
            backgroundColor: accentColor,
            color: "white",
          }}
        >
          <Eye size={14} />
          Ver
        </button>
      </td>
    </tr>
  );
}

function formatTime(seconds: number): string {
  if (!seconds) return "0min";
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${minutes}min ${secs}s` : `${minutes}min`;
}
