package com.yu.babycare.agent.model;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class ModelGatewayTest {

    @Autowired
    private ModelGateway modelGateway;

    @Autowired
    private ModelProperties properties;

    @Test
    void defaultsToRuleBasedWhenNoCredentialIsConfigured() {
        assertThat(properties.usable()).isFalse();

        String reply = modelGateway.reply(new ModelGateway.ReplyContext(
                "陈女士",
                "8 个月",
                "低敏 / 易消化",
                List.of("适度水解乳清蛋白 3 段", "有机 A2 β-酪蛋白 3 段"),
                86,
                List.of("过敏诊断", "品牌偏好")));

        assertThat(reply)
                .contains("适度水解乳清蛋白 3 段")
                .contains("过敏诊断")
                .doesNotContain("不过敏");
    }

    @Test
    void fallsBackToRulesWhenCandidateListIsEmpty() {
        String reply = modelGateway.reply(new ModelGateway.ReplyContext(
                "李先生", "2 岁", "轻薄 / 不红屁", List.of(), 70, List.of("品牌偏好")));

        assertThat(reply).isNotBlank().contains("3 款候选");
    }
}