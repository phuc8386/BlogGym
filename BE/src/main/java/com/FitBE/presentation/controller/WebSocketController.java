package com.FitBE.presentation.controller;

import com.FitBE.application.service.MessageService;
import com.FitBE.dto.request.MessageRequest;
import com.FitBE.dto.response.MessageResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class WebSocketController {

    private final MessageService messageService;
    private final JwtTokenProvider jwtTokenProvider;

    @MessageMapping("/chat.send")
    public MessageResponse sendMessage(
            @Payload MessageRequest request,
            SimpMessageHeaderAccessor headerAccessor) {
        Authentication auth = (Authentication) headerAccessor.getUser();
        if (auth == null) {
            throw new RuntimeException("Unauthorized");
        }
        
        // Extract userId from token in header
        String token = headerAccessor.getFirstNativeHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
            String senderId = jwtTokenProvider.getUserIdFromToken(token);
            return messageService.sendMessage(request, senderId);
        }
        
        throw new RuntimeException("Invalid token");
    }
}

