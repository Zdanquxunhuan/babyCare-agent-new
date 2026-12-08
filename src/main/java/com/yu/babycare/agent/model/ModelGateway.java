package com.yu.babycare.agent.model;

import java.util.List;

public interface ModelGateway {

    /**
     * 生成导购可直接使用的一句话结论。实现必须保证不编造价格、库存与医疗结论。
     */
    String reply(ReplyContext context);

    record ReplyContext(
            String customerName,
            String babyAge,
            String focus,
            List<String> candidateNames,
            int confidence,
            List<String> gaps) {
    }
}