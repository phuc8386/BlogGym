package com.FitBE.application.service.impl;

import com.FitBE.application.service.ContentModerationService;
import com.FitBE.application.service.PostService;
import com.FitBE.domain.repository.*;
import com.FitBE.dto.request.PostRequest;
import com.FitBE.dto.response.ContentModerationResponse;
import com.FitBE.dto.response.PostResponse;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.entity.*;
import com.FitBE.exception.ContentModerationException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final HashtagRepository hashtagRepository;
    private final CommentRepository commentRepository;
    private final ContentModerationService contentModerationService;

    @Override
    @Transactional
    public PostResponse createPost(PostRequest request, String userId) {
        User author = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Content moderation
        ContentModerationResponse moderationResult = contentModerationService.moderateContent(request.getContent());
        if (!moderationResult.isApproved()) {
            throw new ContentModerationException(
                    "Nội dung bài viết không phù hợp: " + moderationResult.getReason(),
                    moderationResult.getReason(),
                    moderationResult.getViolationType()
            );
        }

        Post post = new Post();
        post.setId(UUID.randomUUID().toString());
        post.setContent(request.getContent());
        post.setImages(request.getImages() != null ? request.getImages() : new ArrayList<>());
        post.setVideos(request.getVideos() != null ? request.getVideos() : new ArrayList<>());
        post.setHashtags(request.getHashtags() != null ? request.getHashtags() : new ArrayList<>());
        post.setCreatedAt(System.currentTimeMillis());
        post.setAuthor(author);

        // Create/update hashtags first
        List<Hashtag> tagEntities = new ArrayList<>();
        if (request.getHashtags() != null && !request.getHashtags().isEmpty()) {
            for (String tagName : request.getHashtags()) {
                String normalizedTag = tagName.startsWith("#") ? tagName : "#" + tagName;
                Hashtag hashtag = hashtagRepository.findById(normalizedTag)
                        .orElseGet(() -> {
                            Hashtag h = new Hashtag();
                            h.setId(normalizedTag);
                            h.setCreatedAt(System.currentTimeMillis());
                            h.setPostCount(0L);
                            return h;
                        });
                hashtag.setPostCount(hashtag.getPostCount() + 1);
                hashtag = hashtagRepository.save(hashtag);
                tagEntities.add(hashtag);
            }
        }
        
        // Set tags to create TAGGED_WITH relationships
        post.setTags(tagEntities);
        post = postRepository.save(post);

        return toPostResponse(post, userId);
    }

    @Override
    public PostResponse getPostById(String postId, String currentUserId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        return toPostResponse(post, currentUserId);
    }

    @Override
    public List<PostResponse> getAllPosts(String currentUserId) {
        List<Post> posts = postRepository.findRecentPosts(50);
        // Ensure author is loaded by fetching each post individually if needed
        return posts.stream()
                .map(post -> {
                    // If author is null, try to fetch the post again to load relationships
                    if (post.getAuthor() == null) {
                        post = postRepository.findById(post.getId()).orElse(post);
                    }
                    return toPostResponse(post, currentUserId);
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponse> getHomeFeed(String userId) {
        List<Post> posts;
        if (userId != null) {
            posts = postRepository.findPostsByFollowing(userId);
            if (posts.isEmpty()) {
                posts = postRepository.findRecentPosts(20);
            }
        } else {
            posts = postRepository.findRecentPosts(20);
        }
        // Ensure author is loaded by fetching each post individually if needed
        return posts.stream()
                .map(post -> {
                    // If author is null, try to fetch the post again to load relationships
                    if (post.getAuthor() == null) {
                        post = postRepository.findById(post.getId()).orElse(post);
                    }
                    return toPostResponse(post, userId);
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponse> getUserPosts(String userId, String currentUserId) {
        List<Post> posts = postRepository.findPostsByUser(userId);
        return posts.stream()
                .map(post -> toPostResponse(post, currentUserId))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PostResponse likePost(String postId, String userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if already liked
        boolean alreadyLiked = post.getLikedBy() != null && post.getLikedBy().stream()
                .filter(u -> u != null && u.getId() != null)
                .anyMatch(u -> u.getId().equals(userId));

        if (!alreadyLiked) {
            if (post.getLikedBy() == null) {
                post.setLikedBy(new ArrayList<>());
            }
            post.getLikedBy().add(user);
            postRepository.save(post);
            if (post.getAuthor() != null) {
                createNotification(userId, post.getAuthor().getId(), "LIKE", postId);
            }
        }

        return toPostResponse(post, userId);
    }

    @Override
    @Transactional
    public PostResponse unlikePost(String postId, String userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        post.getLikedBy().removeIf(u -> u.getId().equals(userId));
        postRepository.save(post);

        return toPostResponse(post, userId);
    }

    @Override
    @Transactional
    public PostResponse updatePost(String postId, String userId, String content) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (post.getAuthor() == null || !post.getAuthor().getId().equals(userId)) {
            throw new RuntimeException("You can only update your own posts");
        }

        if (content != null && !content.trim().isEmpty()) {
            // Content moderation
            ContentModerationResponse moderationResult = contentModerationService.moderateContent(content);
            if (!moderationResult.isApproved()) {
                throw new ContentModerationException(
                        "Nội dung bài viết không phù hợp: " + moderationResult.getReason(),
                        moderationResult.getReason(),
                        moderationResult.getViolationType()
                );
            }
            post.setContent(content);
            post = postRepository.save(post);
        }

        return toPostResponse(post, userId);
    }

    @Override
    @Transactional
    public void deletePost(String postId, String userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (post.getAuthor() == null || !post.getAuthor().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own posts");
        }

        postRepository.delete(post);
    }

    private PostResponse toPostResponse(Post post, String currentUserId) {
        PostResponse response = new PostResponse();
        response.setId(post.getId());
        response.setContent(post.getContent());
        response.setCreatedAt(post.getCreatedAt());
        response.setImages(post.getImages());
        response.setVideos(post.getVideos());
        response.setHashtags(post.getHashtags());
        
        // Always set author - if null, create a default user response
        if (post.getAuthor() != null) {
            response.setAuthor(toUserResponse(post.getAuthor()));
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
        response.setCommentsCount((long) commentRepository.findCommentsByPost(post.getId()).size());
        response.setLiked(currentUserId != null && post.getLikedBy() != null && post.getLikedBy().stream()
                .filter(u -> u != null && u.getId() != null)
                .anyMatch(u -> u.getId().equals(currentUserId)));
        return response;
    }

    private UserResponse toUserResponse(User user) {
        if (user == null) {
            return null;
        }
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setAvatar(user.getAvatar());
        response.setBio(user.getBio());
        return response;
    }

    private void createNotification(String fromUserId, String toUserId, String type, String postId) {
        // Implementation will be added in NotificationService
    }
}

