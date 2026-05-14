package com.auca.backend.expense;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseDtos {

    public record ExpenseRequest(
            @NotNull Long projectId,
            @NotBlank String category,
            @NotBlank String description,
            @NotNull @Positive BigDecimal amount,
            @NotNull LocalDate date
    ) {}

    public record ExpenseResponse(
            Long id,
            Long projectId,
            String projectName,
            String category,
            String description,
            BigDecimal amount,
            LocalDate date,
            String approvedBy,
            ExpenseStatus status
    ) {
        public static ExpenseResponse from(Expense e) {
            return new ExpenseResponse(e.getId(), e.getProject().getId(), e.getProject().getName(),
                    e.getCategory(), e.getDescription(), e.getAmount(), e.getDate(),
                    e.getApprovedBy(), e.getStatus());
        }
    }
}
