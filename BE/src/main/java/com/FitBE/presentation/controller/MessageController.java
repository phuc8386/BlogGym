package com.FitBE.presentation.controller;

import com.FitBE.application.service.MessageService;
import com.FitBE.dto.request.MessageRequest;
import com.FitBE.dto.response.MessageResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping
    public ResponseEntity<MessageResponse> sendMessage(
            @Valid @RequestBody MessageRequest request,
            HttpServletRequest httpRequest) {
        String senderId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(messageService.sendMessage(request, senderId));
    }

    @GetMapping("/conversation/{userId}")
    public ResponseEntity<List<MessageResponse>> getConversation(
            @PathVariable String userId,
            HttpServletRequest httpRequest) {
        String currentUserId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(messageService.getConversation(currentUserId, userId));
    }

    @GetMapping
    public ResponseEntity<List<MessageResponse>> getUserMessages(HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(messageService.getUserMessages(userId));
    }
}

