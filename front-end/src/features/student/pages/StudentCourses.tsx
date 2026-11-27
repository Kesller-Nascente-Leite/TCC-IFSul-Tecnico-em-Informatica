import type { CourseDTO } from "@/shared/types/CourseDTO";
import { useEffect, useState } from "react";
import { CourseStudentApi } from "../api/courseStudent.api";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { useTheme } from "@/app/providers/ThemeContext";
import { Header } from "react-aria-components";
import { useNavigate } from "react-router";

export function StudentCourses() {
  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const { accentColor } = useTheme();
  const [currentPage, setCurrentPage] = useState(1);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const response = await CourseStudentApi.getEnrolledCourses();
      setCourses(response.data || []);
      setCurrentPage(1);
    } catch (error) {
      console.error("Erro ao carregar os Cursos: ", error);
      setNotification({
        type: "error",
        message: "Não foi possível carregar seus cursos no momento.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(courses.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleCourses = courses.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div className="space-y-6">
      <Header>
        <h1 className="text-2xl font-bold text-text-primary">Meus Cursos</h1>
        <p className="text-sm text-text-secondary">
          Acompanhe seu progresso e continue seus estudos.
        </p>
      </Header>

      {notification && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            notification.type === "success"
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2
              size={20}
              className="text-green-600 dark:text-green-400"
            />
          ) : (
            <AlertCircle size={20} className="text-red-600 dark:text-red-400" />
          )}
          <p
            className={`text-sm font-medium ${
              notification.type === "success"
                ? "text-green-800 dark:text-green-200"
                : "text-red-800 dark:text-red-200"
            }`}
          >
            {notification.message}
          </p>
        </div>
      )}

      <section className="p-4 sm:p-6 rounded-2xl border bg-surface border-border">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div
              className="w-8 h-8 border-4 border-current border-t-transparent rounded-full animate-spin mb-4"
              style={{
                borderColor: accentColor,
                borderTopColor: "transparent",
              }}
            />
            <span className="text-text-secondary font-medium">
              Sincronizando seus estudos...
            </span>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen
              size={64}
              className="mx-auto mb-4 text-text-secondary opacity-30"
            />
            <h3 className="text-xl font-bold text-text-primary mb-2">
              Nenhum curso encontrado
            </h3>
            <p className="text-text-secondary mb-6 max-w-md mx-auto">
              Você ainda não está matriculado em nenhum curso. Explore a
              plataforma e comece a estudar!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleCourses.map((course) => (
              <div
                key={course.id}
                className="group flex flex-col p-5 rounded-2xl border bg-background border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex-1">
                  <h4 className="font-bold text-lg text-text-primary mb-2 line-clamp-1">
                    {course.title}
                  </h4>
                  <p className="text-sm text-text-secondary line-clamp-3 mb-4">
                    {course.description || "Este curso não possui descrição."}
                  </p>
                </div>

                <div className="pt-4 border-t border-border mt-auto">
                  <ButtonComponent
                    className="w-full group"
                    onClick={() =>
                      navigate(`/student/my-courses/${course.id}/modules`)
                    }
                  >
                    <div className="flex flex-row items-center justify-center gap-2">
                      <span>Ver Curso</span>
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </ButtonComponent>
                </div>
              </div>
            ))}

            <div className="col-span-full flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-text-secondary">
                Mostrando {(safePage - 1) * pageSize + 1} a {Math.min(safePage * pageSize, courses.length)} de {courses.length} cursos
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safePage === 1}
                  className="rounded-lg border border-border bg-surface p-2 text-text-secondary transition-colors hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página anterior"
                >
                  <ArrowLeft size={18} />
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
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
