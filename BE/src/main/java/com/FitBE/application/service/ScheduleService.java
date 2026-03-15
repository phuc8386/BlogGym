package com.FitBE.application.service;

import com.FitBE.dto.request.ScheduleRequest;
import com.FitBE.dto.response.ScheduleResponse;

import java.util.List;

public interface ScheduleService {
    ScheduleResponse addSchedule(ScheduleRequest request, String userId);
    List<ScheduleResponse> getUserSchedules(String userId);
    ScheduleResponse updateSchedule(String scheduleId, ScheduleRequest request, String userId);
    void deleteSchedule(String scheduleId, String userId);
}

