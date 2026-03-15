package com.FitBE.application.service.impl;

import com.FitBE.application.service.ContentModerationService;
import com.FitBE.dto.response.ContentModerationResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContentModerationServiceImpl implements ContentModerationService {

    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    // Gemini configuration (set in application.properties)
    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta}")
    private String geminiApiUrl;

    @Value("${gemini.model:gemini-1.5-flash}")
    private String geminiModel;

    @Override
    public ContentModerationResponse moderateContent(String content) {
        if (content == null || content.trim().isEmpty()) {
            ContentModerationResponse response = new ContentModerationResponse();
            response.setApproved(false);
            response.setReason("Nội dung không được để trống");
            response.setViolationType("NONE");
            response.setRelevanceScore(0.0);
            return response;
        }

        // If Gemini API key is not configured, use rule-based moderation as fallback
        if (geminiApiKey == null || geminiApiKey.isEmpty()) {
            log.warn("Gemini API key not configured, using rule-based moderation");
            return ruleBasedModeration(content);
        }

        try {
            return moderateWithGemini(content);
        } catch (Exception e) {
            log.error("Error calling Gemini API, falling back to rule-based moderation", e);
            return ruleBasedModeration(content);
        }
    }

    private ContentModerationResponse moderateWithGemini(String content) {
        WebClient webClient = webClientBuilder
                .baseUrl(geminiApiUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();

        String instructions = """
            Bạn là một hệ thống kiểm duyệt nội dung cho một ứng dụng gym/fitness.
            Nhiệm vụ của bạn là đánh giá nội dung bài viết theo các tiêu chí sau:

            1. Đúng chủ đề: Nội dung phải liên quan đến gym, sức khỏe, dinh dưỡng, tập luyện, phục hồi.
               Không được lan man sang các chủ đề không liên quan (chính trị, cờ bạc, tôn giáo, v.v.).

            2. Không vi phạm chuẩn mực cộng đồng:
               - Không chứa nội dung thù địch, xúc phạm
               - Không mang tính kích dục (liên quan hình thể một cách không phù hợp)
               - Không spam quảng cáo

            Hãy trả lời bằng JSON với format sau:
            {
              "approved": true/false,
              "reason": "Lý do phê duyệt hoặc từ chối",
              "violationType": "OFF_TOPIC" | "HATE_SPEECH" | "SEXUAL_CONTENT" | "SPAM" | "NONE",
              "relevanceScore": 0.0-1.0
            }

            Chỉ trả về JSON, không có text khác.
            """;

        String prompt = instructions + "\n\nNội dung cần kiểm duyệt:\n\n" + content;

        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", prompt);

        Map<String, Object> contentMap = new HashMap<>();
        contentMap.put("role", "user");
        contentMap.put("parts", java.util.List.of(textPart));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", java.util.List.of(contentMap));

        try {
            String responseJson = webClient.post()
                    .uri("/models/" + geminiModel + ":generateContent?key=" + geminiApiKey)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(30))
                    .block();

            JsonNode jsonResponse = objectMapper.readTree(responseJson);
            JsonNode candidates = jsonResponse.get("candidates");
            if (candidates == null || !candidates.elements().hasNext()) {
                throw new RuntimeException("Gemini response has no candidates");
            }

            JsonNode firstCandidate = candidates.get(0);
            JsonNode parts = firstCandidate.path("content").path("parts");
            if (!parts.elements().hasNext()) {
                throw new RuntimeException("Gemini response has no parts");
            }

            String moderationJsonText = parts.get(0).path("text").asText();
            JsonNode moderationResult = objectMapper.readTree(moderationJsonText);

            ContentModerationResponse response = new ContentModerationResponse();
            response.setApproved(moderationResult.path("approved").asBoolean(false));
            response.setReason(moderationResult.path("reason").asText("Không rõ lý do"));
            response.setViolationType(moderationResult.path("violationType").asText("NONE"));
            response.setRelevanceScore(moderationResult.path("relevanceScore").asDouble(0.0));

            return response;
        } catch (Exception e) {
            log.error("Error moderating content with Gemini", e);
            throw new RuntimeException("Error moderating content with Gemini", e);
        }
    }

    private ContentModerationResponse ruleBasedModeration(String content) {
        ContentModerationResponse response = new ContentModerationResponse();
        String lowerContent = content.toLowerCase();

        // Check for off-topic keywords (negative)
        String[] offTopicKeywords = {
                "chính trị", "bầu cử", "đảng", "chính phủ",
                "cờ bạc", "casino", "đánh bạc", "lottery",
                "tôn giáo", "tín ngưỡng", "thờ cúng",
                "cryptocurrency", "bitcoin", "tiền ảo"
        };

        // Check for hate speech
        String[] hateSpeechKeywords = {
                "đồ ngu", "đồ chó", "đồ khùng", "thằng ngu",
                "đồ dốt", "đồ ngu dốt", "đồ đần"
        };

        // Check for spam indicators
        String[] spamKeywords = {
                "mua ngay", "giảm giá", "khuyến mãi", "sale",
                "click here", "link", "website", "www.",
                "call now", "gọi ngay", "hotline"
        };

        // Check relevance to gym/fitness
        String[] fitnessKeywords = {
                "gym", "tập luyện", "workout", "fitness",
                "sức khỏe", "dinh dưỡng", "nutrition",
                "protein", "cardio", "yoga", "pilates",
                "tăng cơ", "giảm cân", "phục hồi", "recovery"
        };

        // Check for off-topic
        for (String keyword : offTopicKeywords) {
            if (lowerContent.contains(keyword)) {
                response.setApproved(false);
                response.setReason("Nội dung không liên quan đến chủ đề gym/fitness");
                response.setViolationType("OFF_TOPIC");
                response.setRelevanceScore(0.2);
                return response;
            }
        }

        // Check for hate speech
        for (String keyword : hateSpeechKeywords) {
            if (lowerContent.contains(keyword)) {
                response.setApproved(false);
                response.setReason("Nội dung chứa từ ngữ xúc phạm, thù địch");
                response.setViolationType("HATE_SPEECH");
                response.setRelevanceScore(0.0);
                return response;
            }
        }

        // Check for spam
        int spamCount = 0;
        for (String keyword : spamKeywords) {
            if (lowerContent.contains(keyword)) {
                spamCount++;
            }
        }
        if (spamCount >= 2) {
            response.setApproved(false);
            response.setReason("Nội dung có dấu hiệu spam quảng cáo");
            response.setViolationType("SPAM");
            response.setRelevanceScore(0.3);
            return response;
        }

        // Calculate relevance score
        int fitnessCount = 0;
        for (String keyword : fitnessKeywords) {
            if (lowerContent.contains(keyword)) {
                fitnessCount++;
            }
        }
        double relevanceScore = Math.min(0.3 + (fitnessCount * 0.1), 1.0);

        // If relevance is too low, reject
        if (relevanceScore < 0.4 && content.length() > 50) {
            response.setApproved(false);
            response.setReason("Nội dung không đủ liên quan đến chủ đề gym/fitness");
            response.setViolationType("OFF_TOPIC");
            response.setRelevanceScore(relevanceScore);
            return response;
        }

        // Approved
        response.setApproved(true);
        response.setReason("Nội dung phù hợp");
        response.setViolationType("NONE");
        response.setRelevanceScore(relevanceScore);
        return response;
    }
}
