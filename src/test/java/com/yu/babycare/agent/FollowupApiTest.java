package com.yu.babycare.agent;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class FollowupApiTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private MockMvc mockMvc;
    private String idempotencyKey;
    private String orderId;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
        this.idempotencyKey = "test-followup-" + UUID.randomUUID();
    }

    @AfterEach
    void cleanUp() {
        if (orderId != null) {
            jdbcTemplate.update("delete from order_item where order_id = ?", orderId);
            jdbcTemplate.update("delete from orders where id = ?", orderId);
        }
        jdbcTemplate.update("delete from checkout_idempotency where idempotency_key = ?", idempotencyKey);
        jdbcTemplate.update("""
                update inventory set available = 6
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-001')
                """);
    }

    private void placeOrder() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":\"chen\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String sessionId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(post("/api/sessions/{id}/plan", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skus\":[\"BC-MILK-001\"]}"))
                .andExpect(status().isOk());

        MvcResult order = mockMvc.perform(post("/api/sessions/{id}/checkout", sessionId)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"payment\":\"微信支付\"}"))
                .andExpect(status().isOk())
                .andReturn();

        this.orderId = JsonPath.read(order.getResponse().getContentAsString(), "$.id");
    }

    @Test
    void checkoutCreatesSevenDayFollowup() throws Exception {
        placeOrder();

        MvcResult list = mockMvc.perform(get("/api/followups").param("customerId", "chen"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.orderId=='" + orderId + "')].status").value("pending"))
                .andReturn();

        List<String> dueList = JsonPath.read(list.getResponse().getContentAsString(),
                "$[?(@.orderId=='" + orderId + "')].dueAt");
        assertThat(dueList).hasSize(1);
        long days = Duration.between(Instant.now(), Instant.parse(dueList.get(0))).toDays();
        assertThat(days).isBetween(6L, 7L);
    }

    @Test
    void completingFollowupMarksItDone() throws Exception {
        placeOrder();

        List<String> followupIds = JsonPath.read(
                mockMvc.perform(get("/api/followups").param("customerId", "chen").param("status", "pending"))
                        .andReturn().getResponse().getContentAsString(),
                "$[?(@.orderId=='" + orderId + "')].id");
        assertThat(followupIds).hasSize(1);
        String followupId = followupIds.get(0);

        mockMvc.perform(post("/api/followups/{id}/complete", followupId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("done"))
                .andExpect(jsonPath("$.completedAt").isNotEmpty());

        mockMvc.perform(post("/api/followups/{id}/complete", followupId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("done"));

        List<String> pending = JsonPath.read(
                mockMvc.perform(get("/api/followups").param("customerId", "chen").param("status", "pending"))
                        .andReturn().getResponse().getContentAsString(),
                "$[?(@.orderId=='" + orderId + "')].id");
        assertThat(pending).isEmpty();
    }

    @Test
    void followupKeepsCustomerIsolation() throws Exception {
        placeOrder();

        mockMvc.perform(get("/api/followups").param("customerId", "li"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.orderId=='" + orderId + "')]").isEmpty());
    }
}