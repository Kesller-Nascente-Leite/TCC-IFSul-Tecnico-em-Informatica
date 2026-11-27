package com.meutcc.backend.content.courses;

import com.meutcc.backend.student.Student;
import com.meutcc.backend.user.security.AuthenticationService;
import com.meutcc.backend.user.security.SecurityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseEnrollmentRequestService {
    private final CourseEnrollmentRequestRepository requestRepository;
    private final CourseRepository courseRepository;
    private final AuthenticationService authenticationService;
    private final SecurityService securityService;

    @Transactional
    public CourseEnrollmentRequestDTO requestEnrollment(Long courseId) {
        Student student = authenticationService.getAuthenticatedStudent();
        Course course = getCourse(courseId);

        if (student.getCourses().stream().anyMatch(enrolled -> enrolled.getId().equals(courseId))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Aluno ja esta matriculado neste curso.");
        }

        CourseEnrollmentRequest request = requestRepository.findByCourseIdAndStudentId(courseId, student.getId())
                .orElseGet(() -> new CourseEnrollmentRequest(course, student));
        request.setStatus(EnrollmentRequestStatus.PENDING);
        return CourseEnrollmentRequestDTO.from(requestRepository.save(request));
    }

    @Transactional(readOnly = true)
    public List<CourseEnrollmentRequestDTO> listPending(Long courseId) {
        authenticationService.getAuthenticatedTeacher();
        securityService.validateCourseOwner(courseId);
        return requestRepository.findByCourseIdAndStatus(courseId, EnrollmentRequestStatus.PENDING)
                .stream().map(CourseEnrollmentRequestDTO::from).toList();
    }

    @Transactional(readOnly = true)
    public List<CourseEnrollmentRequestDTO> listForTeacher() {
        var teacher = authenticationService.getAuthenticatedTeacher();
        return requestRepository.findByCourseTeacherIdOrderByCreatedAtDesc(teacher.getId())
                .stream().map(CourseEnrollmentRequestDTO::from).toList();
    }

    @Transactional
    public CourseEnrollmentRequestDTO approve(Long requestId) {
        CourseEnrollmentRequest request = getRequestForTeacher(requestId);
        Student student = request.getStudent();
        Course course = request.getCourse();

        if (student.getCourses().stream().noneMatch(enrolled -> enrolled.getId().equals(course.getId()))) {
            student.getCourses().add(course);
            course.getStudents().add(student);
        }
        request.setStatus(EnrollmentRequestStatus.APPROVED);
        return CourseEnrollmentRequestDTO.from(requestRepository.save(request));
    }

    @Transactional
    public CourseEnrollmentRequestDTO reject(Long requestId) {
        CourseEnrollmentRequest request = getRequestForTeacher(requestId);
        request.setStatus(EnrollmentRequestStatus.REJECTED);
        return CourseEnrollmentRequestDTO.from(requestRepository.save(request));
    }

    private CourseEnrollmentRequest getRequestForTeacher(Long requestId) {
        authenticationService.getAuthenticatedTeacher();
        CourseEnrollmentRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitacao nao encontrada."));
        securityService.validateCourseOwner(request.getCourse().getId());
        return request;
    }

    private Course getCourse(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Curso nao encontrado."));
    }
}