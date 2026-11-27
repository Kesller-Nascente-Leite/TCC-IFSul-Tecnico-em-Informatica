import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  FileText,
  Layers3,
  PlayCircle,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/app/providers/AuthContext";
import { useTheme } from "@/app/providers/ThemeContext";
import { CourseStudentApi } from "@/features/student/api/courseStudent.api";
import { ExerciseStudentApi } from "@/features/student/api/exerciseStudent.api";
import { LessonStudentApi } from "@/features/student/api/lessonStudent.api";
import { ModuleStudentApi } from "@/features/student/api/moduleStudent.api";
import { AttachmentStudentApi } from "@/features/student/api/attachmentStudent.api";
import { VideoStudentApi } from "@/features/student/api/videoStudent.api";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import type { CourseDTO } from "@/shared/types/CourseDTO";
import type { LessonDTO } from "@/shared/types/LessonDTO";
import type { ModuleDTO } from "@/shared/types/ModuleDTO";

interface CourseSnapshot {
  course: CourseDTO;
  modules: ModuleDTO[];
  lessons: LessonDTO[];
  exercises: number;
  videos: number;
  attachments: number;
}
interface DashboardData {
  courses: CourseSnapshot[];
  modules: number;
  lessons: number;
  exercises: number;
  videos: number;
  attachments: number;
  durationMinutes: number;
}

const EMPTY_DATA: DashboardData = {
  courses: [],
  modules: 0,
  lessons: 0,
  exercises: 0,
  videos: 0,
  attachments: 0,
  durationMinutes: 0,
};

function Panel({
  title,
  eyebrow,
  action,
  children,
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
          )}
          <h2 className="text-base font-bold text-text-primary sm:text-lg">{title}</h2>
        </div>
        {action && <div className="self-start">{action}</div>}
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
    <div className="min-w-0 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {value}
          </p>
          <p className="mt-1 text-xs text-text-tertiary">{detail}</p>
        </div>
        <div className={`rounded-xl p-2.5 ${tone}`}>{icon}</div>
      </div>
    </div>
  );
}

async function loadDashboardData(): Promise<DashboardData> {
  const coursesResponse = await CourseStudentApi.getEnrolledCourses();
  const courses = coursesResponse.data ?? [];
  const snapshots = await Promise.all(
    courses.map(async (course): Promise<CourseSnapshot> => {
      if (!course.id)
        return {
          course,
          modules: [],
          lessons: [],
          exercises: 0,
          videos: 0,
          attachments: 0,
        };
      const modulesResponse = await ModuleStudentApi.listByCourse(course.id);
      const modules = modulesResponse.data ?? [];
      const lessonResults = await Promise.all(
        modules
          .filter((module) => module.id)
          .map((module) => LessonStudentApi.listByModule(module.id!)),
      );
      const lessons = lessonResults.flatMap((result) => result.data ?? []);
      const lessonsWithContent = await Promise.all(
        lessons.map(async (lesson) => {
          if (!lesson.id) return lesson;
          const [exerciseResult, videoResult, attachmentResult] =
            await Promise.all([
              ExerciseStudentApi.listByLesson(lesson.id).catch(() => ({
                data: [],
              })),
              VideoStudentApi.listVideos(lesson.id).catch(() => ({ data: [] })),
              AttachmentStudentApi.listByLesson(lesson.id).catch(() => ({
                data: [],
              })),
            ]);
          return {
            ...lesson,
            exercises: exerciseResult.data,
            videos: videoResult.data,
            attachments: attachmentResult.data,
          };
        }),
      );
      return {
        course,
        modules,
        lessons: lessonsWithContent,
        exercises: lessonsWithContent.reduce(
          (total, lesson) => total + (lesson.exercises?.length ?? 0),
          0,
        ),
        videos: lessonsWithContent.reduce(
          (total, lesson) => total + (lesson.videos?.length ?? 0),
          0,
        ),
        attachments: lessonsWithContent.reduce(
          (total, lesson) => total + (lesson.attachments?.length ?? 0),
          0,
        ),
      };
    }),
  );
  return {
    courses: snapshots,
    modules: snapshots.reduce(
      (total, snapshot) => total + snapshot.modules.length,
      0,
    ),
    lessons: snapshots.reduce(
      (total, snapshot) => total + snapshot.lessons.length,
      0,
    ),
    exercises: snapshots.reduce(
      (total, snapshot) => total + snapshot.exercises,
      0,
    ),
    videos: snapshots.reduce((total, snapshot) => total + snapshot.videos, 0),
    attachments: snapshots.reduce(
      (total, snapshot) => total + snapshot.attachments,
      0,
    ),
    durationMinutes: snapshots.reduce(
      (total, snapshot) =>
        total +
        snapshot.lessons.reduce(
          (lessonTotal, lesson) => lessonTotal + (lesson.durationMinutes ?? 0),
          0,
        ),
      0,
    ),
  };
}

const formatDuration = (minutes: number) => {
  if (!minutes) return "Não informado";
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours
    ? `${hours}h${remainingMinutes ? ` ${remainingMinutes}min` : ""}`
    : `${remainingMinutes}min`;
};

export function StudentDashboard() {
  const { accentColor } = useTheme();
  const { user } = useAuth();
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
      console.error("Erro ao carregar dashboard do estudante:", error);
      setErrorMessage(
        "Não foi possível carregar seus cursos e conteúdos agora.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  if (isLoading)
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-28 animate-pulse rounded-2xl bg-surface-secondary" />
        <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-surface-secondary"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-surface-secondary" />
      </div>
    );

  const visibleCourses = data.courses.slice(0, 4);
  const firstName = user?.fullName?.split(" ")[0] || "estudante";
  const inventory = [
    {
      label: "Aulas",
      value: data.lessons,
      total: data.lessons,
      color: "bg-emerald-500",
    },
    {
      label: "Vídeos",
      value: data.videos,
      total: data.lessons,
      color: "bg-blue-500",
    },
    {
      label: "Materiais",
      value: data.attachments,
      total: data.lessons,
      color: "bg-amber-500",
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <header className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <div
          className="absolute -right-16 -top-20 h-48 w-48 rounded-full opacity-20"
          style={{ backgroundColor: accentColor }}
        />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Visão geral
            </p>
            <h1 className="break-words text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Olá, {firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-text-secondary">
              Continue de onde parou e explore os conteúdos dos seus cursos.
            </p>
          </div>
          <ButtonComponent
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => navigate("/student/my-courses")}
          >
            <BookOpen size={16} /> Meus cursos
          </ButtonComponent>
        </div>
      </header>
      {errorMessage && (
        <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span className="min-w-0 break-words">{errorMessage}</span>
          </div>
          <ButtonComponent
            size="sm"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => void loadData()}
          >
            <RefreshCw size={15} /> Tentar novamente
          </ButtonComponent>
        </div>
      )}
      <section className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Cursos"
          value={String(data.courses.length)}
          detail="Cursos matriculados"
          icon={<BookOpen size={20} />}
          tone="bg-blue-500/10 text-blue-600"
        />
        <MetricCard
          label="Módulos"
          value={String(data.modules)}
          detail="Na sua trilha de estudos"
          icon={<Layers3 size={20} />}
          tone="bg-amber-500/10 text-amber-600"
        />
        <MetricCard
          label="Aulas"
          value={String(data.lessons)}
          detail={formatDuration(data.durationMinutes)}
          icon={<PlayCircle size={20} />}
          tone="bg-emerald-500/10 text-emerald-600"
        />
        <MetricCard
          label="Exercícios"
          value={String(data.exercises)}
          detail={`${data.videos} vídeos disponíveis`}
          icon={<FileQuestion size={20} />}
          tone="bg-violet-500/10 text-violet-600"
        />
      </section>
      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <Panel
          title="Continue seus cursos"
          eyebrow="Sua trilha"
          action={
            <ButtonComponent
              size="sm"
              variant="ghost"
              onClick={() => navigate("/student/my-courses")}
            >
              Ver todos <ArrowUpRight size={15} />
            </ButtonComponent>
          }
        >
          {visibleCourses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-5 text-center sm:p-8">
              <BookOpen className="mx-auto mb-3 text-text-tertiary" size={28} />
              <p className="font-semibold text-text-primary">
                Você ainda não está matriculado
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                Explore os cursos disponíveis para começar sua trilha.
              </p>
              <ButtonComponent
                className="mt-4 w-full sm:w-auto"
                size="sm"
                onClick={() => navigate("/student/available-courses")}
              >
                Explorar cursos
              </ButtonComponent>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleCourses.map(({ course, modules, lessons, exercises }) => (
                <button
                  key={course.id ?? course.title}
                  type="button"
                  onClick={() =>
                    course.id &&
                    navigate(`/student/my-courses/${course.id}/modules`)
                  }
                  className="group flex w-full min-w-0 items-start gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary/50 hover:bg-bg-main sm:items-center sm:gap-4 sm:p-4"
                >
                  <div
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white sm:mt-0 sm:h-11 sm:w-11"
                    style={{ backgroundColor: accentColor }}
                  >
                    <BookOpen size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 break-words font-semibold text-text-primary">
                      {course.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 break-words text-sm text-text-secondary">
                      {course.description || "Continue explorando este curso."}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-tertiary">
                      <span>{modules.length} módulos</span>
                      <span>{lessons.length} aulas</span>
                      <span>{exercises} exercícios</span>
                    </div>
                  </div>
                  <ArrowRight
                    className="mt-1 shrink-0 text-text-tertiary transition-transform group-hover:translate-x-1 group-hover:text-primary sm:mt-0"
                    size={18}
                  />
                </button>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Conteúdo disponível" eyebrow="Inventário">
          <div className="space-y-5">
            {inventory.map((item) => {
              const percentage =
                item.total > 0
                  ? Math.min(100, Math.round((item.value / item.total) * 100))
                  : 0;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 break-words text-text-secondary">{item.label}</span>
                    <strong className="shrink-0 text-text-primary">{item.value}</strong>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-bg-main">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="border-t border-border pt-4 text-xs text-text-tertiary">
              Os indicadores refletem o conteúdo retornado pelos cursos em que
              você está matriculado.
            </div>
          </div>
        </Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Ações rápidas" eyebrow="Atalhos">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                label: "Meus cursos",
                description: "Acessar sua trilha de estudos",
                icon: <BookOpen size={18} />,
                path: "/student/my-courses",
              },
              {
                label: "Cursos disponíveis",
                description: "Encontrar novos conteúdos",
                icon: <Layers3 size={18} />,
                path: "/student/available-courses",
              },
              {
                label: "Atualizar dashboard",
                description: "Buscar dados mais recentes",
                icon: <RefreshCw size={18} />,
                action: () => void loadData(),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  item.action ? item.action() : navigate(item.path!)
                }
                className="flex min-w-0 items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary/50 hover:bg-bg-main"
              >
                <span className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <strong className="block text-sm text-text-primary">
                    {item.label}
                  </strong>
                  <span className="block truncate text-xs text-text-secondary">
                    {item.description}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Seu acervo de estudos" eyebrow="Materiais">
          <div className="space-y-3">
            <div className="flex min-w-0 items-start gap-3 rounded-lg bg-bg-main p-3 text-sm text-text-secondary">
              <FileText size={16} className="shrink-0 text-primary" />
              <span className="min-w-0 break-words">{data.attachments} materiais disponíveis nas suas aulas</span>
            </div>
            <div className="flex min-w-0 items-start gap-3 rounded-lg bg-bg-main p-3 text-sm text-text-secondary">
              <PlayCircle size={16} className="shrink-0 text-primary" />
              <span className="min-w-0 break-words">{data.videos} vídeos para assistir</span>
            </div>
            <div className="flex min-w-0 items-start gap-3 rounded-lg bg-bg-main p-3 text-sm text-text-secondary">
              <CheckCircle2 size={16} className="shrink-0 text-primary" />
              <span className="min-w-0 break-words">{formatDuration(data.durationMinutes)} de aulas catalogadas</span>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
