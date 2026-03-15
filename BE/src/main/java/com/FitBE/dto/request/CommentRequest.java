package com.FitBE.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CommentRequest {
    @NotBlank(message = "Content is mandatory")
    private String content;
    
    @NotBlank(message = "Post ID is mandatory")
    private String postId;
}
