package com.FitBE.presentation.controller;

import com.FitBE.application.service.PostService;
import com.FitBE.dto.request.PostRequest;
import com.FitBE.dto.request.UpdatePostRequest;
import com.FitBE.dto.response.PostResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping
    public ResponseEntity<PostResponse> createPost(
            @Valid @RequestBody PostRequest request,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(postService.createPost(request, userId));
    }

    @GetMapping
    public ResponseEntity<List<PostResponse>> getAllPosts(HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        // Allow null userId for unauthenticated users viewing posts
        return ResponseEntity.ok(postService.getAllPosts(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> getPost(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(postService.getPostById(id, userId));
    }

    @GetMapping("/feed")
    public ResponseEntity<List<PostResponse>> getHomeFeed(HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        // Allow null userId for unauthenticated users viewing home feed
        return ResponseEntity.ok(postService.getHomeFeed(userId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PostResponse>> getUserPosts(
            @PathVariable String userId,
            HttpServletRequest httpRequest) {
        String currentUserId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(postService.getUserPosts(userId, currentUserId));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<PostResponse> likePost(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(postService.likePost(id, userId));
    }

    @PostMapping("/{id}/unlike")
    public ResponseEntity<PostResponse> unlikePost(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(postService.unlikePost(id, userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PostResponse> updatePost(
            @PathVariable String id,
            @Valid @RequestBody UpdatePostRequest request,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(postService.updatePost(id, userId, request.getContent()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        postService.deletePost(id, userId);
        return ResponseEntity.ok().build();
    }
}

