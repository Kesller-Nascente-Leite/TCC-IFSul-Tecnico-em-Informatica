import type { CourseDTO } from "@/shared/types/CourseDTO";
import type { LessonDTO, VideoDTO } from "@/shared/types/LessonDTO";
import type { ModuleDTO } from "@/shared/types/ModuleDTO";
import { useEffect, useMemo, useState } from "react";
import { Header } from "react-aria-components";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  BookOpen,
  Clock3,
  FileText,
  Layers3,
  PlayCircle,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  NotebookText,
  Play,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { NotificationComponent } from "@/shared/components/ui/NotificationComponent";
import { CourseStudentApi } from "../api/courseStudent.api";
import { LessonStudentApi } from "../api/lessonStudent.api";
import { ModuleStudentApi } from "../api/moduleStudent.api";
import { ExerciseStudentApi } from "../api/exerciseStudent.api";
import { VideoStudentApi } from "../api/videoStudent.api";
import { AttachmentStudentApi } from "../api/attachmentStudent.api";
import { useTheme } from "@/app/providers/ThemeContext";

type LessonLocationState = {
  course?: CourseDTO;
  module?: ModuleDTO;
};

const formatDuration = (minutes?: number) => {
  if (!minutes) return "Duração não informada";
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0
    ? `${hours}h ${remainingMinutes}min`
    : `${hours}h`;
};

export function StudentLessons() {
  const { accentColor } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId, moduleId } = useParams<{
    courseId: string;
    moduleId: string;
  }>();

  const parsedCourseId = Number(courseId);
  const parsedModuleId = Number(moduleId);
  const routeState = (location.state as LessonLocationState | null) ?? null;

  const [course, setCourse] = useState<CourseDTO | null>(
    routeState?.course ?? null,
  );
  const [module, setModule] = useState<ModuleDTO | null>(
    routeState?.module ?? null,
  );
  const [lessons, setLessons] = useState<LessonDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<
    number | null
  >(null);
  const [expandedLessons, setExpandedLessons] = useState<Set<number>>(
    new Set(),
  );

  const isInvalidRoute =
    !courseId ||
    !moduleId ||
    Number.isNaN(parsedCourseId) ||
    Number.isNaN(parsedModuleId);

  const toggleLessonExpansion = (lessonId: number | undefined) => {
    if (!lessonId) return;

    setExpandedLessons((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(lessonId)) {
        newSet.delete(lessonId);
      } else {
        newSet.add(lessonId);
      }
      return newSet;
    });
  };

  const isLessonExpanded = (lessonId: number | undefined): boolean => {
    return lessonId ? expandedLessons.has(lessonId) : false;
  };

  const openVideo = (lesson: LessonDTO, video?: VideoDTO) => {
    if (!video) return;

    if (!video.id) {
      if (video.storageType === "URL" && video.url) {
        window.open(video.url, "_blank", "noopener,noreferrer");
      }
      return;
    }

    if (!lesson.id) return;

    navigate(
      `/student/my-courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/videos/${video.id}/watch`,
      {
        state: {
          lesson: { id: lesson.id, title: lesson.title },
          module,
          course,
        },
      },
    );
  };

  const openExercise = (lesson: LessonDTO, exerciseId?: number) => {
    if (!lesson.id || !exerciseId) return;

    navigate(
      `/student/my-courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/exercises/${exerciseId}`,
      {
        state: {
          lesson: { id: lesson.id, title: lesson.title },
          module,
          course,
        },
      },
    );
  };

  const handleAttachmentAction = async (
    attachment: NonNullable<LessonDTO["attachments"]>[number],
  ) => {
    if (attachment.type === "LINK") {
      if (!attachment.fileUrl) {
        setNotification({
          type: "error",
          message: "Link do anexo indisponivel.",
        });
        return;
      }

      window.open(attachment.fileUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (attachment.type === "FILE") {
      if (!attachment.id) {
        setNotification({
          type: "error",
          message: "Arquivo indisponivel para download.",
        });
        return;
      }

      try {
        setDownloadingAttachmentId(attachment.id);
        await AttachmentStudentApi.downloadFile(
          attachment.id,
          attachment.fileName || `${attachment.title || "anexo"}.bin`,
        );
      } catch (error) {
        console.error("Erro ao baixar anexo:", error);
        setNotification({
          type: "error",
          message: "Nao foi possivel baixar o anexo.",
        });
      } finally {
        setDownloadingAttachmentId(null);
      }

      return;
    }

    if (attachment.fileUrl) {
      window.open(attachment.fileUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setNotification({
      type: "info",
      message: "Nao foi possivel identificar a acao para este anexo.",
    });
  };

  const sortedLessons = useMemo(
    () =>
      [...lessons].sort(
        (first, second) => (first.orderIndex ?? 0) - (second.orderIndex ?? 0),
      ),
    [lessons],
  );

  const totalDuration = sortedLessons.reduce(
    (total, lesson) => total + (lesson.durationMinutes || 0),
    0,
  );
  const totalVideos = sortedLessons.reduce(
    (total, lesson) => total + (lesson.videos?.length || 0),
    0,
  );

  useEffect(() => {
    const abortController = new AbortController();

    const loadLessonData = async () => {
      if (isInvalidRoute) {
        setIsLoading(false);
        setNotification({
          type: "error",
          message: "Módulo inválido. Volte para seus cursos e tente novamente.",
        });
        return;
      }

      try {
        setIsLoading(true);
        setExpandedLessons(new Set());

        const [coursesResponse, modulesResponse, lessonsResponse] =
          await Promise.all([
            CourseStudentApi.getEnrolledCourses(),
            ModuleStudentApi.listByCourse(parsedCourseId),
            LessonStudentApi.listByModule(parsedModuleId, {
              signal: abortController.signal,
            }),
          ]);

        if (abortController.signal.aborted) return;

        setCourse(
          routeState?.course ??
            coursesResponse.data.find((item) => item.id === parsedCourseId) ??
            null,
        );
        setModule(
          routeState?.module ??
            modulesResponse.data.find((item) => item.id === parsedModuleId) ??
            null,
        );

        const lessonsWithContent = await Promise.all(
          (lessonsResponse.data || []).map(async (lesson) => {
            if (lesson.id) {
              try {
                const [videosResponse, attachmentsResponse, exercisesResponse] =
                  await Promise.all([
                    VideoStudentApi.listVideos(lesson.id).catch(() => ({
                      data: [],
                    })),
                    AttachmentStudentApi.listByLesson(lesson.id).catch(() => ({
                      data: [],
                    })),
                    ExerciseStudentApi.listByLesson(lesson.id).catch(() => ({
                      data: [],
                    })),
                  ]);
                return {
                  ...lesson,
                  videos: videosResponse.data,
                  attachments: attachmentsResponse.data,
                  exercises: exercisesResponse.data,
                };
              } catch (error) {
                console.error(
                  `Erro ao carregar conteúdo da aula ${lesson.id}:`,
                  error,
                );
                return {
                  ...lesson,
                  videos: [],
                  attachments: [],
                  exercises: [],
                };
              }
            }
            return lesson;
          }),
        );

        if (!abortController.signal.aborted) {
          setLessons(lessonsWithContent);
        }
      } catch (error) {
        if (abortController.signal.aborted) return;

        console.error("Erro ao carregar aulas:", error);
        setNotification({
          type: "error",
          message: "Erro ao carregar as aulas do módulo.",
        });
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadLessonData();

    return () => abortController.abort();
  }, [
    courseId,
    isInvalidRoute,
    moduleId,
    parsedCourseId,
    parsedModuleId,
    routeState?.course,
    routeState?.module,
  ]);

  return (
    <div className="space-y-6">
      <Header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <ButtonComponent
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/student/my-courses/${courseId}/modules`)}
            className="mb-3 w-fit"
          >
            <div className="flex items-center gap-2">
              <ArrowLeft size={16} />
              <span>Voltar para módulos</span>
            </div>
          </ButtonComponent>

          <h1 className="text-2xl font-bold text-text-primary">
            {isLoading ? "Carregando aulas..." : module?.title || "Aulas"}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-text-secondary">
            {module?.description ||
              course?.title ||
              "Acompanhe as aulas disponíveis neste módulo."}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-bg-main p-4">
            <div className="flex items-center gap-2 text-text-secondary">
              <BookOpen size={18} />
              <span className="text-xs font-medium">Aulas</span>
            </div>
            <strong className="mt-2 block text-xl text-text-primary">
              {sortedLessons.length}
            </strong>
          </div>

          <div className="rounded-xl border border-border bg-bg-main p-4">
            <div className="flex items-center gap-2 text-text-secondary">
              <PlayCircle size={18} />
              <span className="text-xs font-medium">Vídeos</span>
            </div>
            <strong className="mt-2 block text-xl text-text-primary">
              {totalVideos}
            </strong>
          </div>

          <div className="rounded-xl border border-border bg-bg-main p-4">
            <div className="flex items-center gap-2 text-text-secondary">
              <Clock3 size={18} />
              <span className="text-xs font-medium">Tempo</span>
            </div>
            <strong className="mt-2 block text-xl text-text-primary">
              {totalDuration || "-"}
            </strong>
          </div>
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
        <div className="mb-5">
          <h2 className="text-lg font-bold text-text-primary">
            Aulas do módulo
          </h2>
          <p className="text-sm text-text-secondary">
            Clique em uma aula para expandir e visualizar vídeos, exercícios e
            anexos.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : sortedLessons.length > 0 ? (
          <div className="space-y-3">
            {sortedLessons.map((lesson, index) => {
              const isExpanded = isLessonExpanded(lesson.id);

              return (
                <div
                  key={lesson.id ?? `${lesson.title}-${index}`}
                  className="overflow-hidden rounded-xl border border-border bg-background transition hover:border-border-hover"
                >
                  {/* Header da Aula */}
                  <button
                    type="button"
                    onClick={() => toggleLessonExpansion(lesson.id)}
                    className="w-full px-5 py-4 text-left transition hover:bg-surface-hover"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <PlayCircle size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-text-primary">
                            Aula {lesson.orderIndex || index + 1}:{" "}
                            {lesson.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
                            {lesson.description || "Sem descrição disponível"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-text-secondary">
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-hover px-2.5 py-0.5">
                              <Clock3 size={12} />
                              {formatDuration(lesson.durationMinutes)}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-hover px-2.5 py-0.5">
                              <PlayCircle size={12} />
                              {lesson.videos?.length || 0} vídeo(s)
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-hover px-2.5 py-0.5">
                              <FileText size={12} />
                              {lesson.attachments?.length || 0} anexo(s)
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-hover px-2.5 py-0.5">
                              <ClipboardList size={12} />
                              {lesson.exercises?.length || 0} exercício(s)
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className="flex shrink-0 items-center justify-center text-text-secondary">
                        {isExpanded ? (
                          <ChevronUp size={20} />
                        ) : (
                          <ChevronDown size={20} />
                        )}
                      </span>
                    </div>
                  </button>

                  {/* Conteúdo Expandido */}
                  {isExpanded && (
                    <div className="border-t border-border px-5 py-4 space-y-4">
                      {/* Vídeos */}
                      {(lesson.videos?.length ?? 0) > 0 && (
                        <div>
                          <h4 className="mb-3 font-semibold text-text-primary flex items-center gap-2">
                            <PlayCircle size={16} />
                            Vídeos ({lesson.videos?.length || 0})
                          </h4>
                          <div className="space-y-2">
                            {lesson.videos?.map((video) => (
                              <div
                                key={video.id}
                                className="flex items-center justify-between rounded-lg bg-surface-hover p-3"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <PlayCircle
                                    size={18}
                                    className="shrink-0 text-primary"
                                  />
                                  <span className="text-sm font-medium text-text-primary truncate">
                                    {video.title || "Vídeo sem título"}
                                  </span>
                                </div>
                                {(video.id || video.url) && (
                                  <ButtonComponent
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => openVideo(lesson, video)}
                                    className="shrink-0"
                                  >
                                    {video.storageType === "URL" ? (
                                      <>
                                        <ExternalLink size={16} />
                                        <span>Abrir</span>
                                      </>
                                    ) : (
                                      <>
                                        <Play size={16} />
                                        <span>Assistir</span>
                                      </>
                                    )}
                                  </ButtonComponent>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {(lesson.attachments?.length ?? 0) > 0 && (
                        <div>
                          <h4 className="mb-3 font-semibold text-text-primary flex items-center gap-2">
                            <FileText size={16} />
                            Anexos ({lesson.attachments?.length || 0})
                          </h4>
                          <div className="space-y-2">
                            {lesson.attachments?.map((attachment) => (
                              <div
                                key={attachment.id}
                                className="flex items-center justify-between rounded-lg bg-surface-hover p-3"
                              >
                                <div className="flex items-start sm:items-center gap-3 w-full sm:w-auto flex-1 min-w-0">
                                  <div
                                    className="p-2 rounded-lg shrink-0"
                                    style={{
                                      backgroundColor: `${accentColor}15`,
                                      color: accentColor,
                                    }}
                                  >
                                    {attachment.type === "LINK" ? (
                                      <FileText size={16} />
                                    ) : (
                                      <NotebookText size={16} />
                                    )}
                                  </div>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className="text-sm font-medium text-text-primary truncate">
                                      {attachment.title || "Anexo sem título"}
                                    </span>
                                    {attachment.description && (
                                      <span className="text-xs text-text-secondary truncate">
                                        {attachment.description}
                                      </span>
                                    )}
                                  </div>
                                  {(attachment.type === "LINK" && attachment.fileUrl) ||
                                  (attachment.type === "FILE" && attachment.id) ? (
                                    <ButtonComponent
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      isLoading={
                                        attachment.type === "FILE" &&
                                        downloadingAttachmentId === attachment.id
                                      }
                                      onClick={() => handleAttachmentAction(attachment)}
                                      className="shrink-0"
                                    >
                                      {attachment.type === "LINK" ? (
                                        <>
                                          <ExternalLink size={16} />
                                          <span>Abrir link</span>
                                        </>
                                      ) : (
                                        <>
                                          <Download size={16} />
                                          <span>Baixar</span>
                                        </>
                                      )}
                                    </ButtonComponent>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Exercícios */}
                      {(lesson.exercises?.length ?? 0) > 0 && (
                        <div>
                          <h4 className="mb-3 font-semibold text-text-primary flex items-center gap-2">
                            <ClipboardList size={16} />
                            Exercícios ({lesson.exercises?.length || 0})
                          </h4>
                          <div className="space-y-2">
                            {lesson.exercises?.map((exercise) => (
                              <div
                                key={exercise.id}
                                className="flex items-center justify-between rounded-lg bg-surface-hover p-3"
                              >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <ClipboardList
                                    size={18}
                                    className="shrink-0 text-primary"
                                  />
                                  <span className="text-sm font-medium text-text-primary truncate">
                                    {exercise.title || "Exercício sem título"}
                                  </span>
                                </div>
                                <ButtonComponent
                                  type="button"
                                  size="sm"
                                  onClick={() => openExercise(lesson, exercise.id)}
                                >
                                  Ver detalhes
                                </ButtonComponent>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Sem conteúdo */}
                      {(lesson.videos?.length ?? 0) === 0 &&
                        (lesson.attachments?.length ?? 0) === 0 &&
                        (lesson.exercises?.length ?? 0) === 0 && (
                          <div className="text-center py-4">
                            <p className="text-sm text-text-secondary">
                              Esta aula não possui vídeos, anexos ou exercícios.
                            </p>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
            <Layers3
              size={52}
              className="mb-3 text-text-secondary opacity-40"
            />
            <h3 className="font-bold text-text-primary">
              Nenhuma aula encontrada
            </h3>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              Este módulo ainda não possui aulas disponíveis para estudo.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
