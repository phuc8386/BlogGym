package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

@Node("Nutrition")
@Data
public class Nutrition {
    @Id
    private String id;

    private String name;
    private Float calories;
    private String mealType; // BREAKFAST, LUNCH, DINNER, SNACK
    private Long createdAt;
    private String description;

    @Relationship(type = "HAS_NUTRITION", direction = Relationship.Direction.INCOMING)
    private User user;
}