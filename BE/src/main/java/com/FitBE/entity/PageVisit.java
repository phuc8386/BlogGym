package com.FitBE.entity;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;

@Node("PageVisit")
@Data
public class PageVisit {
    @Id
    private String id;

    private String pagePath;
    private Long visitedAt;
    private String ipAddress;
    private String userAgent;
}

