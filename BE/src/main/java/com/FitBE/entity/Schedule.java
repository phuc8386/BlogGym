package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

@Node("Schedule")
@Data
public class Schedule {
    @Id
    private String id;

    private String monday;
    private String tuesday;
    private String wednesday;
    private String thursday;
    private String friday;
    private String saturday;
    private String sunday;
    private Long createdAt;

    @Relationship(type = "HAS_SCHEDULE", direction = Relationship.Direction.INCOMING)
    private User user;
}