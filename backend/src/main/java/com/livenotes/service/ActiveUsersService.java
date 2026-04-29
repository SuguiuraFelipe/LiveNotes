package com.livenotes.service;

import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ActiveUsersService {

    // sessionId → [noteId, username]
    private final Map<String, String[]> sessionMap = new ConcurrentHashMap<>();
    // noteId → Set<username>
    private final Map<String, Set<String>> noteUsers = new ConcurrentHashMap<>();

    public boolean tryRegister(String noteId, String username) {
        Set<String> users = noteUsers.computeIfAbsent(noteId, k -> ConcurrentHashMap.newKeySet());
        return users.add(username);
    }

    public void linkSession(String sessionId, String noteId, String username) {
        sessionMap.put(sessionId, new String[]{noteId, username});
    }

    public boolean isSessionLinked(String sessionId) {
        return sessionMap.containsKey(sessionId);
    }

    public Optional<String[]> unregisterSession(String sessionId) {
        String[] entry = sessionMap.remove(sessionId);
        if (entry != null) {
            Set<String> users = noteUsers.get(entry[0]);
            if (users != null) {
                users.remove(entry[1]);
                if (users.isEmpty()) noteUsers.remove(entry[0]);
            }
        }
        return Optional.ofNullable(entry);
    }

    public Set<String> getActiveUsers(String noteId) {
        return Collections.unmodifiableSet(
                noteUsers.getOrDefault(noteId, Collections.emptySet())
        );
    }
}
