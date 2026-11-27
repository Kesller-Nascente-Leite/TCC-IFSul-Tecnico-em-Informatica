import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Users,
  UserPlus,
  Trash2,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Mail,
  Calendar,
  AlertCircle,
  UserCheck,
  FileSpreadsheet,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import { ModalComponent } from "@/shared/components/ui/ModalComponent";
import { useTheme } from "@/app/providers/ThemeContext";
import {
  ConfirmDialog,
  useConfirmDialog,
} from "@/shared/components/ui/ConfirmDialog";
import { CourseTeacherApi } from "@/features/teacher/api/courseTeacher.api";
import { CourseEnrollmentApi } from "@/features/teacher/api/courseEnrollment.api";
import type { CourseDTO } from "@/shared/types/CourseDTO";
import type { StudentDTO } from "@/shared/types/CourseEnrollmentDTO";
import type { CourseEnrollmentRequestDTO } from "@/shared/types/CourseEnrollmentRequestDTO";
import { Button, Header } from "react-aria-components";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatCsvDate = (value?: string) => {
  if (!value) return "Não informado";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Não informado"
    : date.toLocaleString("pt-BR");
};

const escapeCsvCell = (value: string | number) => {
  const text = String(value);
  const safeText = /^[\s]*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
};

export function ManageCourseStudents() {
  const { courseId } = useParams<{ courseId: string }>();
  const { accentColor, isDark } = useTheme();
  const navigate = useNavigate();
  const { isOpen, setIsOpen, confirm, dialogConfig } = useConfirmDialog();

  // Estados
  const [course, setCourse] = useState<CourseDTO | null>(null);
  const [students, setStudents] = useState<StudentDTO[]>([]);
  const [pendingRequests, setPendingRequests] = useState<
    CourseEnrollmentRequestDTO[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [studentEmail, setStudentEmail] = useState("");
  const [isSubmittingStudent, setIsSubmittingStudent] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(null);

  const normalizedEmail = studentEmail.trim().toLowerCase();
  const isAlreadyEnrolled = useMemo(
    () =>{

      if(!Array.isArray(students)){
        return false;
      }

      return students.some(
        (student) => student.email.toLowerCase() === normalizedEmail,
      );  
    },
    [normalizedEmail, students],
  );

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const loadCourseData = async () => {
    if (!courseId) return;

    try {
      setIsLoading(true);
      const [courseResponse, studentsResponse, requestsResponse] = await Promise.all([
        CourseTeacherApi.getById(Number(courseId)),
        CourseEnrollmentApi.listStudentsByCourse(Number(courseId)),
        CourseEnrollmentApi.listPendingRequests(Number(courseId)),
      ]);

      setCourse(courseResponse.data);

      const data = studentsResponse.data;
      setStudents(Array.isArray(data) ? data : []);
      setPendingRequests(
        Array.isArray(requestsResponse.data) ? requestsResponse.data : [],
      );
      
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      showNotification("error", "Erro ao carregar informações do curso");
    } finally {
      setIsLoading(false);
    }
  };

  const decideRequest = async (
    request: CourseEnrollmentRequestDTO,
    decision: "approve" | "reject",
  ) => {
    try {
      if (decision === "approve") {
        await CourseEnrollmentApi.approveRequest(request.id);
        const studentsResponse = await CourseEnrollmentApi.listStudentsByCourse(
          Number(courseId),
        );
        setStudents(Array.isArray(studentsResponse.data) ? studentsResponse.data : []);
        showNotification("success", `${request.studentName} foi aprovado no curso.`);
      } else {
        await CourseEnrollmentApi.rejectRequest(request.id);
        showNotification("success", "Solicitação recusada.");
      }
      setPendingRequests((prev) => prev.filter((item) => item.id !== request.id));
    } catch (error) {
      console.error("Erro ao decidir solicitação:", error);
      showNotification("error", "Não foi possível atualizar a solicitação.");
    }
  };

  const showNotification = (
    type: "success" | "error" | "warning",
    message: string,
  ) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const getSubmitErrorMessage = (error: unknown) => {
    if (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof error.response === "object" &&
      error.response !== null &&
      "data" in error.response &&
      typeof error.response.data === "object" &&
      error.response.data !== null &&
      "message" in error.response.data &&
      typeof error.response.data.message === "string"
    ) {
      return error.response.data.message;
    }

    return "Erro ao adicionar aluno";
  };

  const closeAddStudentModal = () => {
    if (isSubmittingStudent) {
      return;
    }

    setShowAddStudentModal(false);
    setStudentEmail("");
  };

  const addStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!normalizedEmail) {
      showNotification("error", "Informe o email do aluno");
      return;
    }

    if (!emailRegex.test(normalizedEmail)) {
      showNotification("error", "Informe um email válido");
      return;
    }

    if (isAlreadyEnrolled) {
      showNotification("warning", "Este aluno já está matriculado no curso");
      return;
    }

    if (!courseId) return;

    try {
      setIsSubmittingStudent(true);
      await CourseEnrollmentApi.enrollStudent(
        Number(courseId),
        normalizedEmail,
      );
      const studentsResponse = await CourseEnrollmentApi.listStudentsByCourse(
        Number(courseId),
      );

      const data = studentsResponse.data;

      setStudents(Array.isArray(data) ? data : []);
      setStudentEmail("");
      setShowAddStudentModal(false);
      showNotification("success", "Aluno adicionado com sucesso");
    } catch (error) {
      console.error("Erro ao adicionar aluno:", error);
      showNotification("error", getSubmitErrorMessage(error));
    } finally {
      setIsSubmittingStudent(false);
    }
  };

  const removeStudent = async (student: StudentDTO) => {
    const confirmed = await confirm({
      title: "Remover aluno",
      message: (
        <div className="space-y-2">
          <p>Deseja remover o aluno:</p>
          <p className="font-semibold text-text-primary">{student.fullName}</p>
          <p className="text-xs text-text-secondary">{student.email}</p>
          <p className="text-xs mt-2">
            Ele(a) perderá acesso a todo o conteúdo deste curso.
          </p>
        </div>
      ),
      confirmText: "Sim, remover",
      cancelText: "Cancelar",
      variant: "danger",
      isDark,
    });

    if (confirmed && courseId) {
      try {
        await CourseEnrollmentApi.removeStudent(Number(courseId), student.id);
        setStudents((prev) => prev.filter((s) => s.id !== student.id));
        showNotification("success", "Aluno removido com sucesso!");
      } catch (error) {
        console.error("Erro ao remover aluno:", error);
        showNotification("error", "Erro ao remover aluno");
      }
    }
  };

  const exportStudentStatuses = () => {
    if (!course) return;

    const generatedAt = new Date();
    const rows: Array<Array<string | number>> = [
      ["RELATÓRIO DE STATUS DOS ALUNOS"],
      ["Curso", course.title],
      ["ID do curso", course.id ?? Number(courseId)],
      ["Relatório gerado em", generatedAt.toLocaleString("pt-BR")],
      ["Alunos matriculados", students.length],
      ["Solicitações pendentes", pendingRequests.length],
      [],
      [
        "Status",
        "ID do aluno",
        "ID do usuário",
        "Nome completo",
        "E-mail",
        "Data de matrícula",
        "Data da solicitação",
      ],
      ...students.map((student) => [
        "Matriculado",
        student.id,
        student.userId,
        student.fullName,
        student.email,
        formatCsvDate(student.enrolledAt),
        "Não se aplica",
      ]),
      ...pendingRequests.map((request) => [
        "Solicitação pendente",
        request.studentId,
        "Não informado",
        request.studentName,
        request.studentEmail,
        "Não matriculado",
        formatCsvDate(request.requestedAt),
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
    link.href = url;
    link.download = `status-alunos-curso-${course.id ?? courseId}-${generatedAt
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    showNotification("success", "Relatório CSV exportado com sucesso.");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3 text-text-secondary">
          <div
            className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin"
            style={{ borderColor: accentColor }}
          />
          <span>Carregando...</span>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <AlertCircle size={48} className="text-text-secondary mb-4" />
        <p className="text-text-secondary">Curso não encontrado</p>
        <ButtonComponent
          onClick={() => navigate("/teacher/course")}
          className="mt-4"
        >
          Voltar para Cursos
        </ButtonComponent>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <Header>
        <Button
          onClick={() => navigate("/teacher/course")}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft size={20} />
          <span className="text-sm">Voltar para Cursos</span>
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary mb-1">
              {course.title}
            </h1>
            <p className="text-sm text-text-secondary">
              Gerenciamento de Alunos
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-center">
            <ButtonComponent
              type="button"
              onClick={() => setShowAddStudentModal(true)}
              className="w-full sm:w-auto"
            >
              <div className="flex items-center gap-2">
                <UserPlus size={16} />
                <span>Adicionar Aluno</span>
              </div>
            </ButtonComponent>

            <ButtonComponent
              type="button"
              variant="outline"
              onClick={exportStudentStatuses}
              className="w-full sm:w-auto"
            >
              <div className="flex items-center gap-2">
                <FileSpreadsheet size={16} />
                <span>Exportar CSV</span>
              </div>
            </ButtonComponent>

            {/* Estatísticas */}
            <div className="rounded-xl border border-border bg-surface px-4 py-3 text-left sm:text-right">
              <p
                className="text-2xl font-bold leading-none"
                style={{ color: accentColor }}
              >
                {students.length}
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                {students.length === 1
                  ? "Aluno Matriculado"
                  : "Alunos Matriculados"}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left sm:text-right dark:border-amber-800 dark:bg-amber-900/20">
              <p className="text-2xl font-bold leading-none text-amber-700 dark:text-amber-300">
                {pendingRequests.length}
              </p>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
                {pendingRequests.length === 1
                  ? "Pedido pendente"
                  : "Pedidos pendentes"}
              </p>
            </div>
          </div>
        </div>
      </Header>

      {/* Notificação */}
      {notification && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            notification.type === "success"
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
              : notification.type === "warning"
                ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
                : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle
              size={20}
              className="text-green-600 dark:text-green-400"
            />
          ) : notification.type === "warning" ? (
            <AlertCircle
              size={20}
              className="text-amber-600 dark:text-amber-400"
            />
          ) : (
            <XCircle size={20} className="text-red-600 dark:text-red-400" />
          )}
          <p
            className={`text-sm font-medium ${
              notification.type === "success"
                ? "text-green-800 dark:text-green-200"
                : notification.type === "warning"
                  ? "text-amber-800 dark:text-amber-200"
                  : "text-red-800 dark:text-red-200"
            }`}
          >
            {notification.message}
          </p>
        </div>
      )}

      <section>
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-800 dark:bg-amber-900/20">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-lg text-text-primary">
                Solicitações pendentes
              </h3>
              <p className="text-sm text-text-secondary">
                Analise os pedidos antes de liberar o acesso ao curso.
              </p>
            </div>
            <span className="rounded-full bg-amber-200 px-3 py-1 text-sm font-bold text-amber-900 dark:bg-amber-800 dark:text-amber-100">
              {pendingRequests.length}
            </span>
          </div>

          {pendingRequests.length === 0 ? (
            <p className="rounded-xl border border-dashed border-amber-300 p-5 text-sm text-text-secondary dark:border-amber-700">
              Nenhuma solicitação aguardando resposta.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full text-white font-bold"
                      style={{ backgroundColor: accentColor }}
                    >
                      {request.studentName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-text-primary">
                        {request.studentName}
                      </h4>
                      <p className="text-xs text-text-secondary">
                        {request.studentEmail}
                      </p>
                      {request.requestedAt && (
                        <p className="mt-1 text-xs text-text-secondary">
                          Solicitado em {new Date(request.requestedAt).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 sm:shrink-0">
                    <ButtonComponent
                      size="sm"
                      variant="danger"
                      type="button"
                      onClick={() => decideRequest(request, "reject")}
                    >
                      <XCircle size={15} />
                      Recusar
                    </ButtonComponent>
                    <ButtonComponent
                      size="sm"
                      type="button"
                      onClick={() => decideRequest(request, "approve")}
                    >
                      <UserCheck size={15} />
                      Aprovar
                    </ButtonComponent>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 rounded-2xl border bg-surface border-border">
          <div className="mb-4">
            <h3 className="font-bold text-lg">Alunos Matriculados</h3>
          </div>

          {students.length === 0 ? (
            <div className="text-center py-12">
              <Users
                size={48}
                className="mx-auto mb-4 text-text-secondary opacity-50"
              />
              <p className="text-text-secondary">
                Nenhum aluno matriculado ainda.
              </p>
              <p className="text-sm text-text-secondary mt-2">
                Use o botão Adicionar Aluno para matricular o primeiro aluno.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {students.map((student) => (
                <div
                  key={student.id}
                  className="p-3 sm:p-4 rounded-xl border bg-background border-border hover:border-primary/30 transition-all"
                >
                  <div className="flex items-start justify-between gap-3 sm:items-center">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: accentColor }}
                      >
                        {student.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="wrap-break-word font-semibold text-text-primary">
                          {student.fullName}
                        </h4>
                        <div className="flex min-w-0 items-start gap-1 text-xs text-text-secondary">
                          <Mail size={12} className="mt-0.5 shrink-0" />
                          <span className="break-all">{student.email}</span>
                        </div>
                        {student.enrolledAt && (
                          <div className="mt-1 flex items-start gap-1 text-xs text-text-secondary">
                            <Calendar size={12} className="mt-0.5 shrink-0" />
                            <span>
                              Matriculado em{" "}
                              {new Date(student.enrolledAt).toLocaleDateString(
                                "pt-BR",
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => removeStudent(student)}
                      className="shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="Remover aluno"
                      aria-label={`Remover ${student.fullName}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Informações Adicionais */}
      <section className="p-5 rounded-xl border bg-surface border-border">
        <div className="flex items-start gap-3">
          <div
            className="p-2 rounded-lg mt-1"
            style={{ backgroundColor: `${accentColor}15` }}
          >
            <Users size={20} style={{ color: accentColor }} />
          </div>
          <div>
            <h4 className="font-bold text-md text-text-primary mb-1">
              Como funciona?
            </h4>
            <p className="text-sm text-text-secondary">
              Adicione alunos ao curso digitando o email cadastrado na
              plataforma. Os alunos matriculados terão acesso a todos os módulos
              e conteúdos publicados deste curso. Você pode remover alunos a
              qualquer momento.
            </p>
          </div>
        </div>
      </section>

      {showAddStudentModal && (
        <ModalComponent
          onClose={closeAddStudentModal}
          isDismissable={!isSubmittingStudent}
          isKeyboardDismissDisabled={isSubmittingStudent}
          size="lg"
          className="max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface"
        >
          <form onSubmit={addStudent} className="space-y-5 p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className="rounded-lg p-2"
                  style={{ backgroundColor: `${accentColor}15` }}
                >
                  <UserPlus size={20} style={{ color: accentColor }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-text-primary">
                    Adicionar aluno
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Use o email cadastrado na plataforma.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                onClick={closeAddStudentModal}
                isDisabled={isSubmittingStudent}
                className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-bg-main hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Fechar modal"
              >
                <XCircle size={20} />
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                <span className="inline-flex items-center gap-2">
                  <Mail size={16} />
                  {course.title}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Users size={16} />
                  {students.length} aluno(s) matriculado(s)
                </span>
              </div>
            </div>

            <InputComponent
              labelText="Email do aluno"
              type="email"
              value={studentEmail}
              onChange={(event) =>
                setStudentEmail((event.target as HTMLInputElement).value)
              }
              placeholder="aluno@exemplo.com"
              disabled={isSubmittingStudent}
              error={
                normalizedEmail && isAlreadyEnrolled
                  ? "Aluno ja matriculado neste curso"
                  : undefined
              }
              autoFocus
            />

            <div className="rounded-xl border border-border bg-background p-4">
              <h3 className="text-sm font-semibold text-text-primary">
                Acesso ao curso
              </h3>
              <p className="mt-2 text-sm text-text-secondary">
                Depois de adicionado, o aluno podera acessar os modulos, aulas e
                exercicios publicados deste curso.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <ButtonComponent
                type="button"
                variant="outline"
                onClick={closeAddStudentModal}
                isDisabled={isSubmittingStudent}
                className="w-full sm:w-auto"
              >
                Cancelar
              </ButtonComponent>
              <ButtonComponent
                type="submit"
                isLoading={isSubmittingStudent}
                isDisabled={!studentEmail.trim() || isAlreadyEnrolled}
                className="w-full sm:w-auto"
              >
                Adicionar aluno
              </ButtonComponent>
            </div>
          </form>
        </ModalComponent>
      )}

      <ConfirmDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        isDark={isDark}
        {...dialogConfig}
      />
    </div>
  );
}
