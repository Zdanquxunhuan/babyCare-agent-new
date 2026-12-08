package com.yu.babycare.agent.order;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class OrderRepository {

    private static final String SELECT = """
            select id, customer_id, customer_name, customer_level, subtotal, discount, total,
                   status, payment, pickup, cashier, created_at, time_label
            from orders
            """;

    private final JdbcTemplate jdbcTemplate;

    public OrderRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<OrderResponse> findAll(String status) {
        if (status == null || status.isBlank()) {
            return jdbcTemplate.query(SELECT + " order by created_at desc", new OrderRowMapper());
        }
        return jdbcTemplate.query(SELECT + " where status = ? order by created_at desc", new OrderRowMapper(), status);
    }

    public Optional<OrderResponse> findById(String id) {
        return jdbcTemplate.query(SELECT + " where id = ?", new OrderRowMapper(), id).stream().findFirst();
    }

    private List<OrderItemResponse> items(String orderId) {
        return jdbcTemplate.query("""
                select product_id, name, spec, price, qty, tone
                from order_item
                where order_id = ?
                order by id
                """, (rs, rowNum) -> new OrderItemResponse(
                rs.getString("product_id"),
                rs.getString("name"),
                rs.getString("spec"),
                rs.getBigDecimal("price"),
                rs.getInt("qty"),
                rs.getString("tone")), orderId);
    }

    private final class OrderRowMapper implements RowMapper<OrderResponse> {
        @Override
        public OrderResponse mapRow(ResultSet rs, int rowNum) throws SQLException {
            String id = rs.getString("id");
            return new OrderResponse(
                    id,
                    rs.getString("customer_id"),
                    rs.getString("customer_name"),
                    rs.getString("customer_level"),
                    items(id),
                    rs.getBigDecimal("subtotal"),
                    rs.getBigDecimal("discount"),
                    rs.getBigDecimal("total"),
                    rs.getString("status"),
                    rs.getString("payment"),
                    rs.getString("pickup"),
                    rs.getString("cashier"),
                    rs.getTimestamp("created_at").toInstant(),
                    rs.getString("time_label"));
        }
    }
}
