package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.ArrayList;
import java.util.List;

@Node("User")
@Data
public class User {

    @Id
    private String id;

    private String name;
    private String email;
    private String password;
    private String avatar;
    private String bio;
    private String role; // USER, ADMIN
    private boolean enabled = true;
    private Long createdAt;
    private String resetPasswordToken;
    private Long resetPasswordTokenExpiry;

    // Relationships
    @Relationship(type = "FOLLOWS", direction = Relationship.Direction.OUTGOING)
    private List<User> following = new ArrayList<>();

    @Relationship(type = "FOLLOWS", direction = Relationship.Direction.INCOMING)
    private List<User> followers = new ArrayList<>();

    @Relationship(type = "CREATED", direction = Relationship.Direction.OUTGOING)
    private List<Post> posts = new ArrayList<>();

    @Relationship(type = "LIKED", direction = Relationship.Direction.OUTGOING)
    private List<Post> likedPosts = new ArrayList<>();

    @Relationship(type = "HAS_SCHEDULE", direction = Relationship.Direction.OUTGOING)
    private List<Schedule> schedules = new ArrayList<>();

    @Relationship(type = "HAS_NUTRITION", direction = Relationship.Direction.OUTGOING)
    private List<Nutrition> nutritions = new ArrayList<>();

}
