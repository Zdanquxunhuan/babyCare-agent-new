package com.yu.babycare.agent.health;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.connection.RedisConnection;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private static final Logger log = LoggerFactory.getLogger(HealthController.class);

    private final JdbcTemplate jdbcTemplate;
    private final StringRedisTemplate redisTemplate;

    public HealthController(JdbcTemplate jdbcTemplate, StringRedisTemplate redisTemplate) {
        this.jdbcTemplate = jdbcTemplate;
        this.redisTemplate = redisTemplate;
    }

    @GetMapping
    public ResponseEntity<HealthResponse> health() {
        boolean dbUp = isDatabaseUp();
        boolean redisUp = isRedisUp();
        boolean up = dbUp && redisUp;

        HealthResponse response = new HealthResponse(
                up ? "UP" : "DOWN",
                dbUp ? "UP" : "DOWN",
                redisUp ? "UP" : "DOWN",
                Instant.now().toString());

        return ResponseEntity.status(up ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).body(response);
    }

    private boolean isDatabaseUp() {
        try {
            return jdbcTemplate.queryForObject("select 1", Integer.class) == 1;
        } catch (RuntimeException exception) {
            log.warn("health: database check failed: {}", exception.getMessage());
            return false;
        }
    }

    private boolean isRedisUp() {
        try (RedisConnection connection = redisTemplate.getConnectionFactory().getConnection()) {
            return "PONG".equalsIgnoreCase(connection.ping());
        } catch (RuntimeException exception) {
            log.warn("health: redis check failed: {}", exception.getMessage());
            return false;
        }
    }

    public record HealthResponse(String status, String db, String redis, String timestamp) {
    }
}
