package com.meutcc.backend.content.module;

import com.meutcc.backend.content.courses.Course;
import com.meutcc.backend.student.StudentRepository;
import com.meutcc.backend.user.security.AuthenticationService;
import com.meutcc.backend.user.security.SecurityService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ModuleService {

    private final ModuleRepository moduleRepository;
    private final SecurityService securityService;
    private final ModuleMapper moduleMapper;
    private final StudentRepository studentRepository;
    private final AuthenticationService authenticationService;

    @Transactional(readOnly = true)
    public List<ModuleDTO> listByCoursesTeacher(Long courseId) {
        return listByCoursesTeacher(courseId, null);
    }

    @Transactional(readOnly = true)
    public List<ModuleDTO> listByCoursesTeacher(Long courseId, String sortBy) {
        securityService.validateCourseOwner(courseId);

        Sort sort;
        if (sortBy == null) {
            sort = Sort.by(Sort.Direction.ASC, "orderIndex");
        } else {
            sort = switch (sortBy) {
                case "createdAt" -> Sort.by(Sort.Direction.DESC, "createdAt");
                case "updatedAt" -> Sort.by(Sort.Direction.DESC, "updatedAt");
                case "alphabetical" -> Sort.by(Sort.Direction.ASC, "title");
                case "descending" -> Sort.by(Sort.Direction.DESC, "orderIndex");
                default -> Sort.by(Sort.Direction.ASC, "orderIndex");
            };
        }

        List<Module> modules = moduleRepository.findByCourseId(courseId, sort);
        return moduleMapper.toDTOs(modules);
    }

    @Transactional(readOnly = true)
    public ModuleDTO getModuleByIdTeacher(Long id) {
        Module module = securityService.getModuleIfOwner(id);
        return moduleMapper.toDTO(module);
    }

    @Transactional
    public ModuleDTO create(ModuleDTO dto) {
        Course course = securityService.getCourseIfOwner(dto.courseId());

        Module module = moduleMapper.toEntity(dto);
        module.setCourse(course);

        // calculate next orderIndex for the course
        Integer nextIndex = 1;
        List<Module> existing = moduleRepository.findByCourseId(course.getId(), org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "orderIndex"));
        if (existing != null && !existing.isEmpty() && existing.getFirst().getOrderIndex() != null) {
            nextIndex = existing.getFirst().getOrderIndex() + 1;
        }

        module.setOrderIndex(nextIndex);

        Module savedModule = moduleRepository.save(module);

        return moduleMapper.toDTO(savedModule);
    }

    @Transactional
    public ModuleDTO update(Long id, ModuleDTO dto) {
        Module module = securityService.getModuleIfOwner(id);
        moduleMapper.updateEntityFromDTO(dto, module);
        Module updateModule = moduleRepository.save(module);

        return moduleMapper.toDTO(updateModule);

    }

    @Transactional
    public void delete(Long id) {
        Module module = securityService.getModuleIfOwner(id);
        Long courseId = module.getCourse().getId();
        moduleRepository.delete(module);

        // Recalculate orderIndex for remaining modules of the course
        List<Module> modules = moduleRepository.findByCourseId(courseId, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "orderIndex"));
        int idx = 1;
        for (Module m : modules) {
            m.setOrderIndex(idx++);
        }
        moduleRepository.saveAll(modules);
    }

    public List<ModuleDTO> listByCoursesStudent(Long courseId) {
        authenticationService.getAuthenticatedStudent();
        securityService.validateStudentEnrollment(courseId);
        return listByCoursesStudent(courseId, null);
    }

    @Transactional(readOnly = true)
    public List<ModuleDTO> listByCoursesStudent(Long courseId, String sortBy) {
        authenticationService.getAuthenticatedStudent();
        securityService.validateStudentEnrollment(courseId);

        org.springframework.data.domain.Sort sort;
        if (sortBy == null) {
            sort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "orderIndex");
        } else {
            sort = switch (sortBy) {
                case "createdAt" -> org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt");
                case "updatedAt" -> org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "updatedAt");
                case "alphabetical" -> org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "title");
                case "descending" -> org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "orderIndex");
                default -> org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "orderIndex");
            };
        }

        List<Module> modules = moduleRepository.findByCourseId(courseId, sort);
        return moduleMapper.toDTOs(modules);

    }
}
