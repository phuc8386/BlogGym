package com.FitBE.application.service;

import com.FitBE.dto.request.MessageRequest;
import com.FitBE.dto.response.MessageResponse;

import java.util.List;

public interface MessageService {
    MessageResponse sendMessage(MessageRequest request, String senderId);
    List<MessageResponse> getConversation(String userId1, String userId2);
    List<MessageResponse> getUserMessages(String userId);
}

