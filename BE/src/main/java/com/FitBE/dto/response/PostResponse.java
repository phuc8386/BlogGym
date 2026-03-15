package com.FitBE.dto.response;

import lombok.Data;

import java.util.List;

@Data
public class PostResponse {
    private String id;
    private String content;
    private Long createdAt;
    private List<String> images;
    private List<String> videos;
    private List<String> hashtags;
    private UserResponse author;
    private Long likesCount;
    private Long commentsCount;
    private boolean isLiked;
}
