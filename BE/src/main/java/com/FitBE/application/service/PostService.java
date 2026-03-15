package com.FitBE.application.service;

import com.FitBE.dto.request.PostRequest;
import com.FitBE.dto.response.PostResponse;

import java.util.List;

public interface PostService {
    PostResponse createPost(PostRequest request, String userId);
    PostResponse getPostById(String postId, String currentUserId);
    List<PostResponse> getAllPosts(String currentUserId);
    List<PostResponse> getHomeFeed(String userId);
    List<PostResponse> getUserPosts(String userId, String currentUserId);
    PostResponse likePost(String postId, String userId);
    PostResponse unlikePost(String postId, String userId);
    PostResponse updatePost(String postId, String userId, String content);
    void deletePost(String postId, String userId);
}

