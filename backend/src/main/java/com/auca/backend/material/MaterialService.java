package com.auca.backend.material;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaterialService {

    private final MaterialRepository materialRepository;

    public List<MaterialDtos.MaterialResponse> getAll() {
        return materialRepository.findAll().stream().map(MaterialDtos.MaterialResponse::from).toList();
    }

    public List<MaterialDtos.MaterialResponse> getLowStock() {
        return materialRepository.findLowStock().stream().map(MaterialDtos.MaterialResponse::from).toList();
    }

    public MaterialDtos.MaterialResponse getById(Long id) {
        return MaterialDtos.MaterialResponse.from(findOrThrow(id));
    }

    public MaterialDtos.MaterialResponse create(MaterialDtos.MaterialRequest request) {
        Material material = Material.builder()
                .name(request.name())
                .category(request.category())
                .quantity(request.quantity())
                .unit(request.unit())
                .unitPrice(request.unitPrice())
                .minimumStock(request.minimumStock())
                .supplier(request.supplier())
                .build();
        return MaterialDtos.MaterialResponse.from(materialRepository.save(material));
    }

    public MaterialDtos.MaterialResponse update(Long id, MaterialDtos.MaterialRequest request) {
        Material material = findOrThrow(id);
        material.setName(request.name());
        material.setCategory(request.category());
        material.setQuantity(request.quantity());
        material.setUnit(request.unit());
        material.setUnitPrice(request.unitPrice());
        material.setMinimumStock(request.minimumStock());
        material.setSupplier(request.supplier());
        return MaterialDtos.MaterialResponse.from(materialRepository.save(material));
    }

    public void delete(Long id) {
        materialRepository.delete(findOrThrow(id));
    }

    private Material findOrThrow(Long id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Material not found with id: " + id));
    }
}
