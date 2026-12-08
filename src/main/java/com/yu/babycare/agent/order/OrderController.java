package com.yu.babycare.agent.order;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orderRepository;
    private final RefundService refundService;

    public OrderController(OrderRepository orderRepository, RefundService refundService) {
        this.orderRepository = orderRepository;
        this.refundService = refundService;
    }

    @GetMapping
    public List<OrderResponse> orders(@RequestParam(required = false) String status) {
        return orderRepository.findAll(status);
    }

    @GetMapping("/{id}")
    public OrderResponse order(@PathVariable String id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "order not found"));
    }

    @PostMapping("/{id}/refund")
    public OrderResponse refund(@PathVariable String id, @RequestBody(required = false) RefundRequest request) {
        return refundService.refund(id, request);
    }
}
