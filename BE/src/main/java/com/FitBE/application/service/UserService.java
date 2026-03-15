package com.FitBE.application.service;

import com.FitBE.dto.request.FollowRequest;
import com.FitBE.dto.response.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse getUserProfile(String userId, String currentUserId);
    UserResponse followUser(String userId, String currentUserId);
    UserResponse unfollowUser(String userId, String currentUserId);
    List<UserResponse> getFollowers(String userId);
    List<UserResponse> getFollowing(String userId);
    UserResponse updateProfile(String userId, String name, String bio, String avatar);
}

