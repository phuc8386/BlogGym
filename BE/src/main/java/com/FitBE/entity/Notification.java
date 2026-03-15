package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

@Node("Notification")
@Data
public class Notification {
    @Id
    private String id;

    private String type; // LIKE, COMMENT, FOLLOW
    private String message;
    private Long createdAt;
    private boolean read = false;

    @Relationship(type = "RECEIVED", direction = Relationship.Direction.INCOMING)
    private User recipient;

    @Relationship(type = "FROM", direction = Relationship.Direction.INCOMING)
    private User fromUser;

    @Relationship(type = "RELATED_TO_POST", direction = Relationship.Direction.OUTGOING)
    private Post relatedPost;
}

