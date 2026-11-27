package com.meutcc.backend.tutor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.Valid;

import java.util.List;

public record TutorRequest(
        @NotBlank(message = "A mensagem nao pode estar vazia")
        @Size(max = 4000, message = "A mensagem deve ter no maximo 4000 caracteres")
        String message,
        @Size(max = 8, message = "O contexto pode conter no maximo 8 mensagens")
        List<@NotNull @Valid TutorChatMessage> history
) {
    public TutorRequest {
        history = history == null ? List.of() : history;
    }
}
