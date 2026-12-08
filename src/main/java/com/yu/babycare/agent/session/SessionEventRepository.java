package com.yu.babycare.agent.session;

import java.time.Instant;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Repository
public class SessionEventRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public SessionEventRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public SessionEventResponse append(String sessionId, String type, Object payload) {
        long seq = nextSeq(sessionId);
        String json = objectMapper.writeValueAsString(payload);
        jdbcTemplate.update("""
                insert into session_event (session_id, seq, type, payload)
                values (?, ?, ?, ?)
                """, sessionId, seq, type, json);
        return new SessionEventResponse(seq, type, objectMapper.readTree(json), Instant.now());
    }

    public List<SessionEventResponse> findAll(String sessionId) {
        return find(sessionId, 0);
    }

    public List<SessionEventResponse> findAfter(String sessionId, long afterSeq) {
        return find(sessionId, afterSeq);
    }

    public long lastSeq(String sessionId) {
        Long value = jdbcTemplate.queryForObject(
                "select coalesce(max(seq), 0) from session_event where session_id = ?",
                Long.class,
                sessionId);
        return value == null ? 0 : value;
    }

    private List<SessionEventResponse> find(String sessionId, long afterSeq) {
        return jdbcTemplate.query("""
                select seq, type, payload, created_at
                from session_event
                where session_id = ? and seq > ?
                order by seq
                """, (rs, rowNum) -> {
            String payload = rs.getString("payload");
            JsonNode node = objectMapper.readTree(payload);
            return new SessionEventResponse(
                    rs.getLong("seq"),
                    rs.getString("type"),
                    node,
                    rs.getTimestamp("created_at").toInstant());
        }, sessionId, afterSeq);
    }

    private long nextSeq(String sessionId) {
        Long value = jdbcTemplate.queryForObject(
                "select coalesce(max(seq), 0) + 1 from session_event where session_id = ?",
                Long.class,
                sessionId);
        return value == null ? 1 : value;
    }
}
