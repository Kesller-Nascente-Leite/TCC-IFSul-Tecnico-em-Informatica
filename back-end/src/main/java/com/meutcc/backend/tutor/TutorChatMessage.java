package com.meutcc.backend.tutor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TutorChatMessage(
        @NotNull TutorMessageRole role,
        @NotBlank @Size(max = 8000) String content
) {
}
