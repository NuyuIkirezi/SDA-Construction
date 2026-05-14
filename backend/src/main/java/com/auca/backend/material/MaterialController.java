package com.auca.backend.material;

import com.auca.backend.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<MaterialDtos.MaterialResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(materialService.getAll()));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<MaterialDtos.MaterialResponse>>> getLowStock() {
        return ResponseEntity.ok(ApiResponse.ok(materialService.getLowStock()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialDtos.MaterialResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(materialService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MaterialDtos.MaterialResponse>> create(@Valid @RequestBody MaterialDtos.MaterialRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Material added", materialService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialDtos.MaterialResponse>> update(@PathVariable Long id, @Valid @RequestBody MaterialDtos.MaterialRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Material updated", materialService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        materialService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Material deleted", null));
    }
}
