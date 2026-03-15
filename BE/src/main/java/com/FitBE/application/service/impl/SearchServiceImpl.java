package com.FitBE.application.service.impl;

import com.FitBE.application.service.SearchService;
import com.FitBE.domain.repository.*;
import com.FitBE.dto.request.SearchRequest;
import com.FitBE.dto.response.*;
import com.FitBE.entity.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SearchServiceImpl implements SearchService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final HashtagRepository hashtagRepository;

    @Override
    public SearchResponse search(SearchRequest request, String currentUserId) {
        SearchResponse response = new SearchResponse();
        String query = request.getQuery().toLowerCase();

        if (request.getType() == null || request.getType().equals("POST") || request.getType().equals("ALL")) {
            List<Post> posts = postRepository.searchPosts(query, request.getLimit());
            response.setPosts(posts.stream()
                    .map(post -> toPostResponse(post, currentUserId))
                    .collect(Collectors.toList()));
        }

        if (request.getType() == null || request.getType().equals("USER") || request.getType().equals("ALL")) {
            List<User> users = userRepository.searchUsers(query, request.getLimit());
            response.setUsers(users.stream()
                    .map(this::toUserResponse)
                    .collect(Collectors.toList()));
        }

        if (request.getType() == null || request.getType().equals("HASHTAG") || request.getType().equals("ALL")) {
            List<Hashtag> hashtags = hashtagRepository.searchHashtags(query, request.getLimit());
            response.setHashtags(hashtags.stream()
                    .map(this::toHashtagResponse)
                    .collect(Collectors.toList()));
        }

        return response;
    }

    private PostResponse toPostResponse(Post post, String currentUserId) {
        PostResponse response = new PostResponse();
        response.setId(post.getId());
        response.setContent(post.getContent());
        response.setCreatedAt(post.getCreatedAt());
        response.setHashtags(post.getHashtags());
        
        // Always set author - if null, create a default user response
        if (post.getAuthor() != null) {
            UserResponse author = new UserResponse();
            author.setId(post.getAuthor().getId());
            author.setName(post.getAuthor().getName());
            author.setAvatar(post.getAuthor().getAvatar());
            response.setAuthor(author);
        } else {
            // Create a default user response to prevent null errors in frontend
            UserResponse defaultAuthor = new UserResponse();
            defaultAuthor.setId("unknown");
            defaultAuthor.setName("Unknown User");
            defaultAuthor.setEmail("");
            defaultAuthor.setAvatar("");
            defaultAuthor.setBio("");
            response.setAuthor(defaultAuthor);
        }
        
        return response;
    }

    private UserResponse toUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setAvatar(user.getAvatar());
        response.setBio(user.getBio());
        return response;
    }

    private HashtagResponse toHashtagResponse(Hashtag hashtag) {
        HashtagResponse response = new HashtagResponse();
        response.setId(hashtag.getId());
        response.setPostCount(hashtag.getPostCount());
        response.setCreatedAt(hashtag.getCreatedAt());
        return response;
    }
}

