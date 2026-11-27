package com.meutcc.backend.user.auth.dto;


import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UserDTO(
        Long id,
        String fullName,

        @NotBlank(message = "Preencha o campo de Email")
        @Email(message = "Insira um formato de e-mail válido")
        String email,

        String role
) {
}
