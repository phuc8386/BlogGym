package com.FitBE.presentation.controller;

import com.FitBE.application.service.UserService;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserProfile(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String currentUserId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(userService.getUserProfile(id, currentUserId));
    }

    @PostMapping("/{id}/follow")
    public ResponseEntity<UserResponse> followUser(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String currentUserId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(userService.followUser(id, currentUserId));
    }

    @PostMapping("/{id}/unfollow")
    public ResponseEntity<UserResponse> unfollowUser(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String currentUserId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(userService.unfollowUser(id, currentUserId));
    }

    @GetMapping("/{id}/followers")
    public ResponseEntity<List<UserResponse>> getFollowers(@PathVariable String id) {
        return ResponseEntity.ok(userService.getFollowers(id));
    }

    @GetMapping("/{id}/following")
    public ResponseEntity<List<UserResponse>> getFollowing(@PathVariable String id) {
        return ResponseEntity.ok(userService.getFollowing(id));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String bio,
            @RequestParam(required = false) String avatar,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(userService.updateProfile(userId, name, bio, avatar));
    }
}

