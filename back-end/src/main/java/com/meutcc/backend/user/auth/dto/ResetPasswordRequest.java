package com.meutcc.backend.user.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank @Email String email,
        @NotBlank @Pattern(regexp = "\\d{5,6}", message = "O codigo deve ter 5 ou 6 digitos") String code,
        @NotBlank @Size(min = 8, message = "A nova senha deve ter pelo menos 8 caracteres") String newPassword
) {
}