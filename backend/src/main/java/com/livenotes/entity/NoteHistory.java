package com.livenotes.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "note_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoteHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private UUID noteId;

    private String authorName;

    @Column(columnDefinition = "TEXT")
    private String contentSnapshot;

    private LocalDateTime changedAt;

    @PrePersist
    public void prePersist() {
        changedAt = LocalDateTime.now();
    }
}
