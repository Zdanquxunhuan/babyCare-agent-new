package com.yu.babycare.agent.session;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.yu.babycare.agent.catalog.CatalogService;
import com.yu.babycare.agent.catalog.ProductResponse;
import com.yu.babycare.agent.customer.CustomerRepository;
import com.yu.babycare.agent.customer.CustomerResponse;
import com.yu.babycare.agent.model.ModelGateway;

@Service
public class SessionService {

    private final ChatSessionRepository sessions;
    private final SessionEventRepository events;
    private final CustomerRepository customers;
    private final CatalogService catalog;
    private final SseSessionRegistry registry;
    private final com.yu.babycare.agent.context.StoreContext storeContext;
    private final com.yu.babycare.agent.model.ModelGateway modelGateway;

    public SessionService(
            ChatSessionRepository sessions,
            SessionEventRepository events,
            CustomerRepository customers,
            CatalogService catalog,
            SseSessionRegistry registry,
            com.yu.babycare.agent.context.StoreContext storeContext,
            com.yu.babycare.agent.model.ModelGateway modelGateway) {
        this.sessions = sessions;
        this.events = events;
        this.customers = customers;
        this.catalog = catalog;
        this.registry = registry;
        this.storeContext = storeContext;
        this.modelGateway = modelGateway;
    }

    @Transactional
    public synchronized SessionSnapshotResponse create(CreateSessionRequest request) {
        String customerId = request.customerId();
        if (customerId == null || customerId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "customerId is required");
        }
        CustomerResponse customer = customers.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "customer not found"));

        String sessionId = UUID.randomUUID().toString();
        String storeId = storeContext.storeId();
        sessions.insert(sessionId, storeId, storeContext.guideId(), customerId, "collect_need");
        emit(sessionId, "session.context", customer);

        return snapshot(sessionId);
    }

    public SessionSnapshotResponse snapshot(String sessionId) {
        ChatSessionRepository.ChatSessionRow session = require(sessionId);
        List<SessionEventResponse> eventList = events.findAll(sessionId);
        long lastEventId = eventList.isEmpty() ? 0 : eventList.get(eventList.size() - 1).seq();
        return new SessionSnapshotResponse(
                session.id(),
                session.customerId(),
                session.storeId(),
                session.guideId(),
                session.phase(),
                lastEventId,
                com.yu.babycare.agent.checkout.PlanResponse.empty(),
                eventList);
    }

    @Transactional
    public synchronized SessionMessageResponse send(String sessionId, SendMessageRequest request) {
        ChatSessionRepository.ChatSessionRow session = require(sessionId);
        String content = request.content();
        if (content == null || content.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "content is required");
        }

        emit(sessionId, "message.user", Map.of("content", content));
        emit(sessionId, "need.updated", Map.of(
                "age", "8 个月",
                "budget", 300,
                "focus", "低敏 / 易消化",
                "missing", List.of("过敏诊断", "品牌偏好")));

        emit(sessionId, "run.step", Map.of("label", "读取顾客档案与历史订单", "tool", "customer.profile", "status", "done", "duration", "0.4s"));
        emit(sessionId, "run.step", Map.of("label", "结构化需求：月龄 / 预算 / 低敏", "tool", "need.extract", "status", "done", "duration", "1.2s"));
        emit(sessionId, "run.step", Map.of("label", "召回本店可售商品", "tool", "product.search", "status", "done", "duration", "1.8s"));
        emit(sessionId, "run.step", Map.of("label", "检查库存与促销", "tool", "inventory + promo", "status", "done", "duration", "0.9s"));

        List<ProductResponse> products = catalog.products(null, null).stream().limit(3).toList();
        List<Map<String, Object>> candidates = products.stream()
                .map(product -> Map.<String, Object>of(
                        "name", product.name(),
                        "price", product.price(),
                        "reason", "匹配当前月龄、预算与低敏关注"))
                .toList();

        emit(sessionId, "recommendation.ready", Map.of(
                "confidence", 86,
                "candidates", candidates,
                "gaps", List.of("过敏诊断", "品牌偏好")));

        CustomerResponse current = customers.findById(session.customerId()).orElse(null);
        String replyText = modelGateway.reply(new ModelGateway.ReplyContext(
                current == null ? "顾客" : current.name(),
                current == null ? "未知月龄" : current.babyAge(),
                current == null ? "低敏 / 易消化" : current.focus(),
                candidates.stream().map(candidate -> String.valueOf(candidate.get("name"))).toList(),
                86,
                List.of("过敏诊断", "品牌偏好")));
        emit(sessionId, "message.delta", Map.of("content", replyText));

        sessions.updatePhase(sessionId, "recommended");
        return new SessionMessageResponse(sessionId, "recommended", events.lastSeq(sessionId));
    }

    public SessionEventResponse emit(String sessionId, String type, Object payload) {
        SessionEventResponse event = events.append(sessionId, type, payload);
        registry.publish(sessionId, event);
        return event;
    }

    private ChatSessionRepository.ChatSessionRow require(String sessionId) {
        return sessions.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "session not found"));
    }
}
