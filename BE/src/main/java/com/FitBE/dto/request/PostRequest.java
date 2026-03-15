package com.FitBE.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class PostRequest {
    @NotBlank(message = "Content is mandatory")
    private String content;
    
    private List<String> images;
    private List<String> videos;
    private List<String> hashtags;
}

