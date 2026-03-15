package com.FitBE.application.service;

import com.FitBE.dto.response.NotificationResponse;

import java.util.List;

public interface NotificationService {
    List<NotificationResponse> getUserNotifications(String userId);
    void markAsRead(String notificationId, String userId);
    void markAllAsRead(String userId);
    Long getUnreadCount(String userId);
}

