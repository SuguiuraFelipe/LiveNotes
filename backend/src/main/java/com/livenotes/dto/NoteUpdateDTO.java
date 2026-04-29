package com.livenotes.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record NoteUpdateDTO(
        UUID noteId,
        String authorName,
        String content,
        String segmentsJson,
        LocalDateTime updatedAt
) {}
