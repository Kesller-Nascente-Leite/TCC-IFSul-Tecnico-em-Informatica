import type { AnswerResponseDTO } from "@/shared/types/AnswerResponseDTO";
import type { AttemptResponseDTO } from "@/shared/types/AttemptResponseDTO";
import type { ExerciseResponseDTO } from "@/shared/types/ExerciseResponseDTO";
import type { StudentProgressDTO } from "@/shared/types/StudentProgressDTO";
import type { StartAttemptDTO } from "@/shared/types/StartAttemptDTO";
import type { SubmitAnswerDTO } from "@/shared/types/SubmitAnswerDTO";
import { api } from "@/shared/api/http";

export class ExerciseStudentApi {
  static async listByLesson(lessonId: number) {
    return api.get<ExerciseResponseDTO[]>(
      `/student/exercises/lesson/${lessonId}`,
    );
  }

  static async getById(exerciseId: number, includeQuestions = true) {
    return api.get<ExerciseResponseDTO>(
      `/student/exercises/${exerciseId}?includeQuestions=${includeQuestions}`,
    );
  }

  static async listAttempts(exerciseId: number) {
    return api.get<AttemptResponseDTO[]>(
      `/student/exercises/${exerciseId}/attempts`,
    );
  }

  static async getProgress(exerciseId: number) {
    return api.get<StudentProgressDTO>(
      `/student/exercises/${exerciseId}/progress`,
    );
  }

  static async startAttempt(exerciseId: number, data: StartAttemptDTO) {
    return api.post<AttemptResponseDTO>(
      `/student/exercises/${exerciseId}/attempts`,
      data,
    );
  }

  static async getAttempt(attemptId: number) {
    return api.get<AttemptResponseDTO>(
      `/student/exercises/attempts/${attemptId}`,
    );
  }

  static async submitAnswer(data: SubmitAnswerDTO) {
    return api.post<AnswerResponseDTO>(
      `/student/exercises/attempts/${data.attemptId}/answers`,
      data,
    );
  }

  static async submitAttempt(attemptId: number) {
    return api.post(`/student/exercises/attempts/${attemptId}/submit`);
  }
}
