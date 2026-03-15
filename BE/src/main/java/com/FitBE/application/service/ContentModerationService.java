package com.FitBE.application.service;

import com.FitBE.dto.response.ContentModerationResponse;

public interface ContentModerationService {
    ContentModerationResponse moderateContent(String content);
}
