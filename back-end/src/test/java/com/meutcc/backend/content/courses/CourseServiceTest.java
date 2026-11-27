package com.meutcc.backend.content.courses;

import com.meutcc.backend.student.Student;
import com.meutcc.backend.student.StudentRepository;
import com.meutcc.backend.teacher.Teacher;
import com.meutcc.backend.user.security.AuthenticationService;
import com.meutcc.backend.user.security.SecurityService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {
    @Mock
    CourseRepository courseRepository;
    @Mock
    CourseMapper courseMapper;
    @Mock
    SecurityService securityService;
    @Mock
    AuthenticationService authenticationService;
    @Mock
    StudentRepository studentRepository;
    @InjectMocks
    CourseService service;

    @Test
    void listsTeacherCoursesWithRequestedSort() {
        Teacher teacher = mock(Teacher.class);
        when(teacher.getId()).thenReturn(3L);
        Course course = Course.builder().title("Java").build();
        CourseDTO dto = new CourseDTO(1L, "Java", "Curso de Java", false, false, 3L,
                "Professor", null, null);
        when(authenticationService.getAuthenticatedTeacher()).thenReturn(teacher);
        when(courseRepository.findByTeacherId(eq(3L), any(Sort.class))).thenReturn(List.of(course));
        when(courseMapper.toDTOList(List.of(course))).thenReturn(List.of(dto));

        assertEquals(List.of(dto), service.findAllTeacherCourses("alphabetical"));
        verify(courseRepository).findByTeacherId(eq(3L), argThat(sort -> sort.getOrderFor("title").isAscending()));
    }

    @Test
    void throwsWhenTeacherHasNoCourses() {
        Teacher teacher = mock(Teacher.class);
        when(teacher.getId()).thenReturn(3L);
        when(authenticationService.getAuthenticatedTeacher()).thenReturn(teacher);
        when(courseRepository.findByTeacherId(eq(3L), any(Sort.class))).thenReturn(List.of());

        assertThrows(CourseException.class, () -> service.findAllTeacherCourses(null));
        verifyNoInteractions(courseMapper);
    }

    @Test
    void returnsAlreadyEnrolledMessageWithoutSaving() {
        Course course = Course.builder().build();
        course.setId(10L);
        Student student = mock(Student.class);
        when(authenticationService.getAuthenticatedTeacher()).thenReturn(mock(Teacher.class));
        when(courseRepository.findById(10L)).thenReturn(java.util.Optional.of(course));
        when(studentRepository.findByUserEmail("student@example.com")).thenReturn(java.util.Optional.of(student));
        when(student.getCourses()).thenReturn(List.of(course));

        CourseResponse response = service.enrollStudent(10L, new EnrollStudentRequest(" Student@Example.com "));

        assertEquals("Aluno já está matriculado neste curso.", response.message());
        verify(studentRepository, never()).save(any());
    }
}
