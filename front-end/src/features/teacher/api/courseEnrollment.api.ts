import { api } from "@/shared/api/http";
import type { CourseEnrollmentDTO, StudentDTO } from "@/shared/types/CourseEnrollmentDTO";
import type { CourseEnrollmentRequestDTO } from "@/shared/types/CourseEnrollmentRequestDTO";

export const CourseEnrollmentApi = {
  // Listar alunos matriculados no curso
  listStudentsByCourse: (courseId: number) => {
    return api.get<StudentDTO[]>(`/teacher/courses/${courseId}/students`);
  },

  listPendingRequests: (courseId: number) =>
    api.get<CourseEnrollmentRequestDTO[]>(
      `/teacher/courses/${courseId}/enrollment-requests`,
    ),

  listAllRequests: () =>
    api.get<CourseEnrollmentRequestDTO[]>("/teacher/enrollment-requests"),

  approveRequest: (requestId: number) =>
    api.patch<CourseEnrollmentRequestDTO>(
      `/teacher/enrollment-requests/${requestId}/approve`,
    ),

  rejectRequest: (requestId: number) =>
    api.patch<CourseEnrollmentRequestDTO>(
      `/teacher/enrollment-requests/${requestId}/reject`,
    ),

  // Adicionar aluno ao curso (por email)
  enrollStudent: (courseId: number, studentEmail: string) => {
    return api.post<CourseEnrollmentDTO>(`/teacher/courses/${courseId}/students/add`, {
      studentEmail,
    });
  },

  // Remover aluno do curso
  removeStudent: (courseId: number, studentId: number) => {
    return api.delete(`/teacher/courses/${courseId}/students/${studentId}`);
  },
};
