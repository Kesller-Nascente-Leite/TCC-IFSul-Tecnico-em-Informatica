/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/shared/api/http";
import { type CourseDTO } from "@/shared/types/CourseDTO";

export const CourseStudentApi = {
  getEnrolledCourses: (params?: any) => api.get<CourseDTO[]>("/student/my-courses", { params }),

  listAllPublicCourse: () => api.get<CourseDTO[]>("/student/courses/public/all"),

  // Para buscar um curso expecifico
  get: (id: number) => api.get<CourseDTO>(`/student/courses/${id}`),

  remove: (id: number) => api.delete(`/student/courses/${id}`),

  // Solicita a inscricao; a matricula so acontece apos aprovacao do professor.
  enroll: (courseId: number) =>
    api.post(`/student/courses/${courseId}/enrollment-requests`),

  // Cancelar inscrição do aluno(se precisar)
  unenroll: (courseId: number) =>
    api.delete(`/student/courses/${courseId}/enroll`),
};
