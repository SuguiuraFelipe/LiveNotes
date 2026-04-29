package com.livenotes.controller;

import com.livenotes.dto.JoinNoteDTO;
import com.livenotes.dto.NoteDTO;
import com.livenotes.dto.NoteHistoryDTO;
import com.livenotes.service.ActiveUsersService;
import com.livenotes.service.NoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NoteController {

    private final NoteService noteService;
    private final ActiveUsersService activeUsersService;
    private final SimpMessagingTemplate messagingTemplate;

    @PostMapping
    public ResponseEntity<NoteDTO> createNote() {
        return ResponseEntity.ok(noteService.createNote());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NoteDTO> getNote(@PathVariable UUID id) {
        return ResponseEntity.ok(noteService.getNote(id));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<NoteHistoryDTO>> getHistory(@PathVariable UUID id) {
        return ResponseEntity.ok(noteService.getHistory(id));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadNote(@PathVariable UUID id) {
        String content = noteService.getNoteContent(id);
        byte[] bytes = content.getBytes();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "note-" + id + ".txt");

        return ResponseEntity.ok().headers(headers).body(bytes);
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinNote(@PathVariable UUID id, @RequestBody @Valid JoinNoteDTO dto) {
        boolean ok = activeUsersService.tryRegister(id.toString(), dto.name());
        if (!ok) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Name '" + dto.name() + "' is already in use"));
        }
        messagingTemplate.convertAndSend(
                "/topic/notes/" + id + "/users",
                activeUsersService.getActiveUsers(id.toString())
        );
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/users")
    public ResponseEntity<Set<String>> getActiveUsers(@PathVariable UUID id) {
        return ResponseEntity.ok(activeUsersService.getActiveUsers(id.toString()));
    }
}
