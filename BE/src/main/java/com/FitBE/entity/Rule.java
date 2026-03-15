package com.FitBE.entity;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;

@Node("Rule")
@Data
public class Rule {
    @Id
    @NotBlank(message = "Rule ID is mandatory")
    private String ruleId;

    @NotBlank(message = "Content is mandatory")
    private String content;

    @NotBlank(message = "Created at is mandatory")
    private String createdAt;
}