package com.meutcc.backend.content.courses;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseEnrollmentRequestRepository extends JpaRepository<CourseEnrollmentRequest, Long> {
    void deleteAllByStudentId(Long studentId);
    void deleteAllByCourseTeacherId(Long teacherId);

    List<CourseEnrollmentRequest> findByCourseIdAndStatus(Long courseId, EnrollmentRequestStatus status);
    List<CourseEnrollmentRequest> findByCourseTeacherIdOrderByCreatedAtDesc(Long teacherId);
    Optional<CourseEnrollmentRequest> findByCourseIdAndStudentId(Long courseId, Long studentId);
}