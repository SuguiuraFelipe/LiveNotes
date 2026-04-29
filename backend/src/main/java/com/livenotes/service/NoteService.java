package com.livenotes.service;

import com.livenotes.dto.*;
import com.livenotes.entity.Note;
import com.livenotes.entity.NoteHistory;
import com.livenotes.repository.NoteHistoryRepository;
import com.livenotes.repository.NoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NoteService {

    private final NoteRepository noteRepository;
    private final NoteHistoryRepository noteHistoryRepository;

    @Transactional
    public NoteDTO createNote() {
        Note note = Note.builder().content("").build();
        note = noteRepository.save(note);
        return toDTO(note);
    }

    public NoteDTO getNote(UUID id) {
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Note not found: " + id));
        return toDTO(note);
    }

    public List<NoteHistoryDTO> getHistory(UUID noteId) {
        return noteHistoryRepository.findByNoteIdOrderByChangedAtDesc(noteId)
                .stream()
                .map(this::toHistoryDTO)
                .toList();
    }

    @Transactional
    public NoteUpdateDTO updateNote(UUID noteId, EditMessageDTO message) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note not found: " + noteId));

        note.setContent(message.content());
        note.setSegmentsJson(message.segmentsJson());
        note = noteRepository.save(note);

        NoteHistory history = NoteHistory.builder()
                .noteId(noteId)
                .authorName(message.authorName())
                .contentSnapshot(message.segmentsJson() != null ? message.segmentsJson() : message.content())
                .build();
        noteHistoryRepository.save(history);

        return new NoteUpdateDTO(
                noteId,
                message.authorName(),
                note.getContent(),
                note.getSegmentsJson(),
                note.getUpdatedAt()
        );
    }

    public String getNoteContent(UUID noteId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note not found: " + noteId));
        return note.getContent() != null ? note.getContent() : "";
    }

    private NoteDTO toDTO(Note note) {
        return new NoteDTO(
                note.getId(),
                note.getTitle(),
                note.getContent(),
                note.getSegmentsJson(),
                note.getCreatedAt(),
                note.getUpdatedAt()
        );
    }

    private NoteHistoryDTO toHistoryDTO(NoteHistory h) {
        return new NoteHistoryDTO(
                h.getId(),
                h.getNoteId(),
                h.getAuthorName(),
                h.getContentSnapshot(),
                h.getChangedAt()
        );
    }
}
