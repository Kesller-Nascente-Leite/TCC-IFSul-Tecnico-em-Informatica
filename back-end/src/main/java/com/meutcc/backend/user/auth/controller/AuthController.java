package com.meutcc.backend.user.auth.controller;

import com.meutcc.backend.user.auth.dto.LoginResponse;
import com.meutcc.backend.user.auth.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @GetMapping("/validate")
    public ResponseEntity<Map<String, String>> validate(JwtAuthenticationToken authentication) {
        return authService.validate(authentication);
    }

    @PostMapping("/refresh")
    public LoginResponse refresh(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");
        return authService.refreshToken(refreshToken);

    }
}
