package com.FitBE.application.service.impl;

import com.FitBE.application.service.MessageService;
import com.FitBE.domain.repository.MessageRepository;
import com.FitBE.domain.repository.UserRepository;
import com.FitBE.dto.request.MessageRequest;
import com.FitBE.dto.response.MessageResponse;
import com.FitBE.dto.response.UserResponse;
import com.FitBE.entity.Message;
import com.FitBE.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageServiceImpl implements MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public MessageResponse sendMessage(MessageRequest request, String senderId) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        Message message = new Message();
        message.setId(UUID.randomUUID().toString());
        message.setContent(request.getContent());
        message.setCreatedAt(System.currentTimeMillis());
        message.setRead(false);
        message.setSender(sender);
        message.setReceiver(receiver);

        message = messageRepository.save(message);

        MessageResponse response = toMessageResponse(message);

        // Send via WebSocket
        messagingTemplate.convertAndSendToUser(
                receiver.getId(),
                "/queue/messages",
                response
        );

        return response;
    }

    @Override
    public List<MessageResponse> getConversation(String userId1, String userId2) {
        List<Message> messages = messageRepository.findConversation(userId1, userId2);
        // Ensure relationships are loaded by fetching each message individually if needed
        return messages.stream()
                .map(message -> {
                    // If sender or receiver is null, try to fetch the message again to load relationships
                    if (message.getSender() == null || message.getReceiver() == null) {
                        message = messageRepository.findById(message.getId()).orElse(message);
                    }
                    return toMessageResponse(message);
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<MessageResponse> getUserMessages(String userId) {
        List<Message> messages = messageRepository.findMessagesByUser(userId);
        // Ensure relationships are loaded by fetching each message individually if needed
        return messages.stream()
                .map(message -> {
                    // If sender or receiver is null, try to fetch the message again to load relationships
                    if (message.getSender() == null || message.getReceiver() == null) {
                        message = messageRepository.findById(message.getId()).orElse(message);
                    }
                    return toMessageResponse(message);
                })
                .collect(Collectors.toList());
    }

    private MessageResponse toMessageResponse(Message message) {
        MessageResponse response = new MessageResponse();
        response.setId(message.getId());
        response.setContent(message.getContent());
        response.setCreatedAt(message.getCreatedAt());
        response.setRead(message.isRead());
        
        // Always set sender and receiver - create default if null
        if (message.getSender() != null) {
            response.setSender(toUserResponse(message.getSender()));
        } else {
            response.setSender(createDefaultUserResponse());
        }
        
        if (message.getReceiver() != null) {
            response.setReceiver(toUserResponse(message.getReceiver()));
        } else {
            response.setReceiver(createDefaultUserResponse());
        }
        
        return response;
    }

    private UserResponse toUserResponse(User user) {
        if (user == null) {
            return createDefaultUserResponse();
        }
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setAvatar(user.getAvatar());
        response.setBio(user.getBio());
        return response;
    }
    
    private UserResponse createDefaultUserResponse() {
        UserResponse response = new UserResponse();
        response.setId("unknown");
        response.setName("Unknown User");
        response.setEmail("");
        response.setAvatar("");
        response.setBio("");
        return response;
    }
}

