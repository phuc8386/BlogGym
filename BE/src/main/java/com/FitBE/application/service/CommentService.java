package com.FitBE.application.service;

import com.FitBE.dto.request.CommentRequest;
import com.FitBE.dto.response.CommentResponse;

import java.util.List;

public interface CommentService {
    CommentResponse createComment(CommentRequest request, String userId);
    List<CommentResponse> getPostComments(String postId);
    void deleteComment(String commentId, String userId);
}

