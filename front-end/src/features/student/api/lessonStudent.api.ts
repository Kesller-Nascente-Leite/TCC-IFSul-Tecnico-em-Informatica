import { api } from "@/shared/api/http";
import type { LessonDTO } from "@/shared/types/LessonDTO";

export const LessonStudentApi = {
  listByModule: (moduleId: number, config?: { signal?: AbortSignal }) =>
    api.get<LessonDTO[]>(`/student/modules/${moduleId}/lessons`, config),
};
