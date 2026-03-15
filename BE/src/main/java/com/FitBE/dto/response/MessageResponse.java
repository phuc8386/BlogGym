package com.FitBE.dto.response;

import lombok.Data;

@Data
public class MessageResponse {
    private String id;
    private String content;
    private Long createdAt;
    private boolean read;
    private UserResponse sender;
    private UserResponse receiver;
}

