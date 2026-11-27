import { api } from "@/shared/api/http";

export interface TutorResponse {
  message: string;
}

export interface TutorHistoryMessage {
  role: "STUDENT" | "TUTOR";
  content: string;
}

export async function sendTutorMessage(
  message: string,
  history: TutorHistoryMessage[],
): Promise<TutorResponse> {
  const response = await api.post<TutorResponse>("/student/tutor/chat", {
    message,
    history,
  });
  return response.data;
}
