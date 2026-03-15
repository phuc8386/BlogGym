package com.FitBE.domain.repository;

import com.FitBE.entity.Comment;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CommentRepository extends Neo4jRepository<Comment, String> {
    
    @Query("MATCH (c:Comment)-[:HAS_COMMENT]->(p:Post) WHERE p.id = $postId RETURN c ORDER BY c.createdAt ASC")
    List<Comment> findCommentsByPost(@Param("postId") String postId);
}

