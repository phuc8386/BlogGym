package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

@Node("Comment")
@Data
public class Comment {

    @Id
    private String id;

    private String content;
    private Long createdAt;

    // Relationships
    @Relationship(type = "HAS_COMMENT", direction = Relationship.Direction.INCOMING)
    private Post post;

    @Relationship(type = "COMMENTED", direction = Relationship.Direction.INCOMING)
    private User author;
}
