package com.FitBE.domain.repository;

import com.FitBE.entity.Notification;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends Neo4jRepository<Notification, String> {
    
    @Query("MATCH (n:Notification)-[:RECEIVED]->(u:User) WHERE u.id = $userId RETURN n ORDER BY n.createdAt DESC LIMIT $limit")
    List<Notification> findNotificationsByUser(@Param("userId") String userId, @Param("limit") int limit);
    
    @Query("MATCH (n:Notification)-[:RECEIVED]->(u:User) WHERE u.id = $userId AND n.read = false RETURN count(n) as count")
    Long countUnreadNotifications(@Param("userId") String userId);
}

