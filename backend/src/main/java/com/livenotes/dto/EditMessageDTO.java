package com.livenotes.dto;

public record EditMessageDTO(
        String authorName,
        String content,
        String segmentsJson
) {}
