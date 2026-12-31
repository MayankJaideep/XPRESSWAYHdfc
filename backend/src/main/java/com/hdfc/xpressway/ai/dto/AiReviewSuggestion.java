package com.hdfc.xpressway.ai.dto;

import java.util.List;

public record AiReviewSuggestion(
        String summary,
        String riskLevel,
        List<String> flags,
        String suggestedDecision,
        String suggestedRemarks,
        String source
) {
}
