import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, ExternalLink, PlayCircle, TriangleAlert } from "lucide-react";
import type { VideoDTO } from "@/shared/types/LessonDTO";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { NotificationComponent } from "@/shared/components/ui/NotificationComponent";
import { VideoStudentApi } from "@/features/student/api/videoStudent.api";

type VideoLocationState = {
  lessonTitle?: string;
  moduleTitle?: string;
  courseTitle?: string;
};

export function StudentVideoViewer() {
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId, moduleId, videoId } = useParams<{
    courseId: string;
    moduleId: string;
    videoId: string;
  }>();

  const routeState = (location.state as VideoLocationState | null) ?? null;
  const parsedVideoId = Number(videoId);

  const [video, setVideo] = useState<VideoDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const goBackToLessons = () => {
    navigate(`/student/my-courses/${courseId}/modules/${moduleId}/lessons`);
  };

  useEffect(() => {
    const loadVideo = async () => {
      if (!videoId || Number.isNaN(parsedVideoId)) {
        setNotification({
          type: "error",
          message: "Video invalido. Volte para a aula e tente novamente.",
        });
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await VideoStudentApi.getById(parsedVideoId);
        setVideo(response.data);
      } catch (error) {
        console.error("Erro ao carregar video:", error);
        setNotification({
          type: "error",
          message: "Nao foi possivel carregar os dados do video.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadVideo();
  }, [parsedVideoId, videoId]);

  const playbackUrl = useMemo(() => {
    if (!video) return "";
    return VideoStudentApi.getPlaybackUrl(video);
  }, [video]);

  const isExternalVideo = video?.storageType === "URL";

  return (
    <div className="space-y-6">
      <div>
        <ButtonComponent
          type="button"
          variant="ghost"
          size="sm"
          className="mb-3 w-fit"
          onClick={goBackToLessons}
        >
          <div className="flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Voltar para aulas</span>
          </div>
        </ButtonComponent>

        <h1 className="text-2xl font-bold text-text-primary">
          {isLoading ? "Carregando video..." : video?.title || "Visualizar video"}
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          {routeState?.lessonTitle
            ? `Aula: ${routeState.lessonTitle}`
            : "Assista ao conteudo da aula."}
        </p>
      </div>

      {notification && (
        <NotificationComponent
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {isLoading ? (
        <div className="h-80 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
      ) : !video ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
          <TriangleAlert size={52} className="mb-3 text-text-secondary opacity-40" />
          <h3 className="font-bold text-text-primary">Video nao encontrado</h3>
          <p className="mt-1 max-w-md text-sm text-text-secondary">
            Este video pode ter sido removido ou nao esta mais disponivel.
          </p>
        </div>
      ) : isExternalVideo ? (
        <section className="rounded-2xl border border-border bg-surface p-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ExternalLink size={26} />
            </span>
            <h2 className="text-xl font-bold text-text-primary">Video hospedado externamente</h2>
            <p className="mt-2 text-sm text-text-secondary">
              Este video esta disponivel em uma plataforma externa. Clique no botao
              abaixo para abrir em uma nova aba.
            </p>

            <div className="mt-5 flex justify-center">
              {playbackUrl ? (
                <a href={playbackUrl} target="_blank" rel="noopener noreferrer">
                  <ButtonComponent type="button" className="gap-2">
                    <ExternalLink size={16} />
                    Abrir video
                  </ButtonComponent>
                </a>
              ) : (
                <ButtonComponent type="button" isDisabled>
                  Link indisponivel
                </ButtonComponent>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <PlayCircle size={16} />
            <span>Reproducao de video</span>
          </div>

          {!playbackUrl ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
              <TriangleAlert size={48} className="mb-3 text-text-secondary opacity-40" />
              <h3 className="font-bold text-text-primary">Video indisponivel para reproducao</h3>
              <p className="mt-1 max-w-md text-sm text-text-secondary">
                Nao foi possivel identificar uma fonte valida para este video.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-border bg-black">
                {isVideoLoading && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  </div>
                )}

                <video
                  key={playbackUrl}
                  controls
                  preload="metadata"
                  className="h-auto w-full max-h-[70vh]"
                  onLoadedData={() => {
                    setIsVideoLoading(false);
                    setVideoError(null);
                  }}
                  onError={() => {
                    setIsVideoLoading(false);
                    setVideoError(
                      "Nao foi possivel reproduzir este video no momento.",
                    );
                  }}
                >
                  <source src={playbackUrl} />
                  Seu navegador nao suporta reproducao de videos.
                </video>
              </div>

              {videoError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                  {videoError}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
