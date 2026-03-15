package com.FitBE.application.service.impl;

import com.FitBE.application.service.NotificationService;
import com.FitBE.domain.repository.NotificationRepository;
import com.FitBE.dto.response.NotificationResponse;
import com.FitBE.dto.response.PostResponse;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.entity.Notification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.neo4j.core.Neo4jTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final Neo4jTemplate neo4jTemplate;

    @Override
    public List<NotificationResponse> getUserNotifications(String userId) {
        List<Notification> notifications = notificationRepository.findNotificationsByUser(userId, 50);
        return notifications.stream()
                .map(this::toNotificationResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void markAsRead(String notificationId, String userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getRecipient().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(String userId) {
        List<Notification> notifications = notificationRepository.findNotificationsByUser(userId, 1000);
        notifications.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Override
    public Long getUnreadCount(String userId) {
        return notificationRepository.countUnreadNotifications(userId);
    }

    private NotificationResponse toNotificationResponse(Notification notification) {
        NotificationResponse response = new NotificationResponse();
        response.setId(notification.getId());
        response.setType(notification.getType());
        response.setMessage(notification.getMessage());
        response.setCreatedAt(notification.getCreatedAt());
        response.setRead(notification.isRead());

        if (notification.getFromUser() != null) {
            UserResponse fromUser = new UserResponse();
            fromUser.setId(notification.getFromUser().getId());
            fromUser.setName(notification.getFromUser().getName());
            fromUser.setAvatar(notification.getFromUser().getAvatar());
            response.setFromUser(fromUser);
        }

        if (notification.getRelatedPost() != null) {
            PostResponse post = new PostResponse();
            post.setId(notification.getRelatedPost().getId());
            post.setContent(notification.getRelatedPost().getContent());
            response.setRelatedPost(post);
        }

        return response;
    }
}

