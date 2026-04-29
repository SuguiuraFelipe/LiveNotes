package com.livenotes.repository;

import com.livenotes.entity.NoteHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface NoteHistoryRepository extends JpaRepository<NoteHistory, Long> {
    List<NoteHistory> findByNoteIdOrderByChangedAtDesc(UUID noteId);
}
