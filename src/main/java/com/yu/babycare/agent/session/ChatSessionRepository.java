package com.yu.babycare.agent.session;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ChatSessionRepository {

    private final JdbcTemplate jdbcTemplate;

    public ChatSessionRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void insert(String id, String storeId, String guideId, String customerId, String phase) {
        jdbcTemplate.update("""
                insert into chat_session (id, store_id, guide_id, customer_id, phase)
                values (?, ?, ?, ?, ?)
                """, id, storeId, guideId, customerId, phase);
    }

    public Optional<ChatSessionRow> findById(String id) {
        List<ChatSessionRow> rows = jdbcTemplate.query("""
                select id, store_id, guide_id, customer_id, phase
                from chat_session
                where id = ?
                """, (rs, rowNum) -> new ChatSessionRow(
                rs.getString("id"),
                rs.getString("store_id"),
                rs.getString("guide_id"),
                rs.getString("customer_id"),
                rs.getString("phase")), id);
        return rows.stream().findFirst();
    }

    public void updatePhase(String id, String phase) {
        jdbcTemplate.update("update chat_session set phase = ?, updated_at = now() where id = ?", phase, id);
    }

    public record ChatSessionRow(String id, String storeId, String guideId, String customerId, String phase) {
    }
}
