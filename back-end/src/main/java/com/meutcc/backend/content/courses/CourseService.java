package com.meutcc.backend.content.courses;

import com.meutcc.backend.student.Student;
import com.meutcc.backend.student.StudentDTO;
import com.meutcc.backend.student.StudentRepository;
import com.meutcc.backend.user.security.AuthenticationService;
import com.meutcc.backend.user.security.SecurityService;
import com.meutcc.backend.teacher.Teacher;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final CourseMapper courseMapper;
    private final SecurityService securityService;
    private final AuthenticationService authenticationService;
    private final StudentRepository studentRepository;

    @Transactional(readOnly = true, propagation = Propagation.REQUIRED)
    public List<CourseDTO> findAllPublicCourses() {
        Student student = authenticationService.getAuthenticatedStudent();
        List<Course> listCourse = courseRepository.findAllPublicCoursesNotEnrolledByStudent(student.getId());
        return courseMapper.toDTOList(listCourse);
    }

    @Transactional
    public CourseDTO createCourse(@RequestBody CourseDTO courseDTO) {
        Teacher teacher = authenticationService.getAuthenticatedTeacher();
        Course course = courseMapper.toEntity(courseDTO, teacher);
        Course savedCourse = courseRepository.save(course);
        return courseMapper.toDTO(savedCourse);

    }

    @Transactional(readOnly = true)
    public List<CourseDTO> findAllTeacherCourses(String sortBy) {
        Teacher teacher = authenticationService.getAuthenticatedTeacher();

        Sort sort = switch (sortBy == null ? "updatedAt" : sortBy) {
            case "createdAt" -> Sort.by(Sort.Direction.DESC, "createdAt");
            case "alphabetical" -> Sort.by(Sort.Direction.ASC, "title");
            case "descending" -> Sort.by(Sort.Direction.DESC, "title");
            case "updatedAt" -> Sort.by(Sort.Direction.DESC, "updatedAt");
            default -> Sort.by(Sort.Direction.DESC, "updatedAt");
        };

        List<Course> coursesList = courseRepository.findByTeacherId(teacher.getId(), sort);

        if (coursesList == null || coursesList.isEmpty()) {
            throw new CourseException("Nenhuma curso encontrada.");
        }

        return courseMapper.toDTOList(coursesList);
    }

    @Transactional(readOnly = true)
    public CourseDTO getCourseById(Long courseId) throws CourseException {
        Course course = courseRepository.findById(courseId).orElseThrow(() -> new CourseException("Curso não encontrado"));

        try {
            // Tenta obter professor autenticado - se for um professor, valida se é dono
            authenticationService.getAuthenticatedTeacher();
            securityService.validateCourseOwner(courseId);
        } catch (Exception e) {
            // Se não for professor ou não for dono, verifica se o curso é público
            if (course.isPrivate()) {
                throw new CourseException("Acesso negado. Este curso é privado.");
            }
        }

        return courseMapper.toDTO(course);
    }

    @Transactional
    public CourseResponse updateCourse(Long id, CourseDTO dto) {
        authenticationService.getAuthenticatedTeacher();
        Course course = courseRepository.findById(id).orElseThrow(() -> new CourseException("Nenhum curso encontrada."));
        securityService.validateCourseOwner(id);

        courseMapper.updateEntity(course, dto);
        courseRepository.save(course);

        return new CourseResponse("Curso atualizado com sucesso!");
    }

    @Transactional
    public void deleteCourse(Long id) throws CourseException {
        authenticationService.getAuthenticatedTeacher();
        Course course = courseRepository.findById(id).orElseThrow(() -> new CourseException("Nenhum curso encontrada."));
        securityService.validateCourseOwner(id);
        courseRepository.delete(course);
    }

    @Transactional
    public List<StudentDTO> listStudentByCourses(Long id) {
        authenticationService.getAuthenticatedTeacher();
        securityService.validateCourseOwner(id);
        Course course = courseRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhum curso encontrada."));
        return course.getStudents().stream().map(student ->
                        new StudentDTO(
                                student.getId(),
                                student.getUser().getFullName(),
                                student.getUser().getEmail())
                )
                .toList();
    }

    @Transactional
    public CourseResponse enrollStudent(Long id, EnrollStudentRequest request) {
        authenticationService.getAuthenticatedTeacher();
        securityService.validateCourseOwner(id);

        Course course = courseRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhum curso encontrada.")
        );

        String email = request.studentEmail().trim().toLowerCase();
        Student student = studentRepository.findByUserEmail(email).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhum aluno encontrado.")
        );

        boolean alreadyEnrolled = student.getCourses().stream().anyMatch(studentCourse -> studentCourse.getId().equals(course.getId()));

        if (alreadyEnrolled) {
            return new CourseResponse("Aluno já está matriculado neste curso.");
        }

        student.getCourses().add(course);
        course.getStudents().add(student);
        studentRepository.save(student);

        return new CourseResponse("Aluno matriculado com sucesso!");
    }

    @Transactional
    public CourseResponse removeStudent(Long courseId, Long studentId) {
        authenticationService.getAuthenticatedTeacher();
        securityService.validateCourseOwner(courseId);

        Course course = courseRepository.findById(courseId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhum curso encontrada.")
        );

        Student student = studentRepository.findById(studentId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhum aluno encontrado.")
        );

        boolean removed = student.getCourses().removeIf(
                studentCourse -> studentCourse.getId().equals(course.getId())
        );

        if (!removed) {
            return new CourseResponse("Aluno não está matriculado neste curso.");
        }

        studentRepository.save(student);

        return new CourseResponse("Aluno removido com sucesso!");
    }

    @Transactional
    public List<CourseDTO> getEnrolledCourses() {
        Student student = authenticationService.getAuthenticatedStudent();
        List<Course> enrolledCourses = student.getCourses();

        return courseMapper.toDTOList(enrolledCourses);
    }
}
