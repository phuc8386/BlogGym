package com.FitBE.dto.response;

import lombok.Data;

@Data
public class UserResponse {
    private String id;
    private String name;
    private String email;
    private String avatar;
    private String bio;
    private Long followersCount;
    private Long followingCount;
    private Long postsCount;
    private boolean isFollowing;
}
