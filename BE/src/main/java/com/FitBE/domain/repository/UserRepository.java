package com.FitBE.domain.repository;

import com.FitBE.entity.User;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends Neo4jRepository<User, String> {
    boolean existsByEmail(String email);
    Optional<User> findByEmail(String email);
    Optional<User> findByResetPasswordToken(String token);
    
    @Query("MATCH (u:User)-[:FOLLOWS]->(f:User) WHERE u.id = $userId RETURN count(f) as count")
    Long countFollowing(@Param("userId") String userId);
    
    @Query("MATCH (u:User)<-[:FOLLOWS]-(f:User) WHERE u.id = $userId RETURN count(f) as count")
    Long countFollowers(@Param("userId") String userId);
    
    @Query("MATCH (u:User)-[:CREATED]->(p:Post) WHERE u.id = $userId RETURN count(p) as count")
    Long countPosts(@Param("userId") String userId);
    
    @Query("MATCH (u:User) WHERE u.name CONTAINS $query OR u.email CONTAINS $query RETURN u LIMIT $limit")
    List<User> searchUsers(@Param("query") String query, @Param("limit") int limit);
}

