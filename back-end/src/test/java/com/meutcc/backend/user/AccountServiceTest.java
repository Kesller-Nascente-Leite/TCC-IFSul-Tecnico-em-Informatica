package com.meutcc.backend.user;

import com.meutcc.backend.content.attempt.ExerciseAttemptRepository;
import com.meutcc.backend.content.courses.CourseEnrollmentRequestRepository;
import com.meutcc.backend.content.lesson.LessonProgressRepository;
import com.meutcc.backend.content.video.VideoRepository;
import com.meutcc.backend.content.video.VideoService;
import com.meutcc.backend.student.Student;
import com.meutcc.backend.student.StudentRepository;
import com.meutcc.backend.study.StudySessionRepository;
import com.meutcc.backend.teacher.Teacher;
import com.meutcc.backend.teacher.TeacherRepository;
import com.meutcc.backend.user.role.Roles;
import com.meutcc.backend.user.security.AuthenticationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AuthenticationService authenticationService;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private UserRepository userRepository;
    @Mock
    private StudentRepository studentRepository;
    @Mock
    private TeacherRepository teacherRepository;
    @Mock
    private CourseEnrollmentRequestRepository enrollmentRequestRepository;
    @Mock
    private ExerciseAttemptRepository exerciseAttemptRepository;
    @Mock
    private LessonProgressRepository lessonProgressRepository;
    @Mock
    private StudySessionRepository studySessionRepository;
    @Mock
    private VideoRepository videoRepository;
    @Mock
    private VideoService videoService;

    @InjectMocks
    private AccountService accountService;

    @Test
    void deletesStudentDataBeforeDeletingAccount() {
        User user = userWithRole("STUDENT");
        user.setId(12L);
        user.setEmail("student@example.com");
        Student student = new Student();
        student.setId(34L);
        student.setUser(user);
        when(authenticationService.getAuthenticatedUser()).thenReturn(user);
        when(passwordEncoder.matches("current-password", "encoded-password")).thenReturn(true);
        when(studentRepository.findByUserEmail(user.getEmail())).thenReturn(Optional.of(student));

        accountService.deleteCurrentAccount(validDeletionRequest());

        verify(enrollmentRequestRepository).deleteAllByStudentId(34L);
        verify(exerciseAttemptRepository).deleteAllByStudentId(12L);
        verify(lessonProgressRepository).deleteAllByStudentId(34L);
        verify(studySessionRepository).deleteAllByStudentId(34L);
        verify(studentRepository).delete(student);
        verify(userRepository).delete(user);
        verifyNoInteractions(teacherRepository, videoRepository, videoService);
    }

    @Test
    void deletesTeacherCoursesAndTheirRelatedDataBeforeAccount() {
        User user = userWithRole("TEACHER");
        user.setId(56L);
        Teacher teacher = new Teacher();
        teacher.setId(78L);
        teacher.setUser(user);
        when(authenticationService.getAuthenticatedUser()).thenReturn(user);
        when(passwordEncoder.matches("current-password", "encoded-password")).thenReturn(true);
        when(teacherRepository.findByUser(user)).thenReturn(Optional.of(teacher));
        when(videoRepository.findByLessonModuleCourseTeacherId(78L)).thenReturn(List.of());

        accountService.deleteCurrentAccount(validDeletionRequest());

        verify(enrollmentRequestRepository).deleteAllByCourseTeacherId(78L);
        verify(exerciseAttemptRepository).deleteAllByExerciseLessonModuleCourseTeacherId(78L);
        verify(lessonProgressRepository).deleteAllByLessonModuleCourseTeacherId(78L);
        verify(videoRepository).findByLessonModuleCourseTeacherId(78L);
        verify(teacherRepository).delete(teacher);
        verify(userRepository).delete(user);
        verifyNoInteractions(studentRepository, studySessionRepository);
    }

    @Test
    void refusesToDeleteAccountsWithUnsupportedRoles() {
        User user = userWithRole("ADMIN");
        when(authenticationService.getAuthenticatedUser()).thenReturn(user);
        when(passwordEncoder.matches("current-password", "encoded-password")).thenReturn(true);

        assertThrows(
                AccessDeniedException.class,
                () -> accountService.deleteCurrentAccount(validDeletionRequest())
        );

        verifyNoInteractions(userRepository, studentRepository, teacherRepository);
    }

    @Test
    void refusesToDeleteAccountWhenPasswordDoesNotMatch() {
        User user = userWithRole("STUDENT");
        when(authenticationService.getAuthenticatedUser()).thenReturn(user);
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        assertThrows(
                ResponseStatusException.class,
                () -> accountService.deleteCurrentAccount(
                        new AccountDeletionRequest("wrong-password", "EXCLUIR MINHA CONTA")
                )
        );

        verifyNoInteractions(userRepository, studentRepository, teacherRepository);
    }

    @Test
    void refusesToDeleteAccountWhenConfirmationPhraseIsIncorrect() {
        User user = userWithRole("STUDENT");
        when(authenticationService.getAuthenticatedUser()).thenReturn(user);

        assertThrows(
                ResponseStatusException.class,
                () -> accountService.deleteCurrentAccount(
                        new AccountDeletionRequest("current-password", "EXCLUIR")
                )
        );

        verifyNoInteractions(passwordEncoder, userRepository, studentRepository, teacherRepository);
    }

    private User userWithRole(String roleName) {
        User user = new User();
        user.setRole(Roles.builder().name(roleName).build());
        user.setPassword("encoded-password");
        return user;
    }

    private AccountDeletionRequest validDeletionRequest() {
        return new AccountDeletionRequest("current-password", "EXCLUIR MINHA CONTA");
    }
}
