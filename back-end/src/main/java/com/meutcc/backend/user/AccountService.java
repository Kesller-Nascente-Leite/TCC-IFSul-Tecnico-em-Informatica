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
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AccountService {

    private static final String DELETION_CONFIRMATION_PHRASE = "EXCLUIR MINHA CONTA";

    private final AuthenticationService authenticationService;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseEnrollmentRequestRepository enrollmentRequestRepository;
    private final ExerciseAttemptRepository exerciseAttemptRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final StudySessionRepository studySessionRepository;
    private final VideoRepository videoRepository;
    private final VideoService videoService;

    @Transactional
    public void deleteCurrentAccount(AccountDeletionRequest request) {
        User user = authenticationService.getAuthenticatedUser();

        if (!DELETION_CONFIRMATION_PHRASE.equals(request.confirmationPhrase())
                || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Senha ou frase de confirmação incorreta."
            );
        }

        Roles role = user.getRole();

        if (role == null || role.getName() == null) {
            throw new AccessDeniedException("Não é possível excluir esta conta.");
        }

        switch (role.getName()) {
            case "STUDENT" -> deleteStudentAccount(user);
            case "TEACHER" -> deleteTeacherAccount(user);
            default -> throw new AccessDeniedException("Não é possível excluir esta conta.");
        }

        userRepository.delete(user);
    }

    private void deleteStudentAccount(User user) {
        Student student = studentRepository.findByUserEmail(user.getEmail())
                .orElseThrow(() -> new IllegalStateException("Aluno não encontrado para a conta."));

        enrollmentRequestRepository.deleteAllByStudentId(student.getId());
        exerciseAttemptRepository.deleteAllByStudentId(user.getId());
        lessonProgressRepository.deleteAllByStudentId(student.getId());
        studySessionRepository.deleteAllByStudentId(student.getId());
        studentRepository.delete(student);
    }

    private void deleteTeacherAccount(User user) {
        Teacher teacher = teacherRepository.findByUser(user)
                .orElseThrow(() -> new IllegalStateException("Professor não encontrado para a conta."));

        enrollmentRequestRepository.deleteAllByCourseTeacherId(teacher.getId());
        exerciseAttemptRepository.deleteAllByExerciseLessonModuleCourseTeacherId(teacher.getId());
        lessonProgressRepository.deleteAllByLessonModuleCourseTeacherId(teacher.getId());
        videoRepository.findByLessonModuleCourseTeacherId(teacher.getId())
                .forEach(video -> videoService.deleteVideo(video.getId()));
        teacherRepository.delete(teacher);
    }
}
