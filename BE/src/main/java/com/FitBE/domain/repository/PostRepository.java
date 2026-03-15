package com.FitBE.domain.repository;

import com.FitBE.entity.Post;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PostRepository extends Neo4jRepository<Post, String> {
    
    @Query("MATCH (u:User)-[:FOLLOWS]->(f:User)-[:CREATED]->(p:Post) WHERE u.id = $userId RETURN p ORDER BY p.createdAt DESC")
    List<Post> findPostsByFollowing(@Param("userId") String userId);
    
    @Query("MATCH (p:Post) WHERE p.content CONTAINS $query RETURN p LIMIT $limit")
    List<Post> searchPosts(@Param("query") String query, @Param("limit") int limit);
    
    @Query("MATCH (p:Post)-[:TAGGED_WITH]->(h:Hashtag) WHERE h.id = $hashtag RETURN p ORDER BY p.createdAt DESC LIMIT $limit")
    List<Post> findPostsByHashtag(@Param("hashtag") String hashtag, @Param("limit") int limit);
    
    @Query("MATCH (u:User)-[:CREATED]->(p:Post) WHERE u.id = $userId RETURN p ORDER BY p.createdAt DESC")
    List<Post> findPostsByUser(@Param("userId") String userId);
    
    @Query("MATCH (p:Post) RETURN p ORDER BY p.createdAt DESC LIMIT $limit")
    List<Post> findRecentPosts(@Param("limit") int limit);
}

