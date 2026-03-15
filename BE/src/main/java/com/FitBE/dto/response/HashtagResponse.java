package com.FitBE.dto.response;

import lombok.Data;

@Data
public class HashtagResponse {
    private String id;
    private Long postCount;
    private Long createdAt;
}

