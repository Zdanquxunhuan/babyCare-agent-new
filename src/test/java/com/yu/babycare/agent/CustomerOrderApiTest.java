package com.yu.babycare.agent;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class CustomerOrderApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void listsSeedCustomers() throws Exception {
        mockMvc.perform(get("/api/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id=='chen')].name").value("陈女士"))
                .andExpect(jsonPath("$[?(@.id=='chen')].level").value("L2"))
                .andExpect(jsonPath("$[?(@.id=='zhang')].id").value("zhang"));
    }

    @Test
    void returnsCustomerDetail() throws Exception {
        mockMvc.perform(get("/api/customers/chen"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.babyName").value("朵朵"))
                .andExpect(jsonPath("$.tags.length()").value(4));
    }

    @Test
    void listsOrdersAndFiltersByStatus() throws Exception {
        mockMvc.perform(get("/api/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id=='SO-20261204-018')].items.length()").value(2));

        MvcResult done = mockMvc.perform(get("/api/orders").param("status", "done"))
                .andExpect(status().isOk())
                .andReturn();

        List<String> statuses = JsonPath.read(done.getResponse().getContentAsString(), "$[*].status");
        assertThat(statuses).isNotEmpty().allMatch("done"::equals);
    }

    @Test
    void returnsOrderDetail() throws Exception {
        mockMvc.perform(get("/api/orders/SO-20261204-018"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.total").value(276))
                .andExpect(jsonPath("$.status").value("done"));
    }
}
