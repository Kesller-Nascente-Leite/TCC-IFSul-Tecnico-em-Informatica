package com.meutcc.backend.content.courses;

import java.time.LocalDateTime;

public record CourseEnrollmentRequestDTO(
        Long id,
        Long courseId,
        String courseTitle,
        Long studentId,
        String studentName,
        String studentEmail,
        EnrollmentRequestStatus status,
        LocalDateTime requestedAt
) {
    public static CourseEnrollmentRequestDTO from(CourseEnrollmentRequest request) {
        return new CourseEnrollmentRequestDTO(
                request.getId(),
                request.getCourse().getId(),
                request.getCourse().getTitle(),
                request.getStudent().getId(),
                request.getStudent().getUser().getFullName(),
                request.getStudent().getUser().getEmail(),
                request.getStatus(),
                request.getCreatedAt()
        );
    }
}