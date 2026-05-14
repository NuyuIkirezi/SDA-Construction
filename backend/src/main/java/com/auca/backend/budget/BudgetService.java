package com.auca.backend.budget;

import com.auca.backend.project.Project;
import com.auca.backend.project.ProjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ProjectRepository projectRepository;

    public List<BudgetDtos.BudgetResponse> getAll() {
        return budgetRepository.findAll().stream().map(BudgetDtos.BudgetResponse::from).toList();
    }

    public BudgetDtos.BudgetResponse getByProject(Long projectId) {
        return BudgetDtos.BudgetResponse.from(findByProjectOrThrow(projectId));
    }

    public BudgetDtos.BudgetResponse create(BudgetDtos.BudgetRequest request) {
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new EntityNotFoundException("Project not found"));
        if (budgetRepository.findByProjectId(request.projectId()).isPresent()) {
            throw new IllegalArgumentException("Budget already exists for this project");
        }
        Budget budget = Budget.builder()
                .project(project)
                .allocated(request.allocated())
                .spent(BigDecimal.ZERO)
                .build();
        return BudgetDtos.BudgetResponse.from(budgetRepository.save(budget));
    }

    public BudgetDtos.BudgetResponse updateAllocated(Long projectId, BigDecimal newAllocated) {
        Budget budget = findByProjectOrThrow(projectId);
        budget.setAllocated(newAllocated);
        return BudgetDtos.BudgetResponse.from(budgetRepository.save(budget));
    }

    private Budget findByProjectOrThrow(Long projectId) {
        return budgetRepository.findByProjectId(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Budget not found for project: " + projectId));
    }
}
