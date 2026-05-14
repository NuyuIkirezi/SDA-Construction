package com.auca.backend.budget;

import com.auca.backend.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<BudgetDtos.BudgetResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(budgetService.getAll()));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<BudgetDtos.BudgetResponse>> getByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.ok(budgetService.getByProject(projectId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BudgetDtos.BudgetResponse>> create(@Valid @RequestBody BudgetDtos.BudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Budget created", budgetService.create(request)));
    }

    @PatchMapping("/project/{projectId}/allocated")
    public ResponseEntity<ApiResponse<BudgetDtos.BudgetResponse>> updateAllocated(
            @PathVariable Long projectId, @RequestParam BigDecimal amount) {
        return ResponseEntity.ok(ApiResponse.ok("Budget updated", budgetService.updateAllocated(projectId, amount)));
    }
}
