package com.auca.backend.material;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByCategory(String category);

    @Query("SELECT m FROM Material m WHERE m.quantity <= m.minimumStock")
    List<Material> findLowStock();
}
