import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  BookOpen,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  GraduationCap,
  X,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { useTheme } from "@/app/providers/ThemeContext";
import { CourseStudentApi } from "@/features/student/api/courseStudent.api";
import { type CourseDTO } from "@/shared/types/CourseDTO";
import { CourseCard } from "../components/CourseCard";


export function AvailableCourses() {
  const { accentColor } = useTheme();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<CourseDTO[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPublished, setFilterPublished] = useState<"all" | "published">(
    "all",
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [enrollingCourseId, setEnrollingCourseId] = useState<number | null>(
    null,
  );
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Carregar cursos disponíveis
  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      setLoadError(false);
      const response = await CourseStudentApi.listAllPublicCourse();
      const publicCourses = response.data.filter((course) => !course.isPrivate);
      setCourses(publicCourses);
      setFilteredCourses(publicCourses);
    } catch (error) {
      console.error("Erro ao carregar cursos:", error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtrar cursos por busca e status
  useEffect(() => {
    let result = [...courses];

    // Filtro de busca
    if (searchTerm) {
      result = result.filter(
        (course) =>
          course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.description?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Filtro de publicação
    if (filterPublished === "published") {
      result = result.filter((course) => course.published);
    }

    setFilteredCourses(result);
  }, [searchTerm, filterPublished, courses]);

  const handleEnroll = async (courseId: number) => {
    try {
      setEnrollingCourseId(courseId);
      await CourseStudentApi.enroll(courseId);

      setNotification({
        type: "success",
        message: "Solicitação enviada! Aguarde a confirmação do professor.",
      });

      // Remover o curso da lista após inscrição
      setTimeout(() => {
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
        setNotification(null);
      }, 2000);
    } catch (error) {
      console.error("Erro ao se inscrever:", error);
      setNotification({
        type: "error",
        message: "Erro ao realizar inscrição. Tente novamente.",
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setEnrollingCourseId(null);
    }
  };

  const publishedCourses = courses.filter((course) => course.published).length;
  const clearFilters = () => {
    setSearchTerm("");
    setFilterPublished("all");
  };

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <header
        className="relative overflow-hidden rounded-2xl border p-5 sm:p-7 lg:p-8"
        style={{
          borderColor: "var(--color-border)",
          background: `linear-gradient(120deg, ${accentColor}18 0%, var(--color-surface) 58%)`,
        }}
      >
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <div
              className="shrink-0 rounded-xl p-3"
              style={{ color: accentColor, backgroundColor: `${accentColor}20` }}
            >
              <GraduationCap size={24} />
            </div>
            <div className="min-w-0">
              <p
                className="mb-1 text-xs font-bold uppercase tracking-[0.16em]"
                style={{ color: accentColor }}
              >
                Explore novos conteúdos
              </p>
              <h1 className="text-2xl font-bold leading-tight text-text-primary sm:text-3xl">
                Cursos disponíveis
              </h1>
              <p className="mt-2 max-w-xl text-sm text-text-secondary sm:text-base">
                Encontre um curso para continuar aprendendo e envie sua
                solicitação de inscrição.
              </p>
            </div>
          </div>
          <ButtonComponent
            size="sm"
            variant="outline"
            onPress={() => navigate("/student/my-courses")}
            className="w-full shrink-0 gap-2 sm:w-auto"
          >
            Meus cursos
            <ArrowRight size={16} />
          </ButtonComponent>
        </div>
      </header>

      {/* Notificação */}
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

      {/* Barra de busca e filtros */}
      <section className="rounded-2xl border bg-surface p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4">
          <div className="relative min-w-0">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              type="text"
              placeholder="Buscar por curso, professor ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar cursos por nome, professor ou descrição"
              className="min-h-11 w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-10 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
                aria-label="Limpar busca"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <label className="flex min-w-0 items-center gap-2">
            <Filter
              size={17}
              className="shrink-0 text-text-secondary"
              aria-hidden="true"
            />
            <select
              value={filterPublished}
              onChange={(e) =>
                setFilterPublished(e.target.value as "all" | "published")
              }
              aria-label="Filtrar cursos por publicação"
              className="min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 sm:w-auto"
            >
              <option value="all">Todos os cursos</option>
              <option value="published">Apenas publicados</option>
            </select>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 sm:flex sm:gap-8">
          <div className="min-w-0">
            <p className="text-xs text-text-secondary sm:text-sm">Disponíveis</p>
            <p className="mt-0.5 text-lg font-bold text-text-primary">
              {courses.length}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-text-secondary sm:text-sm">Resultados</p>
            <p className="mt-0.5 text-lg font-bold text-text-primary">
              {filteredCourses.length}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-text-secondary sm:text-sm">Publicados</p>
            <p className="mt-0.5 text-lg font-bold text-text-primary">
              {publishedCourses}
            </p>
          </div>
        </div>
      </section>

      <section>
        {!isLoading && !loadError && filteredCourses.length > 0 && (
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-text-primary sm:text-xl">
                Encontre seu próximo curso
              </h2>
              <p className="text-sm text-text-secondary">
                {filteredCourses.length}{" "}
                {filteredCourses.length === 1
                  ? "curso encontrado"
                  : "cursos encontrados"}
              </p>
            </div>
            {(searchTerm || filterPublished !== "all") && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}
        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3"
            aria-live="polite"
            aria-busy="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-2xl border border-border bg-surface"
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-12 text-center sm:px-8">
            <AlertCircle
              size={40}
              className="mx-auto mb-4 text-red-500"
              aria-hidden="true"
            />
            <h3 className="text-lg font-bold text-text-primary">
              Não foi possível carregar os cursos
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
              Verifique sua conexão e tente novamente.
            </p>
            <ButtonComponent
              size="sm"
              onPress={() => void loadCourses()}
              className="mx-auto mt-5"
            >
              Tentar novamente
            </ButtonComponent>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-12 text-center sm:px-8">
            <BookOpen
              size={44}
              className="mx-auto mb-4 text-text-secondary opacity-50"
              aria-hidden="true"
            />
            <h3 className="mb-2 text-lg font-bold text-text-primary">
              Nenhum curso encontrado
            </h3>
            <p className="mx-auto mb-5 max-w-md text-sm text-text-secondary">
              {searchTerm || filterPublished !== "all"
                ? "Tente ajustar os termos da busca ou os filtros."
                : "Não há cursos disponíveis no momento."}
            </p>
            {(searchTerm || filterPublished !== "all") && (
              <ButtonComponent
                size="sm"
                variant="outline"
                onPress={clearFilters}
              >
                Limpar filtros
              </ButtonComponent>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onEnroll={handleEnroll}
                isEnrolling={enrollingCourseId === course.id}
              />
            ))}
          </div>
        )}
      </section>

      {!isLoading && !loadError && filteredCourses.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 shrink-0 rounded-lg p-2"
              style={{ backgroundColor: `${accentColor}15` }}
            >
              <AlertCircle size={18} style={{ color: accentColor }} />
            </div>
            <div className="min-w-0">
              <h4 className="mb-1 font-bold text-text-primary">
                Como funciona?
              </h4>
              <p className="text-sm text-text-secondary">
                Ao solicitar inscrição, uma solicitação será enviada ao
                professor. Depois da aprovação, o curso aparecerá em "Meus
                Cursos" e o conteúdo ficará disponível para você.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
