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

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class CheckoutApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @AfterEach
    void restoreDevData() {
        jdbcTemplate.update("""
                update inventory set available = 6
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-001')
                """);
        jdbcTemplate.update("""
                update inventory set available = 3
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-002')
                """);
        jdbcTemplate.update("delete from order_item where order_id in (select order_id from checkout_idempotency where idempotency_key like 'test-checkout-%')");
        jdbcTemplate.update("delete from orders where id in (select order_id from checkout_idempotency where idempotency_key like 'test-checkout-%')");
        jdbcTemplate.update("delete from checkout_idempotency where idempotency_key like 'test-checkout-%'");
        jdbcTemplate.update("delete from session_event where session_id in (select id from chat_session where customer_id = 'chen' and phase in ('ready_to_checkout', 'done'))");
        jdbcTemplate.update("delete from chat_session where customer_id = 'chen' and phase in ('ready_to_checkout', 'done')");
    }

    private String createSession() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":\"chen\",\"storeId\":\"store-001\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(created.getResponse().getContentAsString(), "$.id");
    }

    @Test
    void savesPlanAndChargesTotal() throws Exception {
        String sessionId = createSession();

        mockMvc.perform(post("/api/sessions/{id}/plan", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skus\":[\"BC-MILK-001\",\"BC-MILK-002\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.subtotal").value(696))
                .andExpect(jsonPath("$.discount").value(80))
                .andExpect(jsonPath("$.total").value(616));

        mockMvc.perform(get("/api/sessions/{id}", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plan.items.length()").value(2))
                .andExpect(jsonPath("$.phase").value("ready_to_checkout"));
    }

    @Test
    void checkoutCreatesOrderAndDeductsStockOnce() throws Exception {
        String sessionId = createSession();
        mockMvc.perform(post("/api/sessions/{id}/plan", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skus\":[\"BC-MILK-001\",\"BC-MILK-002\"]}"))
                .andExpect(status().isOk());

        int before = this.stockOf("BC-MILK-001");
        String idempotencyKey = "test-checkout-" + UUID.randomUUID();

        MvcResult first = mockMvc.perform(post("/api/sessions/{id}/checkout", sessionId)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"payment\":\"微信支付\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("done"))
                .andExpect(jsonPath("$.total").value(616))
                .andReturn();

        String firstOrderId = JsonPath.read(first.getResponse().getContentAsString(), "$.id");

        MvcResult second = mockMvc.perform(post("/api/sessions/{id}/checkout", sessionId)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"payment\":\"微信支付\"}"))
                .andExpect(status().isOk())
                .andReturn();

        String secondOrderId = JsonPath.read(second.getResponse().getContentAsString(), "$.id");
        assertThat(secondOrderId).isEqualTo(firstOrderId);

        List<Integer> after = JsonPath.read(
                mockMvc.perform(get("/api/inventory").param("storeId", "store-001"))
                        .andReturn().getResponse().getContentAsString(),
                "$[?(@.sku=='BC-MILK-001')].available");

        assertThat(after.get(0)).isEqualTo(before - 1);
    }

    private int stockOf(String sku) throws Exception {
        List<Integer> values = JsonPath.read(
                mockMvc.perform(get("/api/inventory").param("storeId", "store-001"))
                        .andReturn().getResponse().getContentAsString(),
                "$[?(@.sku=='" + sku + "')].available");
        assertThat(values).isNotEmpty();
        return values.get(0);
    }
}