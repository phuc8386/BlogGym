package com.FitBE.dto.response;

import lombok.Data;

@Data
public class ScheduleResponse {
    private String id;
    private String monday;
    private String tuesday;
    private String wednesday;
    private String thursday;
    private String friday;
    private String saturday;
    private String sunday;
    private Long createdAt;
}

