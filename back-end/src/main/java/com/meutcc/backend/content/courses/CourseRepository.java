package com.meutcc.backend.content.courses;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.domain.Sort;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByTeacherId(Long teacherId);
    List<Course> findByTeacherId(Long teacherId, Sort sort);

    Boolean existsByIdAndStudentsId(Long courseId, Long studentId);

    List<Course> findByStudentsId(Long studentId);

    @Query("SELECT c FROM Course c WHERE c.isPrivate = false")
    List<Course> findAllPublicCourses();

    @Query("SELECT c FROM Course c WHERE c.isPrivate = false AND c NOT IN (SELECT sc FROM Student s JOIN s.courses sc WHERE s.id = :studentId) AND c NOT IN (SELECT r.course FROM CourseEnrollmentRequest r WHERE r.student.id = :studentId AND r.status = com.meutcc.backend.content.courses.EnrollmentRequestStatus.PENDING)")
    List<Course> findAllPublicCoursesNotEnrolledByStudent(@Param("studentId")  Long studentId);

    @Query("SELECT c FROM Course c WHERE c.teacher.id = :teacherId AND c.isPrivate = false AND c.published = true")
    List<Course> findPublicCoursesByTeacherId(@Param("teacherId") Long teacherId);

    @Query("SELECT c FROM Course c WHERE c.isPrivate = true AND c.teacher.id = :teacherId")
    List<Course> findPrivateCoursesByTeacherId(@Param("teacherId") Long teacherId);
}

