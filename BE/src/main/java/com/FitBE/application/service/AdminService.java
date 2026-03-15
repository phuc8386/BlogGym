package com.FitBE.application.service;

import com.FitBE.dto.response.AdminStatsResponse;
import com.FitBE.dto.response.PostResponse;
import com.FitBE.dto.response.UserResponse;

import java.util.List;

public interface AdminService {
    AdminStatsResponse getStats();
    List<UserResponse> getAllUsers();
    UserResponse updateUser(String userId, String name, String email, String role, boolean enabled);
    void deleteUser(String userId);
    List<PostResponse> getAllPosts();
    PostResponse updatePost(String postId, String content);
    void deletePost(String postId);
}

