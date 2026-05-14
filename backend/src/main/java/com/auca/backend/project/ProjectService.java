package com.auca.backend.project;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;

    public List<ProjectDtos.ProjectResponse> getAll() {
        return projectRepository.findAll().stream().map(ProjectDtos.ProjectResponse::from).toList();
    }

    public ProjectDtos.ProjectResponse getById(Long id) {
        return ProjectDtos.ProjectResponse.from(findOrThrow(id));
    }

    public ProjectDtos.ProjectResponse create(ProjectDtos.ProjectRequest request) {
        Project project = Project.builder()
                .name(request.name())
                .description(request.description())
                .location(request.location())
                .status(request.status())
                .startDate(request.startDate())
                .endDate(request.endDate())
                .progress(request.progress() != null ? request.progress() : 0)
                .build();
        return ProjectDtos.ProjectResponse.from(projectRepository.save(project));
    }

    public ProjectDtos.ProjectResponse update(Long id, ProjectDtos.ProjectRequest request) {
        Project project = findOrThrow(id);
        project.setName(request.name());
        project.setDescription(request.description());
        project.setLocation(request.location());
        project.setStatus(request.status());
        project.setStartDate(request.startDate());
        project.setEndDate(request.endDate());
        project.setProgress(request.progress() != null ? request.progress() : project.getProgress());
        return ProjectDtos.ProjectResponse.from(projectRepository.save(project));
    }

    public void delete(Long id) {
        projectRepository.delete(findOrThrow(id));
    }

    private Project findOrThrow(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Project not found with id: " + id));
    }
}
