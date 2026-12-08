package com.yu.babycare.agent.auth;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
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

@SpringBootTest(properties = "babycare.auth.required=true")
class AuthApiTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private AuthFilter authFilter;

    private MockMvc mockMvc() {
        return MockMvcBuilders.webAppContextSetup(context).addFilters(authFilter).build();
    }

    private String login(String username, String password) throws Exception {
        MvcResult result = mockMvc().perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    @Test
    void rejectsRequestWithoutToken() throws Exception {
        mockMvc().perform(get("/api/orders"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsWrongPassword() throws Exception {
        mockMvc().perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginReturnsTokenAndProfile() throws Exception {
        mockMvc().perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"babycare123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("MANAGER"))
                .andExpect(jsonPath("$.storeId").value("store-001"))
                .andExpect(jsonPath("$.displayName").value("林晓"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void tokenCarriesStoreAndOverridesHeader() throws Exception {
        String token = login("guide2", "babycare123");

        mockMvc().perform(get("/api/context")
                        .header("Authorization", "Bearer " + token)
                        .header("X-Store-Id", "store-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.storeId").value("store-002"));

        mockMvc().perform(get("/api/orders").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void meReturnsCurrentUser() throws Exception {
        String token = login("guide1", "babycare123");

        mockMvc().perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value("王倩"))
                .andExpect(jsonPath("$.role").value("GUIDE"));
    }

    @Test
    void rejectsTamperedToken() throws Exception {
        String token = login("admin", "babycare123");
        String tampered = token.substring(0, token.length() - 2) + "xx";

        mockMvc().perform(get("/api/orders").header("Authorization", "Bearer " + tampered))
                .andExpect(status().isUnauthorized());
        assertThat(tampered).isNotEqualTo(token);
    }
}