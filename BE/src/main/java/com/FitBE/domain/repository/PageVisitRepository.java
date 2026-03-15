package com.FitBE.domain.repository;

import com.FitBE.entity.PageVisit;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PageVisitRepository extends Neo4jRepository<PageVisit, String> {
    
    @Query("MATCH (pv:PageVisit) WHERE pv.visitedAt >= $startTime RETURN count(pv) as count")
    Long countVisitsSince(@Param("startTime") Long startTime);
    
    @Query("MATCH (pv:PageVisit) WHERE pv.visitedAt >= $startTime RETURN pv ORDER BY pv.visitedAt DESC")
    List<PageVisit> findVisitsSince(@Param("startTime") Long startTime);
}

