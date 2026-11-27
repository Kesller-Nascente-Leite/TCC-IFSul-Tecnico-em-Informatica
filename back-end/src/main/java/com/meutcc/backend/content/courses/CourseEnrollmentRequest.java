package com.meutcc.backend.content.courses;

import com.meutcc.backend.common.model.BaseEntity;
import com.meutcc.backend.student.Student;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tb_course_enrollment_requests", uniqueConstraints = @UniqueConstraint(columnNames = {"course_id", "student_id"}))
@Getter
@Setter
@NoArgsConstructor
public class CourseEnrollmentRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EnrollmentRequestStatus status = EnrollmentRequestStatus.PENDING;

    public CourseEnrollmentRequest(Course course, Student student) {
        this.course = course;
        this.student = student;
    }
}