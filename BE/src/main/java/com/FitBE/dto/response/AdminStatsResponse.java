package com.FitBE.dto.response;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class AdminStatsResponse {
    private Long totalUsers;
    private Long totalPosts;
    private Long totalVisits;
    private List<Map<String, Object>> newPostsChart; // Last 7 days
    private List<Map<String, Object>> newUsersChart; // Last 7 days
}

