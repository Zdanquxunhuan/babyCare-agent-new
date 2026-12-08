package com.yu.babycare.agent.auth;

import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record UserRow(
            String id,
            String username,
            String passwordHash,
            String displayName,
            String role,
            String storeId,
            String guideId,
            boolean enabled) {
    }

    public Optional<UserRow> findByUsername(String username) {
        List<UserRow> rows = jdbcTemplate.query("""
                select id, username, password_hash, display_name, role, store_id, guide_id, enabled
                from app_user
                where username = ?
                """, (rs, rowNum) -> new UserRow(
                rs.getString("id"),
                rs.getString("username"),
                rs.getString("password_hash"),
                rs.getString("display_name"),
                rs.getString("role"),
                rs.getString("store_id"),
                rs.getString("guide_id"),
                rs.getBoolean("enabled")), username);
        return rows.stream().findFirst();
    }

    public void insert(String id, String username, String passwordHash, String displayName,
                       String role, String storeId, String guideId) {
        jdbcTemplate.update("""
                insert into app_user (id, username, password_hash, display_name, role, store_id, guide_id)
                values (?, ?, ?, ?, ?, ?, ?)
                on conflict (username) do nothing
                """, id, username, passwordHash, displayName, role, storeId, guideId);
    }

    public int count() {
        Integer value = jdbcTemplate.queryForObject("select count(*) from app_user", Integer.class);
        return value == null ? 0 : value;
    }
}