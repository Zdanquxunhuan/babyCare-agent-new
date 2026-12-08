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

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class SessionApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void createsSessionAndEmitsRecommendationAfterMessage() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":\"chen\",\"storeId\":\"store-001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId").value("chen"))
                .andExpect(jsonPath("$.events.length()").value(1))
                .andReturn();

        String sessionId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(post("/api/sessions/{id}/messages", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"她想换低敏奶粉，预算 300\"}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.lastEventId").isNumber());

        MvcResult snapshot = mockMvc.perform(get("/api/sessions/{id}", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phase").value("recommended"))
                .andReturn();

        List<String> types = JsonPath.read(snapshot.getResponse().getContentAsString(), "$.events[*].type");

        assertThat(types).contains(
                "session.context",
                "message.user",
                "need.updated",
                "run.step",
                "recommendation.ready",
                "message.delta");
    }
}
