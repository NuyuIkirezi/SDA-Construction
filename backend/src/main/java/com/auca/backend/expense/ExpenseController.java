package com.auca.backend.expense;

import com.auca.backend.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExpenseDtos.ExpenseResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(expenseService.getAll()));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<ExpenseDtos.ExpenseResponse>>> getByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.ok(expenseService.getByProject(projectId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ExpenseDtos.ExpenseResponse>> create(@Valid @RequestBody ExpenseDtos.ExpenseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Expense recorded", expenseService.create(request)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ExpenseDtos.ExpenseResponse>> updateStatus(
            @PathVariable Long id,
            @RequestParam ExpenseStatus status,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated",
                expenseService.updateStatus(id, status, userDetails.getUsername())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        expenseService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Expense deleted", null));
    }
}
