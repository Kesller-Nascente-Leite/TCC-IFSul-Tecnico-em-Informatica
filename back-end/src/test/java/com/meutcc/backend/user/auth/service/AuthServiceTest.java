package com.meutcc.backend.user.auth.service;

import com.meutcc.backend.student.StudentRepository;
import com.meutcc.backend.teacher.TeacherRepository;
import com.meutcc.backend.user.User;
import com.meutcc.backend.user.UserRepository;
import com.meutcc.backend.user.auth.dto.LoginRequest;
import com.meutcc.backend.user.auth.dto.LoginResponse;
import com.meutcc.backend.user.auth.dto.RegisterRequest;
import com.meutcc.backend.user.auth.mapper.UserMapper;
import com.meutcc.backend.user.role.RoleRepository;
import com.meutcc.backend.user.role.Roles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock RoleRepository roleRepository;
    @Mock UserRepository userRepository;
    @Mock UserMapper mapper;
    @Mock StudentRepository studentRepository;
    @Mock TeacherRepository teacherRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock EmailVerificationService emailVerificationService;
    @Mock AuthenticationManager authenticationManager;
    @Mock JwtService jwtService;
    @Mock JwtDecoder jwtDecoder;
    @Mock JwtEncoder jwtEncoder;
    @InjectMocks AuthService service;

    @Test
    void loginUsesShortAccessTokenAndLongRefreshToken() {
        User user = user("teacher@example.com", "Teacher", "TEACHER");
        when(userRepository.findByEmail("teacher@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateTokenForUser(user, 900L)).thenReturn("access");
        when(jwtService.generateTokenForUser(user, 172800L)).thenReturn("refresh");

        LoginResponse response = service.login(new LoginRequest("teacher@example.com", "password"));

        assertEquals("access", response.accessToken());
        assertEquals("refresh", response.refreshToken());
        verify(authenticationManager).authenticate(any());
        verify(jwtService).generateTokenForUser(user, 900L);
        verify(jwtService).generateTokenForUser(user, 172800L);
    }

    @Test
    void refreshIssuesBothTokensWithExpectedDurations() {
        User user = user("teacher@example.com", "Teacher", "TEACHER");
        Jwt refreshJwt = mock(Jwt.class);
        when(refreshJwt.getSubject()).thenReturn("teacher@example.com");
        when(jwtDecoder.decode("old-refresh")).thenReturn(refreshJwt);
        when(userRepository.findByEmail("teacher@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateTokenForUser(user, 900L)).thenReturn("new-access");
        when(jwtService.generateTokenForUser(user, 172800L)).thenReturn("new-refresh");

        LoginResponse response = service.refreshToken("old-refresh");

        assertEquals("new-access", response.accessToken());
        assertEquals("new-refresh", response.refreshToken());
        verify(jwtDecoder).decode("old-refresh");
        verify(jwtService).generateTokenForUser(user, 900L);
        verify(jwtService).generateTokenForUser(user, 172800L);
    }

    @Test
    void registerResendsVerificationForExistingUnverifiedUser() {
        User existingUser = user("student@example.com", "Existing Student", "STUDENT");
        existingUser.setEmailVerified(false);
        when(userRepository.findByEmail("student@example.com"))
                .thenReturn(Optional.of(existingUser));
        when(emailVerificationService.generateCode()).thenReturn("123456");
        when(passwordEncoder.encode("123456")).thenReturn("hashed-code");
        when(userRepository.save(existingUser)).thenReturn(existingUser);

        var response = service.register(new RegisterRequest(
                "New Name",
                " Student@Example.com ",
                "new-password",
                "TEACHER"
        ));

        assertTrue(response.message().contains("cadastro pendente"));
        assertEquals("hashed-code", existingUser.getEmailVerificationCodeHash());
        assertNotNull(existingUser.getEmailVerificationExpiresAt());
        verify(userRepository).save(existingUser);
        verify(emailVerificationService).sendVerificationCode(existingUser, "123456");
        verifyNoInteractions(mapper, studentRepository, teacherRepository, roleRepository);
    }

    private User user(String email, String fullName, String roleName) {
        User user = new User();
        user.setId(1L);
        user.setEmail(email);
        user.setFullName(fullName);
        Roles role = new Roles();
        role.setName(roleName);
        user.setRole(role);
        return user;
    }
}
