package com.yu.babycare.agent.checkout;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.databind.ObjectMapper;

import com.yu.babycare.agent.order.OrderRepository;
import com.yu.babycare.agent.order.OrderResponse;
import com.yu.babycare.agent.session.ChatSessionRepository;
import com.yu.babycare.agent.session.SessionService;

@Service
public class CheckoutService {

    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("599");
    private static final BigDecimal THRESHOLD_DISCOUNT = new BigDecimal("80");

    private final JdbcTemplate jdbcTemplate;
    private final ChatSessionRepository sessions;
    private final OrderRepository orders;
    private final SessionService sessionService;
    private final ObjectMapper objectMapper;
    private final com.yu.babycare.agent.context.StoreContext storeContext;
    private final com.yu.babycare.agent.followup.FollowupService followupService;

    public CheckoutService(
            JdbcTemplate jdbcTemplate,
            ChatSessionRepository sessions,
            OrderRepository orders,
            SessionService sessionService,
            ObjectMapper objectMapper,
            com.yu.babycare.agent.context.StoreContext storeContext,
            com.yu.babycare.agent.followup.FollowupService followupService) {
        this.jdbcTemplate = jdbcTemplate;
        this.sessions = sessions;
        this.orders = orders;
        this.sessionService = sessionService;
        this.objectMapper = objectMapper;
        this.storeContext = storeContext;
        this.followupService = followupService;
    }

    @Transactional
    public synchronized PlanResponse savePlan(String sessionId, SavePlanRequest request) {
        ChatSessionRepository.ChatSessionRow session = require(sessionId);
        List<String> skus = request == null || request.skus() == null ? List.of() : request.skus();
        if (skus.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "skus is required");
        }

        List<PlanItemResponse> items = skus.stream()
                .map(sku -> jdbcTemplate.query("""
                        select sku, name, spec, price from product where sku = ? and status = 'ACTIVE'
                        """, (rs, rowNum) -> new PlanItemResponse(
                        rs.getString("sku"),
                        rs.getString("name"),
                        rs.getString("spec"),
                        rs.getBigDecimal("price"),
                        1), sku).stream().findFirst()
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "unknown sku: " + sku)))
                .toList();

        PlanResponse plan = price(items);
        jdbcTemplate.update("update chat_session set plan_json = ?, updated_at = now() where id = ?",
                objectMapper.writeValueAsString(plan), sessionId);
        sessions.updatePhase(sessionId, "ready_to_checkout");
        sessionService.emit(sessionId, "plan.updated", plan);

        return plan;
    }

    @Transactional
    public synchronized OrderResponse checkout(String sessionId, String idempotencyKey, CheckoutRequest request) {
        ChatSessionRepository.ChatSessionRow session = require(sessionId);
        if (idempotencyKey == null || idempotencyKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Idempotency-Key header is required");
        }

        List<String> existing = jdbcTemplate.query("""
                select order_id from checkout_idempotency where idempotency_key = ?
                """, (rs, rowNum) -> rs.getString("order_id"), idempotencyKey);

        if (!existing.isEmpty()) {
            return orders.findById(existing.get(0))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "order missing for key"));
        }

        PlanResponse plan = readPlan(sessionId);
        if (plan.items().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "plan is empty");
        }

        for (PlanItemResponse item : plan.items()) {
            int updated = jdbcTemplate.update("""
                    update inventory set available = available - ?, as_of = now()
                    where store_id = ? and product_id = (select id from product where sku = ?)
                      and available >= ?
                    """, item.qty(), session.storeId(), item.sku(), item.qty());
            if (updated == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "insufficient stock for " + item.sku());
            }
        }

        String orderId = nextOrderId();
        String payment = request == null || request.payment() == null ? "微信支付" : request.payment();
        String customerName = jdbcTemplate.queryForObject(
                "select name from customer where id = ?", String.class, session.customerId());
        String customerLevel = jdbcTemplate.queryForObject(
                "select level from customer where id = ?", String.class, session.customerId());

        jdbcTemplate.update("""
                insert into orders (id, customer_id, customer_name, customer_level, subtotal, discount, total,
                                    status, payment, pickup, cashier, created_at, time_label)
                values (?, ?, ?, ?, ?, ?, ?, 'done', ?, '门店自提', ?, now(), ?)
                """, orderId, session.customerId(), customerName, customerLevel,
                plan.subtotal(), plan.discount(), plan.total(), payment, storeContext.guideId(), "刚刚");

        for (PlanItemResponse item : plan.items()) {
            jdbcTemplate.update("""
                    insert into order_item (order_id, product_id, name, spec, price, qty, tone)
                    values (?, ?, ?, ?, ?, ?, ?)
                    """, orderId, item.sku(), item.name(), item.spec(), item.price(), item.qty(), "milk");
        }

        jdbcTemplate.update("""
                insert into checkout_idempotency (idempotency_key, session_id, order_id) values (?, ?, ?)
                """, idempotencyKey, sessionId, orderId);

        String itemsSummary = plan.items().stream()
                .map(item -> item.name() + " ×" + item.qty())
                .reduce((left, right) -> left + " · " + right)
                .orElse("");
        followupService.createForOrder(orderId, session.customerId(), itemsSummary);

        sessions.updatePhase(sessionId, "done");
        sessionService.emit(sessionId, "order.created", Map.of("orderId", orderId, "total", plan.total()));

        return orders.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "order not readable"));
    }

    public PlanResponse readPlan(String sessionId) {
        List<String> raw = jdbcTemplate.queryForList(
                "select plan_json from chat_session where id = ?", String.class, sessionId);
        if (raw.isEmpty() || raw.get(0) == null || raw.get(0).isBlank()) {
            return PlanResponse.empty();
        }
        return objectMapper.readValue(raw.get(0), PlanResponse.class);
    }

    private PlanResponse price(List<PlanItemResponse> items) {
        BigDecimal subtotal = items.stream()
                .map(item -> item.price().multiply(BigDecimal.valueOf(item.qty())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal discount = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? THRESHOLD_DISCOUNT : BigDecimal.ZERO;
        BigDecimal total = subtotal.subtract(discount).setScale(2, RoundingMode.HALF_UP);
        return new PlanResponse(items, subtotal, discount, total);
    }

    private ChatSessionRepository.ChatSessionRow require(String sessionId) {
        return sessions.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "session not found"));
    }

    private String nextOrderId() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int suffix = ThreadLocalRandom.current().nextInt(100, 999);
        return "SO-" + date + "-" + suffix;
    }
}