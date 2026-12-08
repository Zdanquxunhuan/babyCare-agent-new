package com.yu.babycare.agent.customer;

import java.util.List;

public record CustomerResponse(
        String id,
        String name,
        String phone,
        String level,
        String babyName,
        String babyAge,
        String babyGender,
        String feeding,
        List<String> tags,
        List<String> missing,
        String budget,
        String focus,
        String brandPreference,
        String lastVisit,
        int totalSpend,
        int points,
        String tone,
        String note) {
}
