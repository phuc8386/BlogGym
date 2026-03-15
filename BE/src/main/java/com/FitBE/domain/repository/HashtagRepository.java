package com.FitBE.domain.repository;

import com.FitBE.entity.Hashtag;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HashtagRepository extends Neo4jRepository<Hashtag, String> {
    Optional<Hashtag> findById(String id);
    
    @Query("MATCH (h:Hashtag) WHERE h.id CONTAINS $query RETURN h LIMIT $limit")
    List<Hashtag> searchHashtags(@Param("query") String query, @Param("limit") int limit);
}

