package com.FitBE.application.service;

import com.FitBE.dto.request.*;
import com.FitBE.dto.response.AuthResponse;
import com.FitBE.dto.response.UserResponse;

public interface AuthenticationService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void forgotPassword(ForgotPasswordRequest request);
    void resetPassword(ResetPasswordRequest request);
    UserResponse getCurrentUser(String email);
}

