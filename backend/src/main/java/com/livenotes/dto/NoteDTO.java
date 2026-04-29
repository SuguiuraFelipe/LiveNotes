package com.livenotes.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record NoteDTO(
        UUID id,
        String title,
        String content,
        String segmentsJson,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
