package com.meutcc.backend.content.lesson;

import com.meutcc.backend.content.module.Module;
import com.meutcc.backend.content.module.ModuleRepository;
import com.meutcc.backend.content.courses.Course;
import com.meutcc.backend.content.video.VideoMapper;
import com.meutcc.backend.content.video.VideoRepository;
import com.meutcc.backend.user.security.SecurityService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LessonServiceTest {
    @Mock LessonRepository lessonRepository;
    @Mock LessonMapper lessonMapper;
    @Mock ModuleRepository moduleRepository;
    @Mock VideoRepository videoRepository;
    @Mock VideoMapper videoMapper;
    @Mock SecurityService securityService;
    @InjectMocks LessonService service;

    @Test
    void throwsWhenListingLessonsForUnknownModule() {
        when(moduleRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(LessonException.class, () -> service.listByModule(99L));
        verifyNoInteractions(lessonRepository, lessonMapper);
    }

    @Test
    void updatesLessonAfterValidatingOwner() {
        Module module = new Module();
        module.setId(10L);
        Course course = new Course();
        course.setId(20L);
        module.setCourse(course);
        Lesson lesson = Lesson.builder().title("Antiga").description("Descrição antiga").orderIndex(1).module(module).build();
        LessonDTO request = new LessonDTO(null, "Nova aula", "Descrição atualizada", 2, 45, 10L, null, null, null, null);
        LessonDTO response = new LessonDTO(1L, "Nova aula", "Descrição atualizada", 2, 45, 10L, null, null, null, null);

        when(lessonRepository.findById(1L)).thenReturn(Optional.of(lesson));
        when(lessonRepository.save(lesson)).thenReturn(lesson);
        when(lessonMapper.toDTO(lesson)).thenReturn(response);

        assertEquals(response, service.update(1L, request));
        assertEquals("Nova aula", lesson.getTitle());
        assertEquals(45, lesson.getDurationMinutes());
        verify(securityService).validateCourseOwner(20L);
    }
}
