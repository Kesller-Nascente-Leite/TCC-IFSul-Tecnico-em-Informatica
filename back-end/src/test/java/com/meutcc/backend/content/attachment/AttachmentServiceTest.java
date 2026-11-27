package com.meutcc.backend.content.attachment;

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
class AttachmentServiceTest {
    @Mock AttachmentRepository attachmentRepository;
    @Mock SecurityService securityService;
    @Mock AttachmentMapper attachmentMapper;
    @Mock LessonRepository lessonRepository;
    @InjectMocks AttachmentService service;

    @Test
    void rejectsOversizedFileBeforeAccessingLesson() {
        MockMultipartFile file = new MockMultipartFile("file", "document.pdf", "application/pdf", new byte[50 * 1024 * 1024 + 1]);

        assertThrows(LessonException.class, () -> service.uploadFile(1L, "Arquivo", "Descrição", null, file));
        verifyNoInteractions(lessonRepository, attachmentRepository);
    }

    @Test
    void rejectsUnsupportedFileType() {
        MockMultipartFile file = new MockMultipartFile("file", "script.exe", "application/x-msdownload", new byte[] {1});

        assertThrows(LessonException.class, () -> service.uploadFile(1L, "Arquivo", "Descrição", null, file));
        verifyNoInteractions(lessonRepository);
    }

    @Test
    void returnsAttachmentContentWithDetectedContentType() {
        Module module = new Module();
        module.setId(20L);
        Course course = new Course();
        course.setId(30L);
        module.setCourse(course);
        Lesson lesson = Lesson.builder().module(module).build();
        Attachment attachment = Attachment.builder().fileName("arquivo.pdf").fileData(new byte[] {1, 2}).type(AttachmentType.FILE).lesson(lesson).build();
        when(attachmentRepository.findById(4L)).thenReturn(Optional.of(attachment));
        doNothing().when(securityService).validateAttachmentDownloadAccess(30L);

        AttachmentDownloadDTO result = service.downloadFileAttachment(4L);

        assertEquals("arquivo.pdf", result.filename());
        assertArrayEquals(new byte[] {1, 2}, result.data());
        assertEquals("application/pdf", result.contentType());
    }
}
