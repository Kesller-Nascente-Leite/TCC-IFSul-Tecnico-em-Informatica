import { api } from "@/shared/api/http";
import type { VideoDTO } from "@/shared/types/LessonDTO";
import type { AxiosResponse } from "axios";

const resolveVideoUrl = (url?: string) => {
  if (!url) return "";

  if (/^(blob:|data:)/i.test(url)) {
    return url;
  }

  try {
    return new URL(
      url,
      api.defaults.baseURL ?? window.location.origin,
    ).toString();
  } catch {
    return url;
  }
};

export const VideoTeacherApi = {
  // Upload de video: o backend salva o arquivo em pasta e retorna a URL no VideoDTO.
  uploadVideo: (lessonId: number, title: string, file: File) => {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);

    return api.post<VideoDTO>(
      `/teacher/lessons/${lessonId}/videos/upload`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
  },

  // Adicionar video por URL externa.
  addVideoUrl: (lessonId: number, title: string, url: string) => {
    const params = new URLSearchParams();
    params.append("title", title);
    params.append("url", url);

    return api.post<VideoDTO>(
      `/teacher/lessons/${lessonId}/videos/url?${params.toString()}`,
    );
  },

  listVideos: (lessonId: number) =>
    api.get<VideoDTO[]>(`/teacher/lessons/${lessonId}/videos`),

  resolveVideoUrl,

  // Baixa pela URL servida pelo backend. O fallback cobre videos antigos sem URL.
  downloadVideo: async (video: VideoDTO) => {
    const videoUrl = resolveVideoUrl(video.url);

    if (videoUrl) {
      const link = document.createElement("a");
      link.href = videoUrl;
      link.setAttribute("download", `${video.title}.mp4`);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }

    if (!video.id) return;

    const response = await api.get(`/teacher/videos/${video.id}/download`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${video.title}.mp4`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  remove: (videoId: number) => api.delete(`/teacher/videos/${videoId}`),

  async getById(videoId: number): Promise<AxiosResponse<VideoDTO>> {
    return await api.get(`/teacher/videos/${videoId}`);
  },
};
