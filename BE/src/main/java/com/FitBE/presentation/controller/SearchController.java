package com.FitBE.presentation.controller;

import com.FitBE.application.service.SearchService;
import com.FitBE.dto.request.SearchRequest;
import com.FitBE.dto.response.SearchResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;
    private final JwtTokenProvider jwtTokenProvider;

    @GetMapping
    public ResponseEntity<SearchResponse> search(
            @RequestParam String query,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "20") int limit,
            HttpServletRequest httpRequest) {
        SearchRequest request = new SearchRequest();
        request.setQuery(query);
        request.setType(type);
        request.setLimit(limit);
        
        String currentUserId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(searchService.search(request, currentUserId));
    }
}

