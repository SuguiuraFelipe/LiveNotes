package com.livenotes.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record NoteHistoryDTO(
        Long id,
        UUID noteId,
        String authorName,
        String contentSnapshot,
        LocalDateTime changedAt
) {}
