package com.meutcc.backend.content.courses;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record EnrollStudentRequest(
        @NotBlank(message = "Digite o email do estudante")
        @Email(message = "Email inválido")
        String studentEmail
) {
}
