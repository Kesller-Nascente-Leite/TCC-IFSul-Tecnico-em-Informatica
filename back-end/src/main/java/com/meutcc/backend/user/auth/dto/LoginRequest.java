package com.meutcc.backend.user.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;

public record LoginRequest(
        @NotNull(message = "E-mail precisa ser preenchido")
        @Email(message = "Insira um formato de e-mail válido")
        String email,
        @NotNull(message = "Senha precisa ser preenchida")
        String password) {
}
