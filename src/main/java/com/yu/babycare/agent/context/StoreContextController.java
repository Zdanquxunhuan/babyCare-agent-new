package com.yu.babycare.agent.context;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/context")
public class StoreContextController {

    private final StoreContext storeContext;

    public StoreContextController(StoreContext storeContext) {
        this.storeContext = storeContext;
    }

    @GetMapping
    public StoreContextResponse context() {
        return new StoreContextResponse(
                storeContext.storeId(),
                storeContext.guideId(),
                storeContext.storeName());
    }
}