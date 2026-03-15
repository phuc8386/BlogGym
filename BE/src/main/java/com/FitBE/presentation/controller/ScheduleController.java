package com.FitBE.presentation.controller;

import com.FitBE.application.service.ScheduleService;
import com.FitBE.dto.request.ScheduleRequest;
import com.FitBE.dto.response.ScheduleResponse;
import com.FitBE.infrastructure.security.JwtTokenProvider;
import com.FitBE.infrastructure.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
public class ScheduleController {

    private final ScheduleService scheduleService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping
    public ResponseEntity<ScheduleResponse> addSchedule(
            @Valid @RequestBody ScheduleRequest request,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(scheduleService.addSchedule(request, userId));
    }

    @GetMapping
    public ResponseEntity<List<ScheduleResponse>> getUserSchedules(HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(scheduleService.getUserSchedules(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ScheduleResponse> updateSchedule(
            @PathVariable String id,
            @Valid @RequestBody ScheduleRequest request,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        return ResponseEntity.ok(scheduleService.updateSchedule(id, request, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSchedule(
            @PathVariable String id,
            HttpServletRequest httpRequest) {
        String userId = SecurityUtils.getCurrentUserId(jwtTokenProvider, httpRequest);
        scheduleService.deleteSchedule(id, userId);
        return ResponseEntity.ok().build();
    }
}

