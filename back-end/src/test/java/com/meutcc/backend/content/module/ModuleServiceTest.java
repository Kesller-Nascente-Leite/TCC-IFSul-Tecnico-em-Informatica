package com.meutcc.backend.content.module;

import com.meutcc.backend.content.courses.Course;
import com.meutcc.backend.student.StudentRepository;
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
class ModuleServiceTest {
    @Mock ModuleRepository moduleRepository;
    @Mock SecurityService securityService;
    @Mock ModuleMapper moduleMapper;
    @Mock StudentRepository studentRepository;
    @Mock AuthenticationService authenticationService;
    @InjectMocks ModuleService service;

    @Test
    void listsTeacherModulesInOrderByDefault() {
        Module module = new Module();
        ModuleDTO dto = new ModuleDTO(1L, "Fundamentos", "Conteúdo introdutório", 10L, 1, null, null);
        when(moduleRepository.findByCourseId(eq(10L), any(Sort.class))).thenReturn(List.of(module));
        when(moduleMapper.toDTOs(List.of(module))).thenReturn(List.of(dto));

        List<ModuleDTO> result = service.listByCoursesTeacher(10L);

        assertEquals(List.of(dto), result);
        verify(securityService).validateCourseOwner(10L);
        verify(moduleRepository).findByCourseId(eq(10L), argThat(sort -> sort.getOrderFor("orderIndex").isAscending()));
    }

    @Test
    void createsModuleWithNextOrderIndex() {
        Course course = new Course();
        course.setId(10L);
        ModuleDTO request = new ModuleDTO(null, "Novo módulo", "Descrição suficiente", 10L, 99, null, null);
        Module mapped = new Module();
        Module existing = new Module();
        existing.setOrderIndex(3);
        Module saved = new Module();
        ModuleDTO response = new ModuleDTO(4L, "Novo módulo", "Descrição suficiente", 10L, 4, null, null);

        when(securityService.getCourseIfOwner(10L)).thenReturn(course);
        when(moduleMapper.toEntity(request)).thenReturn(mapped);
        when(moduleRepository.findByCourseId(eq(10L), any(Sort.class))).thenReturn(List.of(existing));
        when(moduleRepository.save(mapped)).thenReturn(saved);
        when(moduleMapper.toDTO(saved)).thenReturn(response);

        assertEquals(response, service.create(request));
        assertSame(course, mapped.getCourse());
        assertEquals(4, mapped.getOrderIndex());
    }
}
