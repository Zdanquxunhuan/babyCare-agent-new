package com.yu.babycare.agent.followup;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/followups")
public class FollowupController {

    private final FollowupService followupService;

    public FollowupController(FollowupService followupService) {
        this.followupService = followupService;
    }

    @GetMapping
    public List<FollowupResponse> list(
            @RequestParam String customerId,
            @RequestParam(required = false) String status) {
        return followupService.list(customerId, status);
    }

    @PostMapping("/{id}/complete")
    public FollowupResponse complete(@PathVariable String id) {
        return followupService.complete(id);
    }
}