package com.FitBE.application.service.impl;

import com.FitBE.application.service.ScheduleService;
import com.FitBE.domain.repository.ScheduleRepository;
import com.FitBE.domain.repository.UserRepository;
import com.FitBE.dto.request.ScheduleRequest;
import com.FitBE.dto.response.ScheduleResponse;
import com.FitBE.entity.Schedule;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScheduleServiceImpl implements ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ScheduleResponse addSchedule(ScheduleRequest request, String userId) {
        // Validate user exists
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found");
        }

        Schedule schedule = new Schedule();
        schedule.setId(UUID.randomUUID().toString());
        schedule.setMonday(request.getMonday());
        schedule.setTuesday(request.getTuesday());
        schedule.setWednesday(request.getWednesday());
        schedule.setThursday(request.getThursday());
        schedule.setFriday(request.getFriday());
        schedule.setSaturday(request.getSaturday());
        schedule.setSunday(request.getSunday());
        schedule.setCreatedAt(System.currentTimeMillis());
        
        // Save schedule first
        schedule = scheduleRepository.save(schedule);
        
        // Create HAS_SCHEDULE relationship using repository query
        scheduleRepository.createRelationship(userId, schedule.getId());
        
        return toScheduleResponse(schedule);
    }

    @Override
    public List<ScheduleResponse> getUserSchedules(String userId) {
        List<Schedule> schedules = scheduleRepository.findSchedulesByUser(userId);
        return schedules.stream()
                .map(this::toScheduleResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ScheduleResponse updateSchedule(String scheduleId, ScheduleRequest request, String userId) {
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        if (!schedule.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only update your own schedules");
        }

        schedule.setMonday(request.getMonday());
        schedule.setTuesday(request.getTuesday());
        schedule.setWednesday(request.getWednesday());
        schedule.setThursday(request.getThursday());
        schedule.setFriday(request.getFriday());
        schedule.setSaturday(request.getSaturday());
        schedule.setSunday(request.getSunday());

        schedule = scheduleRepository.save(schedule);
        return toScheduleResponse(schedule);
    }

    @Override
    @Transactional
    public void deleteSchedule(String scheduleId, String userId) {
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        if (!schedule.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own schedules");
        }

        scheduleRepository.delete(schedule);
    }

    private ScheduleResponse toScheduleResponse(Schedule schedule) {
        ScheduleResponse response = new ScheduleResponse();
        response.setId(schedule.getId());
        response.setMonday(schedule.getMonday());
        response.setTuesday(schedule.getTuesday());
        response.setWednesday(schedule.getWednesday());
        response.setThursday(schedule.getThursday());
        response.setFriday(schedule.getFriday());
        response.setSaturday(schedule.getSaturday());
        response.setSunday(schedule.getSunday());
        response.setCreatedAt(schedule.getCreatedAt());
        return response;
    }
}

