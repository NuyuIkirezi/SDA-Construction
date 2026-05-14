package com.auca.backend.budget;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class BudgetDtos {

    public record BudgetRequest(
            @NotNull Long projectId,
            @NotNull @Positive BigDecimal allocated
    ) {}

    public record BudgetResponse(
            Long id,
            Long projectId,
            String projectName,
            BigDecimal allocated,
            BigDecimal spent,
            BigDecimal remaining,
            double utilizationRate
    ) {
        public static BudgetResponse from(Budget b) {
            BigDecimal remaining = b.getAllocated().subtract(b.getSpent());
            double utilization = b.getAllocated().compareTo(BigDecimal.ZERO) == 0 ? 0
                    : b.getSpent().divide(b.getAllocated(), 4, java.math.RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue();
            return new BudgetResponse(b.getId(), b.getProject().getId(), b.getProject().getName(),
                    b.getAllocated(), b.getSpent(), remaining, utilization);
        }
    }
}
