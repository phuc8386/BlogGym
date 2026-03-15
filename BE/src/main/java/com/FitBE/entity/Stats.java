package com.FitBE.entity;

import jakarta.validation.constraints.*;
import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;
import jakarta.validation.constraints.Min;

@Node("Stats")
@Data
public class Stats {
    @Id
    @NotBlank(message = "Stats ID is mandatory")
    private String statsId;

    @NotNull(message = "Age is mandatory")
    @Min(value = 1, message = "Age must be greater than 0")
    private Integer age;

    @NotNull(message = "Weight is mandatory")
    @Min(value = 1, message = "Weight must be greater than 0")
    private Float weight;

    @NotNull(message = "Height is mandatory")
    @Min(value = 1, message = "Height must be greater than 0")
    private Float height;

    @NotBlank(message = "Gender is mandatory")
    private String gender;

    @NotNull(message = "BMI is mandatory")
    private Float bmi;

    @NotBlank(message = "Created at is mandatory")
    private String createdAt;

    @Relationship(type = "HAS_STATS", direction = Relationship.Direction.INCOMING)
    private User user;
}