package com.yu.babycare.agent.audit;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final JdbcTemplate jdbcTemplate;

    public AuditService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void record(String actorId, String actorRole, String action, String targetType, String targetId, String detail) {
        jdbcTemplate.update("""
                insert into audit_log (actor_id, actor_role, action, target_type, target_id, detail)
                values (?, ?, ?, ?, ?, ?)
                """, actorId, actorRole, action, targetType, targetId, detail == null ? "" : detail);
    }
}