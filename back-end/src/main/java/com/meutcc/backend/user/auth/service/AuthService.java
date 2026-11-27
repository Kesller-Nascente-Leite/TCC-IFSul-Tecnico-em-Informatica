package com.meutcc.backend.user.auth.service;

import com.meutcc.backend.user.auth.dto.*;
import com.meutcc.backend.user.auth.mapper.UserMapper;
import com.meutcc.backend.common.exceptions.UserAlreadyExistException;
import com.meutcc.backend.common.security.RoleIds;
import com.meutcc.backend.user.role.RoleRepository;
import com.meutcc.backend.user.role.Roles;
import com.meutcc.backend.student.Student;
import com.meutcc.backend.student.StudentRepository;
import com.meutcc.backend.teacher.Teacher;
import com.meutcc.backend.teacher.TeacherRepository;
import com.meutcc.backend.user.User;
import com.meutcc.backend.user.UserException;
import com.meutcc.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final long ACCESS_TOKEN_EXPIRATION_SECONDS = 900L;
    private static final long REFRESH_TOKEN_EXPIRATION_SECONDS = 172800L;

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final UserMapper mapper;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    private final JwtDecoder jwtDecoder;

    private final JwtEncoder jwtEncoder;
    private final EmailVerificationService emailVerificationService;


    @Transactional
    public ApiResponse register(RegisterRequest dto) {

        validatedEmail(dto.email());
        String normalizedEmail = dto.email().trim().toLowerCase();
        User existingUser = userRepository.findByEmail(normalizedEmail).orElse(null);

        if (existingUser != null) {
            if (Boolean.TRUE.equals(existingUser.getEmailVerified())) {
                throw new UserAlreadyExistException("Email já cadastrado");
            }

            String verificationCode = emailVerificationService.generateCode();
            existingUser.setEmailVerificationCodeHash(passwordEncoder.encode(verificationCode));
            existingUser.setEmailVerificationExpiresAt(LocalDateTime.now().plusMinutes(10));
            userRepository.save(existingUser);
            emailVerificationService.sendVerificationCode(existingUser, verificationCode);
            return new ApiResponse(
                    "Já existe um cadastro pendente para este email. Um novo código de confirmação foi enviado."
            );
        }

        User user = mapper.toEntity(dto);
        user.setEmail(normalizedEmail);

        byte roleId = dto.role().equals("TEACHER") ? RoleIds.TEACHER : RoleIds.STUDENT;
        Roles selectedRole = roleRepository.findById(roleId)
            .orElseThrow(() -> new IllegalStateException("role não encontrado"));

        user.setPassword(passwordEncoder.encode(dto.password()));
        user.setRole(selectedRole);
        user.setEmailVerified(false);

        String verificationCode = emailVerificationService.generateCode();
        user.setEmailVerificationCodeHash(passwordEncoder.encode(verificationCode));
        user.setEmailVerificationExpiresAt(LocalDateTime.now().plusMinutes(10));

        User savedUser = userRepository.save(user);

        if (roleId == RoleIds.TEACHER) {
            Teacher teacher = Teacher.builder()
                .user(savedUser)
                .courses(new ArrayList<>())
                .build();
            teacherRepository.save(teacher);
        } else {
            Student student = Student.builder()
                .user(savedUser)
                .courses(new ArrayList<>())
                .build();
            studentRepository.save(student);
        }
        emailVerificationService.sendVerificationCode(savedUser, verificationCode);
        return new ApiResponse("Usuário cadastrado. Confira seu email para confirmar o código.");
    }

    @Transactional
    public LoginResponse login(LoginRequest dto) {

        User registeredUser = userRepository.findByEmail(dto.email())
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado"));
        if (Boolean.FALSE.equals(registeredUser.getEmailVerified())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Confirme seu email antes de entrar.");
        }

        authenticationManager.authenticate(
                //isso valida as crendenciais
                new UsernamePasswordAuthenticationToken(dto.email(), dto.password())
        );
        User user = registeredUser;

        String accessToken = jwtService.generateTokenForUser(user, ACCESS_TOKEN_EXPIRATION_SECONDS);
        String refreshToken = jwtService.generateTokenForUser(user, REFRESH_TOKEN_EXPIRATION_SECONDS);
        UserDTO userDTO = new UserDTO(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().getName()
        );

        return new LoginResponse(
                accessToken,
                refreshToken,
                userDTO,
                "Login realizado com sucesso"

        );
    }

    @Transactional
    public ApiResponse verifyEmail(VerifyEmailRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cadastro não encontrado."));

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return new ApiResponse("Email já confirmado.");
        }
        if (user.getEmailVerificationExpiresAt() == null
                || user.getEmailVerificationExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Código expirado. Solicite um novo código.");
        }
        if (user.getEmailVerificationCodeHash() == null
                || !passwordEncoder.matches(request.code(), user.getEmailVerificationCodeHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código de confirmação inválido.");
        }

        user.setEmailVerified(true);
        user.setEmailVerificationCodeHash(null);
        user.setEmailVerificationExpiresAt(null);
        userRepository.save(user);
        return new ApiResponse("Email confirmado com sucesso. Você já pode entrar.");
    }

    @Transactional
    public ApiResponse resendVerification(ResendVerificationRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cadastro não encontrado."));
        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return new ApiResponse("Email já confirmado.");
        }

        String verificationCode = emailVerificationService.generateCode();
        user.setEmailVerificationCodeHash(passwordEncoder.encode(verificationCode));
        user.setEmailVerificationExpiresAt(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);
        emailVerificationService.sendVerificationCode(user, verificationCode);
        return new ApiResponse("Novo código enviado para seu email.");
    }

    @Transactional
    public ApiResponse requestPasswordReset(RequestPasswordResetRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cadastro não encontrado."));

        String resetCode = emailVerificationService.generateCode();
        user.setPasswordResetCodeHash(passwordEncoder.encode(resetCode));
        user.setPasswordResetExpiresAt(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);
        emailVerificationService.sendPasswordResetCode(user, resetCode);
        return new ApiResponse("Código para atualizar a senha enviado para seu email.");
    }

    @Transactional
    public ApiResponse resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cadastro não encontrado."));

        if (user.getPasswordResetExpiresAt() == null
                || user.getPasswordResetExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Código expirado. Solicite um novo código.");
        }
        if (user.getPasswordResetCodeHash() == null
                || !passwordEncoder.matches(request.code(), user.getPasswordResetCodeHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código de atualização inválido.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordResetCodeHash(null);
        user.setPasswordResetExpiresAt(null);
        userRepository.save(user);
        return new ApiResponse("Senha atualizada com sucesso. Você já pode entrar.");
    }

    @Transactional
    public LoginResponse refreshToken(String refreshToken) {
        
        Jwt decoderToken = jwtDecoder.decode(refreshToken);
        String username = decoderToken.getSubject();
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UserException("Usuário não está ativo"));

        String newAccessToken = jwtService.generateTokenForUser(user, ACCESS_TOKEN_EXPIRATION_SECONDS);
        String newRefreshToken = jwtService.generateTokenForUser(user, REFRESH_TOKEN_EXPIRATION_SECONDS);

        return new LoginResponse(newAccessToken, newRefreshToken, null, null);
    }

    @Transactional
    public ResponseEntity<Map<String, String>> validate(JwtAuthenticationToken authentication) {
        Jwt token = authentication.getToken();
        String email = token.getSubject();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserException("Token valido, mas usuario nao encontrado"));

        Map<String, String> response = new LinkedHashMap<>();
        response.put("valid", "true");
        response.put("userId", String.valueOf(user.getId()));
        response.put("email", user.getEmail());
        response.put("fullName", user.getFullName());
        response.put("role", user.getRole().getName());
        response.put("expiresAt", token.getExpiresAt() == null ? "" : token.getExpiresAt().toString());

        return ResponseEntity.ok(response);
    }

    private void validatedEmail(String dataEmail) {
        if (dataEmail == null || dataEmail.isBlank()) {
            throw new UserException("Email não pode estar vazio");
        }
        int atIndex = dataEmail.indexOf("@");
        int lastDotIndex = dataEmail.lastIndexOf(".");
        if (atIndex < 1 || lastDotIndex <= atIndex + 1 || lastDotIndex == dataEmail.length() - 1) {
            throw new UserException("Email inválido.");
        }
    }

}
