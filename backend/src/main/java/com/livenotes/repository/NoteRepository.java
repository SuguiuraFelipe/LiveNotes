package com.livenotes.repository;

import com.livenotes.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface NoteRepository extends JpaRepository<Note, UUID> {
}
