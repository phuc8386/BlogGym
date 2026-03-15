package com.FitBE.presentation.controller;

import com.FitBE.application.service.CommentService;
import com.FitBE.dto.request.CommentRequest;
import com.FitBE.dto.response.CommentResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping
    public ResponseEntity<CommentResponse> createComment(
            @Valid @RequestBody CommentRequest request,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(commentService.createComment(request, userId));
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<List<CommentResponse>> getPostComments(@PathVariable String postId) {
        return ResponseEntity.ok(commentService.getPostComments(postId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        commentService.deleteComment(id, userId);
        return ResponseEntity.ok().build();
    }
}

