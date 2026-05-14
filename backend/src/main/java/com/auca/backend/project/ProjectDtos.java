package com.auca.backend.project;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class ProjectDtos {

    public record ProjectRequest(
            @NotBlank String name,
            String description,
            String location,
            @NotNull ProjectStatus status,
            LocalDate startDate,
            LocalDate endDate,
            @Min(0) @Max(100) Integer progress
    ) {}

    public record ProjectResponse(
            Long id,
            String name,
            String description,
            String location,
            ProjectStatus status,
            LocalDate startDate,
            LocalDate endDate,
            Integer progress
    ) {
        public static ProjectResponse from(Project p) {
            return new ProjectResponse(p.getId(), p.getName(), p.getDescription(),
                    p.getLocation(), p.getStatus(), p.getStartDate(), p.getEndDate(), p.getProgress());
        }
    }
}
