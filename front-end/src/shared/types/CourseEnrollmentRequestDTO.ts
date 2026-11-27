export type EnrollmentRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface CourseEnrollmentRequestDTO {
  id: number;
  courseId: number;
  courseTitle: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  status: EnrollmentRequestStatus;
  requestedAt?: string;
}