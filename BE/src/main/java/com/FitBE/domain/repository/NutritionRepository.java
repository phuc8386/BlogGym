package com.FitBE.domain.repository;

import com.FitBE.entity.Nutrition;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NutritionRepository extends Neo4jRepository<Nutrition, String> {
    
    @Query("MATCH (n:Nutrition)-[:HAS_NUTRITION]->(u:User) WHERE u.id = $userId RETURN n ORDER BY n.createdAt DESC")
    List<Nutrition> findNutritionsByUser(@Param("userId") String userId);
    
    @Query("MATCH (u:User {id: $userId}), (n:Nutrition {id: $nutritionId}) MERGE (u)-[:HAS_NUTRITION]->(n)")
    void createRelationship(@Param("userId") String userId, @Param("nutritionId") String nutritionId);
}

