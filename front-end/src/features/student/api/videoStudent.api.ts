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

export const VideoStudentApi = {
  listVideos: (lessonId: number) =>
    api.get<VideoDTO[]>(`/student/lessons/${lessonId}/videos`),

  resolveVideoUrl,

  getPlaybackUrl: (video: VideoDTO) => {
    if (video.storageType === "URL") {
      return resolveVideoUrl(video.url);
    }

    if (video.storageType === "FILE_SYSTEM") {
      return resolveVideoUrl(video.url);
    }

    if (video.storageType === "DATABASE") {
      return resolveVideoUrl(video.url);
    }

    return "";
  },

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

    const response = await api.get(`/student/videos/${video.id}/download`, {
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

  async getById(videoId: number): Promise<AxiosResponse<VideoDTO>> {
    return await api.get(`/student/videos/${videoId}`);
  },
};
