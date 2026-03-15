package com.FitBE.application.service.impl;

import com.FitBE.application.service.AdminService;
import com.FitBE.application.service.ContentModerationService;
import com.FitBE.domain.repository.*;
import com.FitBE.dto.response.AdminStatsResponse;
import com.FitBE.dto.response.ContentModerationResponse;
import com.FitBE.dto.response.PostResponse;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.entity.Post;
import com.FitBE.entity.User;
import com.FitBE.exception.ContentModerationException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final PageVisitRepository pageVisitRepository;
    private final ContentModerationService contentModerationService;

    @Override
    public AdminStatsResponse getStats() {
        AdminStatsResponse response = new AdminStatsResponse();
        
        response.setTotalUsers(userRepository.count());
        response.setTotalPosts(postRepository.count());
        
        // Last 7 days visits
        long sevenDaysAgo = System.currentTimeMillis() - (7 * 24 * 60 * 60 * 1000L);
        response.setTotalVisits(pageVisitRepository.countVisitsSince(sevenDaysAgo));

        // Charts for last 7 days
        response.setNewPostsChart(getNewPostsChart());
        response.setNewUsersChart(getNewUsersChart());

        return response;
    }

    @Override
    public List<UserResponse> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream()
                .map(this::toUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserResponse updateUser(String userId, String name, String email, String role, boolean enabled) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (name != null) user.setName(name);
        if (email != null) user.setEmail(email);
        if (role != null) user.setRole(role);
        user.setEnabled(enabled);

        user = userRepository.save(user);
        return toUserResponse(user);
    }

    @Override
    @Transactional
    public void deleteUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
    }

    @Override
    public List<PostResponse> getAllPosts() {
        List<Post> posts = postRepository.findAll();
        return posts.stream()
                .map(post -> toPostResponse(post, null))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PostResponse updatePost(String postId, String content) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (content != null) {
            // Content moderation for admin updates
            ContentModerationResponse moderationResult = contentModerationService.moderateContent(content);
            if (!moderationResult.isApproved()) {
                throw new ContentModerationException(
                        "Nội dung bài viết không phù hợp: " + moderationResult.getReason(),
                        moderationResult.getReason(),
                        moderationResult.getViolationType()
                );
            }
            post.setContent(content);
        }
        post = postRepository.save(post);

        return toPostResponse(post, null);
    }

    @Override
    @Transactional
    public void deletePost(String postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        postRepository.delete(post);
    }

    private List<Map<String, Object>> getNewPostsChart() {
        List<Map<String, Object>> chart = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            long startOfDay = date.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
            long endOfDay = date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
            
            // This would need a custom query in PostRepository
            // For now, returning placeholder
            Map<String, Object> dayData = new HashMap<>();
            dayData.put("date", date.toString());
            dayData.put("count", 0L);
            chart.add(dayData);
        }
        return chart;
    }

    private List<Map<String, Object>> getNewUsersChart() {
        List<Map<String, Object>> chart = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            long startOfDay = date.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
            long endOfDay = date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
            
            // This would need a custom query in UserRepository
            // For now, returning placeholder
            Map<String, Object> dayData = new HashMap<>();
            dayData.put("date", date.toString());
            dayData.put("count", 0L);
            chart.add(dayData);
        }
        return chart;
    }

    private UserResponse toUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setAvatar(user.getAvatar());
        response.setBio(user.getBio());
        response.setFollowersCount(userRepository.countFollowers(user.getId()));
        response.setFollowingCount(userRepository.countFollowing(user.getId()));
        response.setPostsCount(userRepository.countPosts(user.getId()));
        return response;
    }

    private PostResponse toPostResponse(Post post, String currentUserId) {
        PostResponse response = new PostResponse();
        response.setId(post.getId());
        response.setContent(post.getContent());
        response.setCreatedAt(post.getCreatedAt());
        response.setHashtags(post.getHashtags());
        
        // Always set author - if null, create a default user response
        if (post.getAuthor() != null) {
            UserResponse author = new UserResponse();
            author.setId(post.getAuthor().getId());
            author.setName(post.getAuthor().getName());
            author.setAvatar(post.getAuthor().getAvatar());
            response.setAuthor(author);
        } else {
            // Create a default user response to prevent null errors in frontend
            UserResponse defaultAuthor = new UserResponse();
            defaultAuthor.setId("unknown");
            defaultAuthor.setName("Unknown User");
            defaultAuthor.setEmail("");
            defaultAuthor.setAvatar("");
            defaultAuthor.setBio("");
            response.setAuthor(defaultAuthor);
        }
        
        response.setLikesCount(post.getLikedBy() != null ? (long) post.getLikedBy().size() : 0L);
        return response;
    }
}

