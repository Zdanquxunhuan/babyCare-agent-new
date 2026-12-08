package com.yu.babycare.agent;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class StoreContextApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void returnsDefaultContextWhenHeadersAreMissing() throws Exception {
        mockMvc.perform(get("/api/context"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.storeId").value("store-001"))
                .andExpect(jsonPath("$.guideId").value("guide-001"))
                .andExpect(jsonPath("$.storeName").value("杭州 · 万象城店"));
    }

    @Test
    void honoursContextHeaders() throws Exception {
        mockMvc.perform(get("/api/context")
                        .header("X-Store-Id", "store-002")
                        .header("X-Guide-Id", "guide-009"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.storeId").value("store-002"))
                .andExpect(jsonPath("$.guideId").value("guide-009"));
    }

    @Test
    void sessionUsesContextStoreInsteadOfHardcodedStore() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/sessions")
                        .header("X-Store-Id", "store-002")
                        .header("X-Guide-Id", "guide-009")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":\"chen\"}"))
                .andExpect(status().isOk())
                .andReturn();

        String sessionId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/sessions/{id}", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.storeId").value("store-002"))
                .andExpect(jsonPath("$.guideId").value("guide-009"));
    }

    @Test
    void inventoryReadsTheContextStore() throws Exception {
        mockMvc.perform(get("/api/inventory")
                        .header("X-Store-Id", "store-002"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/inventory")
                        .header("X-Store-Id", "store-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.storeId=='store-001')].sku").isNotEmpty());
    }
}