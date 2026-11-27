package com.meutcc.backend.user;

import jakarta.validation.constraints.NotBlank;

public record AccountDeletionRequest(
        @NotBlank String password,
        @NotBlank String confirmationPhrase
) {
}
