import { api } from "@/shared/api/http";
import type { ModuleDTO } from "@/shared/types/ModuleDTO";

export const ModuleStudentApi = {
  listByCourse: (courseId: number) =>
    api.get<ModuleDTO[]>(`/student/courses/${courseId}/modules`),
};
