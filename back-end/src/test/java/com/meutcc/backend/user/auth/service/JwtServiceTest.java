package com.meutcc.backend.user.auth.service;

import com.meutcc.backend.user.User;
import com.meutcc.backend.user.role.Roles;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JwtServiceTest {
    @Mock JwtEncoder jwtEncoder;
    @InjectMocks JwtService service;

    @Test
    void createsTokenWithUserClaimsAndRequestedExpiration() {
        User user = new User();
        user.setId(7L);
        user.setEmail("teacher@example.com");
        user.setFullName("Teacher");
        Roles role = new Roles();
        role.setName("TEACHER");
        user.setRole(role);
        Jwt encoded = mock(Jwt.class);
        when(encoded.getTokenValue()).thenReturn("token-value");
        when(jwtEncoder.encode(any(JwtEncoderParameters.class))).thenReturn(encoded);

        String token = service.generateTokenForUser(user, 900L);

        assertEquals("token-value", token);
        ArgumentCaptor<JwtEncoderParameters> captor = ArgumentCaptor.forClass(JwtEncoderParameters.class);
        verify(jwtEncoder).encode(captor.capture());
        var claims = captor.getValue().getClaims();
        assertEquals("teacher@example.com", claims.getSubject());
        assertEquals(7L, ((Number) claims.getClaim("userId")).longValue());
        assertEquals("TEACHER", claims.getClaim("role"));
        assertTrue(claims.getExpiresAt().isAfter(Instant.now().plusSeconds(890)));
    }
}
