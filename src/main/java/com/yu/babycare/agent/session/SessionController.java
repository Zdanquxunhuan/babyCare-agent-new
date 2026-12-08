package com.yu.babycare.agent.session;

import java.io.IOException;
import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService sessionService;
    private final SseSessionRegistry registry;

    public SessionController(SessionService sessionService, SseSessionRegistry registry) {
        this.sessionService = sessionService;
        this.registry = registry;
    }

    @PostMapping
    public SessionSnapshotResponse create(@RequestBody CreateSessionRequest request) {
        return sessionService.create(request);
    }

    @GetMapping("/{id}")
    public SessionSnapshotResponse snapshot(@PathVariable String id) {
        return sessionService.snapshot(id);
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<SessionMessageResponse> message(
            @PathVariable String id,
            @RequestBody SendMessageRequest request) {
        return ResponseEntity.accepted().body(sessionService.send(id, request));
    }

    @GetMapping(path = "/{id}/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter events(
            @PathVariable String id,
            @RequestHeader(value = "Last-Event-ID", required = false) String lastEventId) throws IOException {
        SessionSnapshotResponse snapshot = sessionService.snapshot(id);
        long after = parseLastEventId(lastEventId);
        SseEmitter emitter = new SseEmitter(0L);

        List<SessionEventResponse> replay = snapshot.events().stream()
                .filter(event -> event.seq() > after)
                .toList();

        for (SessionEventResponse event : replay) {
            emitter.send(SseEmitter.event()
                    .id(String.valueOf(event.seq()))
                    .name(event.type())
                    .data(event.payload().toString(), MediaType.APPLICATION_JSON));
        }

        registry.register(id, emitter);
        return emitter;
    }

    private static long parseLastEventId(String value) {
        if (value == null || value.isBlank()) {
            return 0;
        }
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException exception) {
            return 0;
        }
    }
}
