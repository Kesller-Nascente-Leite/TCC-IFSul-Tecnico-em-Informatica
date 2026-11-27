package com.meutcc.backend.student;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record StudentDTO(
        Long id,

        @NotBlank
        String fullName,

        @NotBlank(message = "Usuário Inexistente")
        @Email(message = "Email inválido")
        String email
) {
}
