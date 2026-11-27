package com.meutcc.backend.user.auth.controller;

import com.meutcc.backend.user.auth.dto.ApiResponse;
import com.meutcc.backend.user.auth.dto.RegisterRequest;
import com.meutcc.backend.user.auth.dto.ResendVerificationRequest;
import com.meutcc.backend.user.auth.dto.VerifyEmailRequest;
import com.meutcc.backend.user.auth.dto.RequestPasswordResetRequest;
import com.meutcc.backend.user.auth.dto.ResetPasswordRequest;
import com.meutcc.backend.user.auth.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class RegisterController {

    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ApiResponse> register(@RequestBody @Valid RegisterRequest data) {
        ApiResponse response = authService.register(data);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/verify-email")
    public ApiResponse verifyEmail(@RequestBody @Valid VerifyEmailRequest request) {
        return authService.verifyEmail(request);
    }

    @PostMapping("/resend-verification")
    public ApiResponse resendVerification(@RequestBody @Valid ResendVerificationRequest request) {
        return authService.resendVerification(request);
    }

    @PostMapping("/request-password-reset")
    public ApiResponse requestPasswordReset(@RequestBody @Valid RequestPasswordResetRequest request) {
        return authService.requestPasswordReset(request);
    }

    @PostMapping("/reset-password")
    public ApiResponse resetPassword(@RequestBody @Valid ResetPasswordRequest request) {
        return authService.resetPassword(request);
    }
}
