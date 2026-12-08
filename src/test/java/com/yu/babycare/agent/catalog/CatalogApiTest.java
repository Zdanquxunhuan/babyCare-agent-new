package com.yu.babycare.agent.catalog;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class CatalogApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void listsSeedProductsAndFiltersByCategory() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$[0].sku").value("BC-MILK-001"))
                .andExpect(jsonPath("$[0].tags.length()").value(3));

        mockMvc.perform(get("/api/products").param("category", "奶粉"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void listsInventoryWithAsOf() throws Exception {
        mockMvc.perform(get("/api/inventory").param("storeId", "store-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].storeId").value("store-001"))
                .andExpect(jsonPath("$[0].sku").value("BC-MILK-001"))
                .andExpect(jsonPath("$[0].asOf").isNotEmpty());
    }

    @Test
    void inventoryRequiresANonBlankStoreId() throws Exception {
        mockMvc.perform(get("/api/inventory"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/inventory").param("storeId", ""))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/inventory").param("storeId", "store-999"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
