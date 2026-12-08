package com.yu.babycare.agent.model;

import org.springframework.stereotype.Component;

/**
 * 没有模型凭证时的默认实现：用结构化事实拼一句可读结论，不调用任何外部服务。
 */
@Component
public class RuleBasedModelGateway implements ModelGateway {

    @Override
    public String reply(ReplyContext context) {
        String candidates = context.candidateNames().isEmpty()
                ? "3 款候选"
                : String.join("、", context.candidateNames());
        String gaps = context.gaps().isEmpty() ? "" : "；" + String.join("、", context.gaps()) + " 待确认";

        return "已生成 " + candidates + "：优先小罐试喂，第二款作为备选；"
                + context.focus() + " 方向吻合" + gaps + "，确认后再加入方案。";
    }
}