package com.FitBE.presentation.controller;

import com.FitBE.application.service.NutritionService;
import com.FitBE.dto.request.NutritionRequest;
import com.FitBE.dto.response.NutritionResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/nutrition")
@RequiredArgsConstructor
public class NutritionController {

    private final NutritionService nutritionService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping
    public ResponseEntity<NutritionResponse> addNutrition(
            @Valid @RequestBody NutritionRequest request,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(nutritionService.addNutrition(request, userId));
    }

    @GetMapping
    public ResponseEntity<List<NutritionResponse>> getUserNutritions(HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(nutritionService.getUserNutritions(userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNutrition(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        nutritionService.deleteNutrition(id, userId);
        return ResponseEntity.ok().build();
    }
}

