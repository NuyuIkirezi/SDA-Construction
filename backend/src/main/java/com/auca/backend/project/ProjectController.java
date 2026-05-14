package com.auca.backend.project;

import com.auca.backend.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProjectDtos.ProjectResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(projectService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectDtos.ProjectResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(projectService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProjectDtos.ProjectResponse>> create(@Valid @RequestBody ProjectDtos.ProjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Project created", projectService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectDtos.ProjectResponse>> update(@PathVariable Long id, @Valid @RequestBody ProjectDtos.ProjectRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Project updated", projectService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        projectService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Project deleted", null));
    }
}
