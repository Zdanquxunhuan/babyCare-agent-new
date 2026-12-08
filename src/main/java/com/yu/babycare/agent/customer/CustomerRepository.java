package com.yu.babycare.agent.customer;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class CustomerRepository {

    private static final String SELECT = """
            select id, name, phone_masked, level, baby_name, baby_age, baby_gender, feeding,
                   tags, missing, budget, focus, brand_preference, last_visit, total_spend, points, tone, note
            from customer
            """;

    private final JdbcTemplate jdbcTemplate;

    public CustomerRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<CustomerResponse> findAll() {
        return jdbcTemplate.query(SELECT + " order by id", new CustomerRowMapper());
    }

    public Optional<CustomerResponse> findById(String id) {
        return jdbcTemplate.query(SELECT + " where id = ?", new CustomerRowMapper(), id).stream().findFirst();
    }

    private static List<String> split(String value) {
        if (value == null || value.isBlank()) {
            return List.of();
        }
        return Arrays.stream(value.split(",")).map(String::trim).filter(item -> !item.isEmpty()).toList();
    }

    private static final class CustomerRowMapper implements RowMapper<CustomerResponse> {
        @Override
        public CustomerResponse mapRow(ResultSet rs, int rowNum) throws SQLException {
            return new CustomerResponse(
                    rs.getString("id"),
                    rs.getString("name"),
                    rs.getString("phone_masked"),
                    rs.getString("level"),
                    rs.getString("baby_name"),
                    rs.getString("baby_age"),
                    rs.getString("baby_gender"),
                    rs.getString("feeding"),
                    split(rs.getString("tags")),
                    split(rs.getString("missing")),
                    rs.getString("budget"),
                    rs.getString("focus"),
                    rs.getString("brand_preference"),
                    rs.getString("last_visit"),
                    rs.getInt("total_spend"),
                    rs.getInt("points"),
                    rs.getString("tone"),
                    rs.getString("note"));
        }
    }
}
