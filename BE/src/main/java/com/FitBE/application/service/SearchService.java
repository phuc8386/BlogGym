package com.FitBE.application.service;

import com.FitBE.dto.request.SearchRequest;
import com.FitBE.dto.response.SearchResponse;

public interface SearchService {
    SearchResponse search(SearchRequest request, String currentUserId);
}

