package com.livenotes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record JoinNoteDTO(
        @NotBlank @Size(min = 1, max = 50)
        String name
) {}
