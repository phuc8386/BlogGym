package com.FitBE.application.service;

import com.FitBE.dto.request.NutritionRequest;
import com.FitBE.dto.response.NutritionResponse;

import java.util.List;

public interface NutritionService {
    NutritionResponse addNutrition(NutritionRequest request, String userId);
    List<NutritionResponse> getUserNutritions(String userId);
    void deleteNutrition(String nutritionId, String userId);
}

