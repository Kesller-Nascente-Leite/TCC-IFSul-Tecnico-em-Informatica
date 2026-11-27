import type { CourseDTO } from "@/shared/types/CourseDTO";
import type { ModuleDTO } from "@/shared/types/ModuleDTO";
import { useEffect, useMemo, useState } from "react";
import { Button, Header } from "react-aria-components";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Layers3,
  PlayCircle,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { NotificationComponent } from "@/shared/components/ui/NotificationComponent";
import { PaginationComponent } from "@/shared/components/ui/PaginationComponent";
import { CourseStudentApi } from "../api/courseStudent.api";
import { ModuleStudentApi } from "../api/moduleStudent.api";

const MODULES_PER_PAGE = 6;

export function StudentModule() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const parsedCourseId = Number(courseId);

  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const [modules, setModules] = useState<ModuleDTO[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingModules, setIsLoadingModules] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const isInvalidCourse = !courseId || Number.isNaN(parsedCourseId);
  const currentCourse = courses.find((course) => course.id === parsedCourseId);
  const sortedModules = useMemo(
    () =>
      [...modules].sort(
        (first, second) => (first.orderIndex ?? 0) - (second.orderIndex ?? 0),
      ),
    [modules],
  );
  const totalModulePages = Math.max(
    1,
    Math.ceil(sortedModules.length / MODULES_PER_PAGE),
  );
  const displayedModules = sortedModules.slice(
    (currentPage - 1) * MODULES_PER_PAGE,
    currentPage * MODULES_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [parsedCourseId]);

  useEffect(() => {
    if (currentPage > totalModulePages) {
      setCurrentPage(totalModulePages);
    }
  }, [currentPage, totalModulePages]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setIsLoadingCourses(true);
        const response = await CourseStudentApi.getEnrolledCourses();
        setCourses(response.data || []);
      } catch (error) {
        console.error("Erro ao carregar os cursos:", error);
        setNotification({
          type: "error",
          message: "Não foi possível carregar seus cursos no momento.",
        });
      } finally {
        setIsLoadingCourses(false);
      }
    };

    loadCourses();
  }, []);

  useEffect(() => {
    const loadModules = async () => {
      if (isInvalidCourse) {
        setModules([]);
        setIsLoadingModules(false);
        setNotification({
          type: "error",
          message: "Curso inválido. Volte para seus cursos e tente novamente.",
        });
        return;
      }

      try {
        setIsLoadingModules(true);
        const response = await ModuleStudentApi.listByCourse(parsedCourseId);
        setModules(response.data || []);
      } catch (error) {
        console.error("Erro ao carregar módulos:", error);
        setNotification({
          type: "error",
          message: "Erro ao carregar os módulos do curso.",
        });
      } finally {
        setIsLoadingModules(false);
      }
    };

    loadModules();
  }, [isInvalidCourse, parsedCourseId]);

  const openLessons = (module: ModuleDTO) => {
    if (!module.id || isInvalidCourse) return;

    navigate(
      `/student/my-courses/${parsedCourseId}/modules/${module.id}/lessons`,
      {
        state: {
          course: currentCourse,
          module,
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <Header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <ButtonComponent
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate("/student/my-courses")}
            className="mb-3 w-fit"
          >
            <div className="flex items-center gap-2">
              <ArrowLeft size={16} />
              <span>Meus cursos</span>
            </div>
          </ButtonComponent>

          <h1 className="text-2xl font-bold text-text-primary">
            {isLoadingCourses
              ? "Carregando curso..."
              : currentCourse?.title || "Curso não encontrado"}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-text-secondary">
            {currentCourse?.description ||
              "Escolha um módulo para acessar as aulas."}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4 sm:min-w-48">
          <div className="flex items-center gap-2 text-text-secondary">
            <Layers3 size={18} />
            <span className="text-xs font-medium">Módulos</span>
          </div>
          <strong className="mt-2 block text-2xl text-text-primary">
            {sortedModules.length}
          </strong>
        </div>
      </Header>

      {notification && (
        <NotificationComponent
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-lg font-bold text-text-primary">
            Módulos do curso
          </h2>
          <p className="text-sm text-text-secondary">
            Entre em um módulo para visualizar as aulas disponíveis.
          </p>
        </div>

        {isLoadingModules ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : sortedModules.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {displayedModules.map((module, index) => (
              <Button
                key={module.id ?? `${module.title}-${index}`}
                type="button"
                onClick={() => openLessons(module)}
                className="group flex min-h-52 flex-col rounded-xl border border-border bg-background p-5 text-left shadow-sm outline-none transition hover:border-primary/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PlayCircle size={22} />
                  </span>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    Módulo{" "}
                    {module.orderIndex ||
                      (currentPage - 1) * MODULES_PER_PAGE + index + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word text-lg font-bold text-text-primary">
                    {module.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-text-secondary">
                    {module.description ||
                      "Este módulo ainda não possui descrição."}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold text-primary">
                  <span>Ver aulas</span>
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Button>
              ))}
            </div>

            <PaginationComponent
              currentPage={currentPage}
              totalPages={totalModulePages}
              onPageChange={setCurrentPage}
              className="mt-5"
            />
          </>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
            <BookOpen
              size={52}
              className="mb-3 text-text-secondary opacity-40"
            />
            <h3 className="font-bold text-text-primary">
              Nenhum módulo encontrado
            </h3>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              Este curso ainda não possui módulos disponíveis para estudo.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
