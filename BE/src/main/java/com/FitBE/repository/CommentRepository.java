package com.FitBE.repository;

import com.FitBE.entity.Comment;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import java.util.List;

public interface CommentRepository extends Neo4jRepository<Comment, String> {

    List<Comment> findByPostId(String postId);

}
