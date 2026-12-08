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

import com.yu.babycare.agent.auth.AuthFilter;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "babycare.auth.required=true")
class RefundApiTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private AuthFilter authFilter;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private MockMvc mockMvc;
    private String orderId;
    private final String sessionKey = UUID.randomUUID().toString();

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).addFilters(authFilter).build();
        jdbcTemplate.update("""
                update inventory set available = 6
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-001')
                """);
        createOrder();
    }

    @AfterEach
    void cleanUp() {
        if (orderId != null) {
            jdbcTemplate.update("delete from audit_log where target_id = ?", orderId);
            jdbcTemplate.update("delete from followup where order_id = ?", orderId);
            jdbcTemplate.update("delete from order_item where order_id = ?", orderId);
            jdbcTemplate.update("delete from orders where id = ?", orderId);
        }
        jdbcTemplate.update("delete from checkout_idempotency where idempotency_key like ?", "refund-test-" + sessionKey + "%");
        jdbcTemplate.update("""
                update inventory set available = 6
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-001')
                """);
    }

    private String login(String username) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"babycare123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    private void createOrder() {
        this.orderId = "SO-TEST-" + sessionKey.substring(0, 8).toUpperCase();
        jdbcTemplate.update("""
                insert into orders (id, customer_id, customer_name, customer_level, subtotal, discount, total,
                                    status, payment, pickup, cashier, created_at, time_label)
                values (?, 'chen', '陈女士', 'L2', 328, 0, 328, 'done', '微信支付', '门店自提', 'guide-001', now(), '刚刚')
                """, orderId);
        jdbcTemplate.update("""
                insert into order_item (order_id, product_id, name, spec, price, qty, tone)
                values (?, 'BC-MILK-001', '适度水解乳清蛋白 3 段', '800g', 328, 1, 'milk')
                """, orderId);
        jdbcTemplate.update("""
                update inventory set available = available - 1
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-001')
                """);
    }

    private int stock() {
        Integer value = jdbcTemplate.queryForObject("""
                select available from inventory
                where store_id = 'store-001'
                  and product_id = (select id from product where sku = 'BC-MILK-001')
                """, Integer.class);
        return value == null ? 0 : value;
    }

    @Test
    void guideCannotRefund() throws Exception {
        String token = login("guide1");

        mockMvc.perform(post("/api/orders/{id}/refund", orderId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"顾客不要了\"}"))
                .andExpect(status().isForbidden());

        assertThat(stock()).isEqualTo(5);
    }

    @Test
    void managerRefundsAndStockReturns() throws Exception {
        String token = login("admin");
        int before = stock();

        mockMvc.perform(post("/api/orders/{id}/refund", orderId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"顾客不要了\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("refund"));

        assertThat(stock()).isEqualTo(before + 1);

        String status = JsonPath.read(
                mockMvc.perform(get("/api/orders/{id}", orderId).header("Authorization", "Bearer " + token))
                        .andReturn().getResponse().getContentAsString(),
                "$.status");
        assertThat(status).isEqualTo("refund");

        Integer audits = jdbcTemplate.queryForObject(
                "select count(*) from audit_log where target_id = ? and action = 'ORDER_REFUND'",
                Integer.class, orderId);
        assertThat(audits).isEqualTo(1);
    }

    @Test
    void refundingTwiceIsRejected() throws Exception {
        String token = login("admin");

        mockMvc.perform(post("/api/orders/{id}/refund", orderId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"第一次\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/orders/{id}/refund", orderId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"第二次\"}"))
                .andExpect(status().isConflict());
    }
}