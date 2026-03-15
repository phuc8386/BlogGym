package com.FitBE.application.service.impl;

import com.FitBE.application.service.UserService;
import com.FitBE.domain.repository.NotificationRepository;
import com.FitBE.domain.repository.UserRepository;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.entity.Notification;
import com.FitBE.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    @Override
    public UserResponse getUserProfile(String userId, String currentUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserResponse response = toUserResponse(user);
        
        // Check if current user is following this user
        if (currentUserId != null && !currentUserId.equals(userId)) {
            User currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null) {
                response.setFollowing(currentUser.getFollowing().stream()
                        .anyMatch(u -> u.getId().equals(userId)));
            }
        }

        return response;
    }

    @Override
    @Transactional
    public UserResponse followUser(String userId, String currentUserId) {
        if (userId.equals(currentUserId)) {
            throw new RuntimeException("You cannot follow yourself");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        // Check if already following
        boolean alreadyFollowing = currentUser.getFollowing().stream()
                .anyMatch(u -> u.getId().equals(userId));

        if (!alreadyFollowing) {
            currentUser.getFollowing().add(user);
            userRepository.save(currentUser);

            // Create notification
            createNotification(currentUserId, userId, "FOLLOW", null);
        }

        return getUserProfile(userId, currentUserId);
    }

    @Override
    @Transactional
    public UserResponse unfollowUser(String userId, String currentUserId) {
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        currentUser.getFollowing().removeIf(u -> u.getId().equals(userId));
        userRepository.save(currentUser);

        return getUserProfile(userId, currentUserId);
    }

    @Override
    public List<UserResponse> getFollowers(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getFollowers().stream()
                .map(this::toUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<UserResponse> getFollowing(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getFollowing().stream()
                .map(this::toUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserResponse updateProfile(String userId, String name, String bio, String avatar) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (name != null) user.setName(name);
        if (bio != null) user.setBio(bio);
        if (avatar != null) user.setAvatar(avatar);

        user = userRepository.save(user);
        return toUserResponse(user);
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

    private void createNotification(String fromUserId, String toUserId, String type, String postId) {
        User fromUser = userRepository.findById(fromUserId).orElse(null);
        User toUser = userRepository.findById(toUserId).orElse(null);

        if (fromUser != null && toUser != null) {
            Notification notification = new Notification();
            notification.setId(UUID.randomUUID().toString());
            notification.setType(type);
            notification.setMessage(fromUser.getName() + " followed you");
            notification.setCreatedAt(System.currentTimeMillis());
            notification.setRead(false);
            notification.setRecipient(toUser);
            notification.setFromUser(fromUser);
            notificationRepository.save(notification);
        }
    }
}

