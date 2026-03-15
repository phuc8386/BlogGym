package com.FitBE.domain.repository;

import com.FitBE.entity.Message;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends Neo4jRepository<Message, String> {
    
    @Query("MATCH (u:User {id: $userId})-[:SENT]->(m:Message) RETURN m UNION MATCH (u:User {id: $userId})-[:RECEIVED]->(m:Message) RETURN m ORDER BY m.createdAt DESC")
    List<Message> findMessagesByUser(@Param("userId") String userId);
    
    @Query("MATCH (s:User {id: $userId1})-[:SENT]->(m:Message)<-[:RECEIVED]-(r:User {id: $userId2}) RETURN m UNION MATCH (s:User {id: $userId2})-[:SENT]->(m:Message)<-[:RECEIVED]-(r:User {id: $userId1}) RETURN m ORDER BY m.createdAt ASC")
    List<Message> findConversation(@Param("userId1") String userId1, @Param("userId2") String userId2);
}

