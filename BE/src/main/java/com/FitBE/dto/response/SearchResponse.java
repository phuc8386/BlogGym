package com.FitBE.dto.response;

import lombok.Data;

import java.util.List;

@Data
public class SearchResponse {
    private List<PostResponse> posts;
    private List<UserResponse> users;
    private List<HashtagResponse> hashtags;
}

