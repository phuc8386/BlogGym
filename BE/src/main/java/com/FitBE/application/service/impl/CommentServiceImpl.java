package com.FitBE.application.service.impl;

import com.FitBE.application.service.CommentService;
import com.FitBE.domain.repository.*;
import com.FitBE.dto.request.CommentRequest;
import com.FitBE.dto.response.CommentResponse;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.entity.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    @Override
    @Transactional
    public CommentResponse createComment(CommentRequest request, String userId) {
        Post post = postRepository.findById(request.getPostId())
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User author = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Comment comment = new Comment();
        comment.setId(UUID.randomUUID().toString());
        comment.setContent(request.getContent());
        comment.setCreatedAt(System.currentTimeMillis());
        comment.setPost(post);
        comment.setAuthor(author);

        comment = commentRepository.save(comment);

        // Create notification
        if (post.getAuthor() != null && !post.getAuthor().getId().equals(userId)) {
            createNotification(userId, post.getAuthor().getId(), "COMMENT", post.getId());
        }

        return toCommentResponse(comment);
    }

    @Override
    public List<CommentResponse> getPostComments(String postId) {
        List<Comment> comments = commentRepository.findCommentsByPost(postId);
        // Ensure author is loaded by fetching each comment individually if needed
        return comments.stream()
                .map(comment -> {
                    // If author is null, try to fetch the comment again to load relationships
                    if (comment.getAuthor() == null) {
                        comment = commentRepository.findById(comment.getId()).orElse(comment);
                    }
                    return toCommentResponse(comment);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteComment(String commentId, String userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (comment.getAuthor() == null || !comment.getAuthor().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own comments");
        }

        commentRepository.delete(comment);
    }

    private CommentResponse toCommentResponse(Comment comment) {
        CommentResponse response = new CommentResponse();
        response.setId(comment.getId());
        response.setContent(comment.getContent());
        response.setCreatedAt(comment.getCreatedAt());
        response.setPostId(comment.getPost() != null ? comment.getPost().getId() : "");
        
        // Always set author - if null, create a default user response
        if (comment.getAuthor() != null) {
            response.setAuthor(toUserResponse(comment.getAuthor()));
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
        
        return response;
    }

    private UserResponse toUserResponse(User user) {
        if (user == null) {
            // Return default user if null
            UserResponse defaultUser = new UserResponse();
            defaultUser.setId("unknown");
            defaultUser.setName("Unknown User");
            defaultUser.setEmail("");
            defaultUser.setAvatar("");
            defaultUser.setBio("");
            return defaultUser;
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
        User fromUser = userRepository.findById(fromUserId).orElse(null);
        User toUser = userRepository.findById(toUserId).orElse(null);
        Post post = postRepository.findById(postId).orElse(null);

        if (fromUser != null && toUser != null) {
            Notification notification = new Notification();
            notification.setId(UUID.randomUUID().toString());
            notification.setType(type);
            notification.setMessage(type.equals("LIKE") ? fromUser.getName() + " liked your post" :
                    type.equals("COMMENT") ? fromUser.getName() + " commented on your post" :
                    fromUser.getName() + " followed you");
            notification.setCreatedAt(System.currentTimeMillis());
            notification.setRead(false);
            notification.setRecipient(toUser);
            notification.setFromUser(fromUser);
            notification.setRelatedPost(post);
            notificationRepository.save(notification);
        }
    }
}

