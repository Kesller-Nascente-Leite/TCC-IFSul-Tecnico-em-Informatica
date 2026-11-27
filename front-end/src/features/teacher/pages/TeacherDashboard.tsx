import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  CirclePlus,
  FileQuestion,
  Layers3,
  RefreshCw,
  Users,
} from "lucide-react";
import { useTheme } from "@/app/providers/ThemeContext";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { CourseTeacherApi } from "@/features/teacher/api/courseTeacher.api";
import { CourseEnrollmentApi } from "@/features/teacher/api/courseEnrollment.api";
import { LessonTeacherApi } from "@/features/teacher/api/lessonTeacher.api";
import { ModuleTeacherApi } from "@/features/teacher/api/moduleTeacher.api";
import type { CourseDTO } from "@/shared/types/CourseDTO";
import type { LessonDTO } from "@/shared/types/LessonDTO";
import type { ModuleDTO } from "@/shared/types/ModuleDTO";

interface CourseSnapshot {
  course: CourseDTO;
  modules: ModuleDTO[];
  lessons: LessonDTO[];
  students: number | null;
  pendingRequests: number | null;
}

interface DashboardData {
  courses: CourseSnapshot[];
  lessons: number;
  exercises: number;
  modules: number;
  students: number | null;
  pendingRequests: number;
}

const EMPTY_DATA: DashboardData = {
  courses: [],
  lessons: 0,
  exercises: 0,
  modules: 0,
  students: 0,
  pendingRequests: 0,
};

function Panel({
  title,
  eyebrow,
  action,
  children,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5 ${className}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
          )}
          <h2 className="text-base font-bold text-text-primary sm:text-lg">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{value}</p>
          <p className="mt-1 text-xs text-text-tertiary">{detail}</p>
        </div>
        <div className={`rounded-xl p-2.5 ${tone}`}>{icon}</div>
      </div>
    </div>
  );
}

async function loadDashboardData(): Promise<DashboardData> {
  const response = await CourseTeacherApi.listAllTeacherCourses();
  const courses = response.data ?? [];
  const snapshots = await Promise.all(
    courses.map(async (course): Promise<CourseSnapshot> => {
      if (!course.id) {
        return { course, modules: [], lessons: [], students: null, pendingRequests: null };
      }

      const [modulesResult, studentsResult, requestsResult] = await Promise.allSettled([
        ModuleTeacherApi.listByCourse(course.id),
        CourseEnrollmentApi.listStudentsByCourse(course.id),
        CourseEnrollmentApi.listPendingRequests(course.id),
      ]);
      const modules = modulesResult.status === "fulfilled" ? modulesResult.value.data ?? [] : [];
      const students = studentsResult.status === "fulfilled" ? studentsResult.value.data?.length ?? 0 : null;
      const pendingRequests = requestsResult.status === "fulfilled" ? requestsResult.value.data?.length ?? 0 : null;
      const lessonsByModule = await Promise.all(
        modules
          .filter((module) => module.id)
          .map((module) => LessonTeacherApi.listByModule(module.id!)),
      );

      return {
        course,
        modules,
        lessons: lessonsByModule.flatMap((result) => result.data ?? []),
        students,
        pendingRequests,
      };
    }),
  );

  const students = snapshots.some((snapshot) => snapshot.students === null)
    ? null
    : snapshots.reduce((sum, snapshot) => sum + (snapshot.students ?? 0), 0);
  const pendingRequests = snapshots.reduce((sum, snapshot) => sum + (snapshot.pendingRequests ?? 0), 0);

  return {
    courses: snapshots,
    modules: snapshots.reduce((sum, snapshot) => sum + snapshot.modules.length, 0),
    lessons: snapshots.reduce((sum, snapshot) => sum + snapshot.lessons.length, 0),
    exercises: snapshots.reduce(
      (sum, snapshot) =>
        sum + snapshot.lessons.reduce((lessonSum, lesson) => lessonSum + (lesson.exercises?.length ?? 0), 0),
      0,
    ),
    students,
    pendingRequests,
  };
}

export function TeacherDashboard() {
  const { accentColor } = useTheme();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      setData(await loadDashboardData());
    } catch (error) {
      console.error("Erro ao carregar dashboard do professor:", error);
      setErrorMessage(
        "Você ainda não possui cursos. Crie seu primeiro curso para começar.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const publishedCourses = data.courses.filter(({ course }) => course.published).length;
  const visibleCourses = [...data.courses]
    .sort((a, b) => Number(b.course.published) - Number(a.course.published))
    .slice(0, 4);
  const lessonsWithExercises = data.courses.reduce(
    (sum, snapshot) => sum + snapshot.lessons.filter((lesson) => (lesson.exercises?.length ?? 0) > 0).length,
    0,
  );

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-28 animate-pulse rounded-2xl bg-surface-secondary" />
        <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-surface-secondary" />)}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-surface-secondary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <header className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full opacity-20" style={{ backgroundColor: accentColor }} />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">Visão geral</p>
            <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Painel do professor</h1>
            <p className="mt-2 max-w-xl text-sm text-text-secondary">
              Acompanhe o conteúdo que você construiu e continue organizando suas aulas.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <ButtonComponent size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => navigate("/teacher/course")}>
              <BookOpen size={16} /> Gerenciar cursos
            </ButtonComponent>
            <ButtonComponent size="sm" className="w-full sm:w-auto" onClick={() => navigate("/teacher/course")}>
              <CirclePlus size={16} /> Novo curso
            </ButtonComponent>
          </div>
        </div>
      </header>

      {errorMessage && (
        <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
          <div className="flex items-center gap-2"><AlertCircle size={18} /> {errorMessage}</div>
          <ButtonComponent size="sm" variant="outline" onClick={() => void loadData()}><RefreshCw size={15} /> Tentar novamente</ButtonComponent>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <MetricCard label="Cursos" value={String(data.courses.length)} detail={`${publishedCourses} publicados`} icon={<BookOpen size={20} />} tone="bg-blue-500/10 text-blue-600" />
        <MetricCard label="Alunos matriculados" value={data.students === null ? "--" : String(data.students)} detail={data.students === null ? "Dados indisponíveis" : "Em todos os cursos"} icon={<Users size={20} />} tone="bg-emerald-500/10 text-emerald-600" />
        <MetricCard label="Módulos" value={String(data.modules)} detail="Estrutura dos cursos" icon={<Layers3 size={20} />} tone="bg-amber-500/10 text-amber-600" />
        <MetricCard label="Exercícios" value={String(data.exercises)} detail={`${data.lessons} aulas cadastradas`} icon={<FileQuestion size={20} />} tone="bg-violet-500/10 text-violet-600" />
        <MetricCard label="Solicitações" value={String(data.pendingRequests)} detail="Aguardando aprovação" icon={<AlertCircle size={20} />} tone="bg-orange-500/10 text-orange-600" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <Panel
          title="Seus cursos"
          eyebrow="Conteúdo"
          action={<ButtonComponent size="sm" variant="ghost" className="self-start" onClick={() => navigate("/teacher/course")}>Ver todos <ArrowUpRight size={15} /></ButtonComponent>}
        >
          {visibleCourses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <BookOpen className="mx-auto mb-3 text-text-tertiary" size={28} />
              <p className="font-semibold text-text-primary">Você ainda não tem cursos</p>
              <p className="mt-1 text-sm text-text-secondary">Crie seu primeiro curso para começar a publicar conteúdo.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleCourses.map(({ course, modules, lessons, students }) => (
                <button
                  key={course.id ?? course.title}
                  type="button"
                  onClick={() => course.id && navigate("/teacher/modules", { state: { courseId: course.id } })}
                  className="group flex w-full items-start gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary/50 hover:bg-bg-main sm:items-center sm:gap-4 sm:p-4"
                >
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white sm:mt-0 sm:h-11 sm:w-11" style={{ backgroundColor: accentColor }}>
                    <BookOpen size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="min-w-0 break-words font-semibold text-text-primary">{course.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${course.published ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}>
                        {course.published ? "Publicado" : "Rascunho"}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 break-words text-sm text-text-secondary">{course.description || "Sem descrição cadastrada"}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-tertiary">
                      <span>{modules.length} módulos</span><span>{lessons.length} aulas</span><span>{students === null ? "Alunos indisponíveis" : `${students} alunos`}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="mt-1 shrink-0 text-text-tertiary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary sm:mt-0" size={18} />
                </button>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Distribuição do conteúdo" eyebrow="Inventário">
          <div className="space-y-5">
            {[
              { label: "Cursos publicados", value: publishedCourses, total: data.courses.length, color: "bg-emerald-500" },
              { label: "Aulas com exercícios", value: lessonsWithExercises, total: data.lessons, color: "bg-violet-500" },
              { label: "Cursos privados", value: data.courses.filter(({ course }) => course.isPrivate).length, total: data.courses.length, color: "bg-amber-500" },
            ].map((item) => {
              const percentage = item.total > 0 ? Math.round((item.value / item.total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3"><span className="break-words text-text-secondary">{item.label}</span><strong className="text-text-primary">{item.value}/{item.total}</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-bg-main"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${percentage}%` }} /></div>
                </div>
              );
            })}
            <div className="border-t border-border pt-4 text-xs text-text-tertiary">Os indicadores são calculados a partir do conteúdo retornado pelas APIs do professor.</div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Ações rápidas" eyebrow="Atalhos">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Organizar módulos", description: "Estruture o conteúdo dos cursos", icon: <Layers3 size={18} />, path: "/teacher/modules" },
              { label: "Gerenciar cursos", description: "Publique ou edite seus cursos", icon: <BookOpen size={18} />, path: "/teacher/course" },
              { label: "Ver alunos", description: "Acompanhe as matrículas", icon: <Users size={18} />, path: "/teacher/course" },
              { label: "Atualizar dashboard", description: "Buscar dados mais recentes", icon: <RefreshCw size={18} />, action: () => void loadData() },
            ].map((item) => (
              <button key={item.label} type="button" onClick={() => item.action ? item.action() : navigate(item.path!)} className="flex items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary/50 hover:bg-bg-main">
                <span className="rounded-lg bg-primary/10 p-2 text-primary">{item.icon}</span>
                <span className="min-w-0"><strong className="block text-sm text-text-primary">{item.label}</strong><span className="block truncate text-xs text-text-secondary">{item.description}</span></span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="Indicadores ainda não disponíveis" eyebrow="Próximos dados">
          <div className="space-y-3">
            {[
              "Avaliações pendentes de correção",
              "Desempenho médio por curso",
              "Próximas aulas e agenda",
              "Materiais recentes e visualizações",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-lg bg-bg-main p-3 text-sm text-text-secondary"><CheckCircle2 size={16} className="shrink-0 text-text-tertiary" />{item}</div>
            ))}
            <p className="pt-1 text-xs leading-5 text-text-tertiary">Esses dados exigem endpoints específicos no backend. A estrutura atual ainda não fornece essas métricas para o dashboard.</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
