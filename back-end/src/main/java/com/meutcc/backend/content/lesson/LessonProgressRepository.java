package com.meutcc.backend.content.lesson;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    void deleteAllByStudentId(Long studentId);

    void deleteAllByLessonModuleCourseTeacherId(Long teacherId);
}
