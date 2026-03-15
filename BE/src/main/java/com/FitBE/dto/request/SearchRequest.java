package com.FitBE.dto.request;

import lombok.Data;

@Data
public class SearchRequest {
    private String query;
    private String type; // POST, USER, HASHTAG
    private int limit = 20;
}

