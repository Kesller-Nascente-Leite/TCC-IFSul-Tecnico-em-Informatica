package com.meutcc.backend.user.security;

import com.meutcc.backend.content.courses.CourseException;
import com.meutcc.backend.content.lesson.LessonRepository;
import com.meutcc.backend.content.courses.Course;
import com.meutcc.backend.content.courses.CourseRepository;
import com.meutcc.backend.content.module.Module;
import com.meutcc.backend.content.module.ModuleRepository;
import com.meutcc.backend.student.Student;
import com.meutcc.backend.teacher.Teacher;
import com.meutcc.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.awt.*;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class SecurityService {

    private final ModuleRepository moduleRepository;
    private final AuthenticationService authenticationService;
    private final CourseRepository courseRepository;

    public void validateCourseOwner(Long id) throws AccessDeniedException {
        Teacher teacher = authenticationService.getAuthenticatedTeacher();
        Course course = courseRepository.findById(id).orElseThrow(
                () -> new CourseException("Nenhum curso encontrado.")
        );
        if (!course.getTeacher().getId().equals(teacher.getId())) {
            throw new AccessDeniedException("Você não tem permissão para acessar este curso.");
        }
    }

    public Course getCourseIfOwner(Long courseId) {
        Teacher teacher = authenticationService.getAuthenticatedTeacher();

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Curso não encontrado"));

        if (!course.getTeacher().getId().equals(teacher.getId())) {
            throw new AccessDeniedException("Você não tem permissão para acessar este curso.");
        }

        return course;
    }

    public Module getModuleIfOwner(Long moduleId) {
        Teacher teacher = authenticationService.getAuthenticatedTeacher();

        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo não encontrado"));

        if (!module.getCourse().getTeacher().getId().equals(teacher.getId())) {
            throw new AccessDeniedException("Você não tem permissão para acessar este módulo.");
        }

        return module;
    }

    public void validateStudentEnrollment(Long courseId) {

        Student student = authenticationService.getAuthenticatedStudent();

        boolean enrolled = courseRepository.existsByIdAndStudentsId(courseId, student.getId());

        if (!enrolled) {
            throw new AccessDeniedException("Você não é inscrito nesse curso.");
        }
    }

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não autenticado.");
        }

        boolean isTeacher = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER"));

        if (isTeacher) {
            return authenticationService.getAuthenticatedTeacher().getUser();
        }

        return authenticationService.getAuthenticatedStudent().getUser();
    }

    public void validateAttachmentDownloadAccess(Long courseId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não autenticado.");
        }

        boolean isTeacher = authentication.getAuthorities().stream()
                .anyMatch(a -> Objects.equals(a.getAuthority(), "TEACHER"));

        if (isTeacher) {
            validateCourseOwner(courseId);
            return;
        }

        boolean isStudent = authentication.getAuthorities().stream()
                .anyMatch(a -> Objects.equals(a.getAuthority(), "STUDENT"));

        if (isStudent) {
            validateStudentEnrollment(courseId);
            return;
        }

        throw new AccessDeniedException("Você não tem permissão para baixar este anexo.");
    }
}