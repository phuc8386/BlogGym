package com.FitBE.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class NutritionRequest {
    @NotBlank(message = "Name is mandatory")
    private String name;
    
    @NotNull(message = "Calories is mandatory")
    @Min(value = 0, message = "Calories must be non-negative")
    private Float calories;
    
    @NotBlank(message = "Meal type is mandatory")
    private String mealType; // BREAKFAST, LUNCH, DINNER, SNACK
    
    private String description;
}

