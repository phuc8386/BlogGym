package com.FitBE.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FollowRequest {
    @NotBlank(message = "User ID to follow is mandatory")
    private String userId;
}

