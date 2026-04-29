package com.livenotes.websocket;

import com.livenotes.service.ActiveUsersService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
@RequiredArgsConstructor
public class WebSocketEventListener {

    private final ActiveUsersService activeUsersService;
    private final SimpMessagingTemplate messagingTemplate;

    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        String sessionId = event.getSessionId();
        activeUsersService.unregisterSession(sessionId).ifPresent(entry -> {
            String noteId = entry[0];
            messagingTemplate.convertAndSend(
                    "/topic/notes/" + noteId + "/users",
                    activeUsersService.getActiveUsers(noteId)
            );
        });
    }
}
