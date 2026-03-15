package com.FitBE.application.service.impl;

import com.FitBE.application.service.NutritionService;
import com.FitBE.domain.repository.NutritionRepository;
import com.FitBE.domain.repository.UserRepository;
import com.FitBE.dto.request.NutritionRequest;
import com.FitBE.dto.response.NutritionResponse;
import com.FitBE.entity.Nutrition;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NutritionServiceImpl implements NutritionService {

    private final NutritionRepository nutritionRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public NutritionResponse addNutrition(NutritionRequest request, String userId) {
        // Validate user exists
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found");
        }

        Nutrition nutrition = new Nutrition();
        nutrition.setId(UUID.randomUUID().toString());
        nutrition.setName(request.getName());
        nutrition.setCalories(request.getCalories());
        nutrition.setMealType(request.getMealType());
        nutrition.setDescription(request.getDescription());
        nutrition.setCreatedAt(System.currentTimeMillis());
        
        // Save nutrition first
        nutrition = nutritionRepository.save(nutrition);
        
        // Create HAS_NUTRITION relationship using repository query
        nutritionRepository.createRelationship(userId, nutrition.getId());
        
        return toNutritionResponse(nutrition);
    }

    @Override
    public List<NutritionResponse> getUserNutritions(String userId) {
        List<Nutrition> nutritions = nutritionRepository.findNutritionsByUser(userId);
        return nutritions.stream()
                .map(this::toNutritionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteNutrition(String nutritionId, String userId) {
        Nutrition nutrition = nutritionRepository.findById(nutritionId)
                .orElseThrow(() -> new RuntimeException("Nutrition not found"));

        if (!nutrition.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own nutrition records");
        }

        nutritionRepository.delete(nutrition);
    }

    private NutritionResponse toNutritionResponse(Nutrition nutrition) {
        NutritionResponse response = new NutritionResponse();
        response.setId(nutrition.getId());
        response.setName(nutrition.getName());
        response.setCalories(nutrition.getCalories());
        response.setMealType(nutrition.getMealType());
        response.setDescription(nutrition.getDescription());
        response.setCreatedAt(nutrition.getCreatedAt());
        return response;
    }
}

