package com.meutcc.backend.user.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

//responsavel por transporta dados entre camadas
// esse recebe a requisição e envia para o controller
public record RegisterRequest(
        @NotNull(message = "O nome precisa ser preenchido")
        String fullName,
        @NotNull(message = "O E-mail precisa ser preenchido")
        @Email(message = "Insira um formato de e-mail válido")
        String email,
        @NotNull(message = "A senha precisa ser preenchida")
        String password,
        @NotBlank(message = "O perfil precisa ser informado")
        @Pattern(regexp = "TEACHER|STUDENT", message = "O perfil deve ser TEACHER ou STUDENT")
        String role) {
}
