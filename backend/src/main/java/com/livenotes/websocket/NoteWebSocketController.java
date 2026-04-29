package com.livenotes.websocket;

import com.livenotes.dto.EditMessageDTO;
import com.livenotes.dto.JoinNoteDTO;
import com.livenotes.dto.NoteUpdateDTO;
import com.livenotes.service.ActiveUsersService;
import com.livenotes.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.UUID;

@Controller
@RequiredArgsConstructor
public class NoteWebSocketController {

    private final NoteService noteService;
    private final ActiveUsersService activeUsersService;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Called by the client immediately after WS connect.
     * Links the STOMP session to the username so disconnect events can free the name.
     */
    @MessageMapping("/notes/{noteId}/hello")
    public void helloNote(
            @DestinationVariable UUID noteId,
            JoinNoteDTO join,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        String sessionId = headerAccessor.getSessionId();
        if (sessionId != null) {
            activeUsersService.linkSession(sessionId, noteId.toString(), join.name());
        }
    }

    @MessageMapping("/notes/{noteId}/edit")
    public void editNote(
            @DestinationVariable UUID noteId,
            EditMessageDTO message,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        String sessionId = headerAccessor.getSessionId();
        if (sessionId != null) {
            activeUsersService.linkSession(sessionId, noteId.toString(), message.authorName());
        }

        NoteUpdateDTO update = noteService.updateNote(noteId, message);
        messagingTemplate.convertAndSend("/topic/notes/" + noteId, update);
    }
}
