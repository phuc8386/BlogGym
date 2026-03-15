package com.FitBE.dto.request;

import jakarta.validation.constraints.Email;
import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    
    @Email(message = "Email should be valid")
    private String email;
    
    private String role; // USER, ADMIN
    
    private Boolean enabled;
}
