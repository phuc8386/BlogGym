package com.FitBE.dto.response;

import lombok.Data;

@Data
public class NotificationResponse {
    private String id;
    private String type; // LIKE, COMMENT, FOLLOW
    private String message;
    private Long createdAt;
    private boolean read;
    private UserResponse fromUser;
    private PostResponse relatedPost;
}

