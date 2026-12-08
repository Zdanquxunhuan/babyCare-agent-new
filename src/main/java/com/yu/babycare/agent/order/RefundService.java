package com.yu.babycare.agent.order;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.yu.babycare.agent.audit.AuditService;
import com.yu.babycare.agent.context.StoreContext;

@Service
public class RefundService {

    private final JdbcTemplate jdbcTemplate;
    private final AuditService auditService;
    private final StoreContext storeContext;
    private final OrderRepository orders;

    public RefundService(
            JdbcTemplate jdbcTemplate,
            AuditService auditService,
            StoreContext storeContext,
            OrderRepository orders) {
        this.jdbcTemplate = jdbcTemplate;
        this.auditService = auditService;
        this.storeContext = storeContext;
        this.orders = orders;
    }

    @Transactional
    public synchronized OrderResponse refund(String orderId, RefundRequest request) {
        if (!"MANAGER".equals(storeContext.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "only a manager can refund");
        }

        List<String> statuses = jdbcTemplate.query(
                "select status from orders where id = ?",
                (rs, rowNum) -> rs.getString("status"), orderId);
        if (statuses.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "order not found");
        }
        if ("refund".equals(statuses.get(0))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "order already refunded");
        }

        jdbcTemplate.update("update orders set status = 'refund' where id = ?", orderId);

        jdbcTemplate.update("""
                update inventory set available = available + item.qty, as_of = now()
                from order_item item
                where item.order_id = ?
                  and inventory.store_id = 'store-001'
                  and inventory.product_id = (select id from product where sku = item.product_id)
                """, orderId);

        auditService.record(
                storeContext.guideId(),
                storeContext.role(),
                "ORDER_REFUND",
                "ORDER",
                orderId,
                request == null ? "" : request.reason());

        return orders.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "order not readable"));
    }
}