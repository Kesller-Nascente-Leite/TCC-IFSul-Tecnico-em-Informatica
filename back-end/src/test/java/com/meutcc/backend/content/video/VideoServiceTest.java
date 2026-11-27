package com.meutcc.backend.content.video;

import com.meutcc.backend.content.lesson.Lesson;
import com.meutcc.backend.content.lesson.LessonException;
import com.meutcc.backend.content.lesson.LessonRepository;
import com.meutcc.backend.content.module.Module;
import com.meutcc.backend.content.courses.Course;
import com.meutcc.backend.user.security.SecurityService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VideoServiceTest {
    @Mock VideoRepository videoRepository;
    @Mock LessonRepository lessonRepository;
    @Mock VideoMapper videoMapper;
    @Mock SecurityService securityService;
    @InjectMocks VideoService service;

    @Test
    void rejectsNonVideoFile() {
        MockMultipartFile file = new MockMultipartFile("file", "document.pdf", "application/pdf", new byte[] {1});

        assertThrows(LessonException.class, () -> service.uploadVideo(1L, "Vídeo", file));
        verifyNoInteractions(lessonRepository, videoRepository);
    }

    @Test
    void rejectsVideoLargerThan900Mb() {
        MockMultipartFile file = mock(MockMultipartFile.class);
        when(file.getSize()).thenReturn(900L * 1024 * 1024 + 1);

        assertThrows(LessonException.class, () -> service.uploadVideo(1L, "Vídeo", file));
        verifyNoInteractions(lessonRepository, videoRepository);
    }

    @Test
    void rejectsDownloadOfUrlVideo() {
        Module module = new Module();
        module.setId(20L);
        Course course = new Course();
        course.setId(30L);
        module.setCourse(course);
        Lesson lesson = Lesson.builder().module(module).build();
        Video video = Video.builder().title("Aula").url("https://example.com/video").storageType(VideoStorageType.URL).lesson(lesson).build();
        when(videoRepository.findById(8L)).thenReturn(Optional.of(video));

        assertThrows(LessonException.class, () -> service.downloadVideo(8L));
        verify(securityService).validateCourseOwner(30L);
    }
}
