import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  X,
  XCircle,
} from "lucide-react";
import { CourseEnrollmentApi } from "@/features/teacher/api/courseEnrollment.api";
import type {
  CourseEnrollmentRequestDTO,
  EnrollmentRequestStatus,
} from "@/shared/types/CourseEnrollmentRequestDTO";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";

const statusLabels: Record<EnrollmentRequestStatus, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovada",
  REJECTED: "Recusada",
};

const statusStyles: Record<EnrollmentRequestStatus, string> = {
  PENDING: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  APPROVED: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REJECTED: "bg-red-500/10 text-red-700 dark:text-red-300",
};

export function TeacherNotifications() {
  const [requests, setRequests] = useState<CourseEnrollmentRequestDTO[]>([]);
  const [filter, setFilter] = useState<"ALL" | EnrollmentRequestStatus>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const loadRequests = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await CourseEnrollmentApi.listAllRequests();
      setRequests(response.data ?? []);
    } catch (error) {
      console.error("Erro ao carregar notificações:", error);
      setErrorMessage("Não foi possível carregar as notificações.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRequests();
  }, []);

  const decideRequest = async (
    request: CourseEnrollmentRequestDTO,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      setProcessingId(request.id);
      if (status === "APPROVED") {
        await CourseEnrollmentApi.approveRequest(request.id);
      } else {
        await CourseEnrollmentApi.rejectRequest(request.id);
      }
      setRequests((current) =>
        current.map((item) =>
          item.id === request.id ? { ...item, status } : item,
        ),
      );
    } catch (error) {
      console.error("Erro ao atualizar notificacao:", error);
      setErrorMessage("Não foi possível atualizar esta solicitação.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests = requests.filter(
    (request) => filter === "ALL" || request.status === filter,
  );
  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRequests = filteredRequests.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const pendingCount = requests.filter((request) => request.status === "PENDING").length;

  const changeFilter = (nextFilter: "ALL" | EnrollmentRequestStatus) => {
    setFilter(nextFilter);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Bell size={18} />
            <span className="text-xs font-bold uppercase tracking-[0.16em]">
              Central de notificações
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary">
            Solicitações de inscrição
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Veja os pedidos de todos os seus cursos e mantenha o histórico das decisões.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-2xl font-bold text-text-primary">{pendingCount}</p>
          <p className="text-xs text-text-secondary">aguardando análise</p>
        </div>
      </header>

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => changeFilter(option)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              filter === option
                ? "bg-primary text-white"
                : "border border-border bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            {option === "ALL" ? "Todas" : statusLabels[option]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-secondary">
          Carregando notificações...
        </div>
      ) : visibleRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
          <Bell className="mx-auto mb-3 text-text-tertiary" size={32} />
          <h2 className="font-semibold text-text-primary">Nenhuma notificação encontrada</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Novos pedidos de inscrição aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleRequests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    {request.status === "PENDING" ? <Clock3 size={20} /> : request.status === "APPROVED" ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-text-primary">{request.studentName}</h2>
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusStyles[request.status]}`}>
                        {statusLabels[request.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-text-secondary">{request.studentEmail}</p>
                    <p className="mt-2 text-sm text-text-primary">
                      Quer entrar no curso <strong>{request.courseTitle}</strong>
                    </p>
                    {request.requestedAt && (
                      <p className="mt-1 text-xs text-text-tertiary">
                        Solicitado em {new Date(request.requestedAt).toLocaleString("pt-BR")}
                      </p>
                    )}
                  </div>
                </div>

                {request.status === "PENDING" && (
                  <div className="flex gap-2 lg:shrink-0">
                    <ButtonComponent
                      type="button"
                      size="sm"
                      variant="danger"
                      isLoading={processingId === request.id}
                      isDisabled={processingId !== null}
                      onClick={() => void decideRequest(request, "REJECTED")}
                    >
                      <X size={15} /> Recusar
                    </ButtonComponent>
                    <ButtonComponent
                      type="button"
                      size="sm"
                      isLoading={processingId === request.id}
                      isDisabled={processingId !== null}
                      onClick={() => void decideRequest(request, "APPROVED")}
                    >
                      <Check size={15} /> Aprovar
                    </ButtonComponent>
                  </div>
                )}
              </div>
            </article>
          ))}
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-secondary">
              Mostrando {(safePage - 1) * pageSize + 1} a {Math.min(safePage * pageSize, filteredRequests.length)} de {filteredRequests.length} pedidos
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safePage === 1}
                className="rounded-lg border border-border bg-surface p-2 text-text-secondary transition-colors hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="min-w-20 text-center text-sm font-medium text-text-primary">
                Página {safePage} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={safePage === totalPages}
                className="rounded-lg border border-border bg-surface p-2 text-text-secondary transition-colors hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Próxima página"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
