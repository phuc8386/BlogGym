package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.ArrayList;
import java.util.List;

@Node("Hashtag")
@Data
public class Hashtag {
    @Id
    private String id; // The hashtag name (e.g., "#fitness")

    private Long createdAt;
    private Long postCount; // Number of posts using this hashtag

    @Relationship(type = "TAGGED_WITH", direction = Relationship.Direction.INCOMING)
    private List<Post> posts = new ArrayList<>();
}

