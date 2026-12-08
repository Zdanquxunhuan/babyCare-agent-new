package com.yu.babycare.agent.followup;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FollowupService {

    private static final String SELECT = """
            select id, order_id, customer_id, title, detail, channel, due_at, status, completed_at
            from followup
            """;

    private final JdbcTemplate jdbcTemplate;

    public FollowupService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public void createForOrder(String orderId, String customerId, String itemsSummary) {
        String id = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                insert into followup (id, order_id, customer_id, title, detail, channel, due_at, status)
                values (?, ?, ?, ?, ?, '微信', now() + interval '7 days', 'pending')
                on conflict (order_id) do nothing
                """, id, orderId, customerId, "购买后 7 天回访", itemsSummary);
    }

    public List<FollowupResponse> list(String customerId, String status) {
        if (customerId == null || customerId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "customerId is required");
        }
        if (status == null || status.isBlank()) {
            return jdbcTemplate.query(SELECT + " where customer_id = ? order by due_at", new RowMapperImpl(), customerId);
        }
        return jdbcTemplate.query(SELECT + " where customer_id = ? and status = ? order by due_at",
                new RowMapperImpl(), customerId, status);
    }

    @Transactional
    public FollowupResponse complete(String id) {
        Optional<FollowupResponse> existing = find(id);
        if (existing.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "followup not found");
        }
        if (!"done".equals(existing.get().status())) {
            jdbcTemplate.update(
                    "update followup set status = 'done', completed_at = now() where id = ? and status <> 'done'",
                    id);
        }
        return find(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "followup not found"));
    }

    private Optional<FollowupResponse> find(String id) {
        return jdbcTemplate.query(SELECT + " where id = ?", new RowMapperImpl(), id).stream().findFirst();
    }

    private static final class RowMapperImpl implements RowMapper<FollowupResponse> {
        @Override
        public FollowupResponse mapRow(ResultSet rs, int rowNum) throws SQLException {
            java.sql.Timestamp completedAt = rs.getTimestamp("completed_at");
            Instant completed = completedAt == null ? null : completedAt.toInstant();
            return new FollowupResponse(
                    rs.getString("id"),
                    rs.getString("order_id"),
                    rs.getString("customer_id"),
                    rs.getString("title"),
                    rs.getString("detail"),
                    rs.getString("channel"),
                    rs.getTimestamp("due_at").toInstant(),
                    rs.getString("status"),
                    completed);
        }
    }
}