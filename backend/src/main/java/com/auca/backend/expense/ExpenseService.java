package com.auca.backend.expense;

import com.auca.backend.budget.BudgetRepository;
import com.auca.backend.project.ProjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ProjectRepository projectRepository;
    private final BudgetRepository budgetRepository;

    public List<ExpenseDtos.ExpenseResponse> getAll() {
        return expenseRepository.findAll().stream().map(ExpenseDtos.ExpenseResponse::from).toList();
    }

    public List<ExpenseDtos.ExpenseResponse> getByProject(Long projectId) {
        return expenseRepository.findByProjectId(projectId).stream().map(ExpenseDtos.ExpenseResponse::from).toList();
    }

    @Transactional
    public ExpenseDtos.ExpenseResponse create(ExpenseDtos.ExpenseRequest request) {
        var project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new EntityNotFoundException("Project not found"));
        Expense expense = Expense.builder()
                .project(project)
                .category(request.category())
                .description(request.description())
                .amount(request.amount())
                .date(request.date())
                .approvedBy("Pending")
                .status(ExpenseStatus.PENDING)
                .build();
        return ExpenseDtos.ExpenseResponse.from(expenseRepository.save(expense));
    }

    @Transactional
    public ExpenseDtos.ExpenseResponse updateStatus(Long id, ExpenseStatus status, String approvedBy) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Expense not found with id: " + id));
        expense.setStatus(status);
        if (status == ExpenseStatus.APPROVED) {
            expense.setApprovedBy(approvedBy);
            // update budget spent
            budgetRepository.findByProjectId(expense.getProject().getId()).ifPresent(budget -> {
                budget.setSpent(budget.getSpent().add(expense.getAmount()));
                budgetRepository.save(budget);
            });
        }
        return ExpenseDtos.ExpenseResponse.from(expenseRepository.save(expense));
    }

    public void delete(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Expense not found with id: " + id));
        expenseRepository.delete(expense);
    }
}
