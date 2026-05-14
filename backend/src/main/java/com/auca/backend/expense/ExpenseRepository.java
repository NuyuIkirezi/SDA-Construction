package com.auca.backend.expense;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByProjectId(Long projectId);
    List<Expense> findByStatus(ExpenseStatus status);
    List<Expense> findByProjectIdAndStatus(Long projectId, ExpenseStatus status);
}
