package com.FitBE.dto.response;

import lombok.Data;

@Data
public class NutritionResponse {
    private String id;
    private String name;
    private Float calories;
    private String mealType;
    private String description;
    private Long createdAt;
}

