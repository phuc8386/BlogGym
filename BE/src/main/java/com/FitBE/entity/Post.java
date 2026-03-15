package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.ArrayList;
import java.util.List;

@Node("Post")
@Data
public class Post {

    @Id
    private String id;

    private String content;
    private Long createdAt;
    private List<String> images; // URLs of images
    private List<String> videos; // URLs of videos
    private List<String> hashtags; // Hashtags

    // Relationships
    @Relationship(type = "CREATED", direction = Relationship.Direction.INCOMING)
    private User author;

    @Relationship(type = "LIKED", direction = Relationship.Direction.INCOMING)
    private List<User> likedBy = new ArrayList<>();

    @Relationship(type = "HAS_COMMENT", direction = Relationship.Direction.OUTGOING)
    private List<Comment> comments = new ArrayList<>();

    @Relationship(type = "TAGGED_WITH", direction = Relationship.Direction.OUTGOING)
    private List<Hashtag> tags = new ArrayList<>();
}
