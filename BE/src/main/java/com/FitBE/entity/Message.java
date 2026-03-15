package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

@Node("Message")
@Data
public class Message {
    @Id
    private String id;

    private String content;
    private Long createdAt;
    private boolean read = false;

    @Relationship(type = "SENT", direction = Relationship.Direction.INCOMING)
    private User sender;

    @Relationship(type = "RECEIVED", direction = Relationship.Direction.INCOMING)
    private User receiver;
}

