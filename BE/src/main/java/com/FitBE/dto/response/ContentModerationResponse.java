package com.FitBE.dto.response;

import lombok.Data;

@Data
public class ContentModerationResponse {
    private boolean approved;
    private String reason;
    private String violationType; // OFF_TOPIC, HATE_SPEECH, SEXUAL_CONTENT, SPAM, NONE
    private double relevanceScore; // 0.0 - 1.0, how relevant to gym/fitness topic
}
