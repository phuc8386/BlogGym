package com.FitBE.dto.response;

import lombok.Data;

@Data
public class CommentResponse {
    private String id;
    private String content;
    private Long createdAt;
    private UserResponse author;
    private String postId;
}
