package com.FitBE.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MessageRequest {
    @NotBlank(message = "Receiver ID is mandatory")
    private String receiverId;
    
    @NotBlank(message = "Content is mandatory")
    private String content;
}

