package com.auca.backend.material;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class MaterialDtos {

    public record MaterialRequest(
            @NotBlank String name,
            @NotBlank String category,
            @NotNull @Min(0) Integer quantity,
            @NotBlank String unit,
            @NotNull @Positive BigDecimal unitPrice,
            @NotNull @Min(0) Integer minimumStock,
            String supplier
    ) {}

    public record MaterialResponse(
            Long id,
            String name,
            String category,
            Integer quantity,
            String unit,
            BigDecimal unitPrice,
            BigDecimal totalValue,
            Integer minimumStock,
            String supplier,
            boolean lowStock
    ) {
        public static MaterialResponse from(Material m) {
            BigDecimal totalValue = m.getUnitPrice().multiply(BigDecimal.valueOf(m.getQuantity()));
            boolean lowStock = m.getQuantity() <= m.getMinimumStock();
            return new MaterialResponse(m.getId(), m.getName(), m.getCategory(), m.getQuantity(),
                    m.getUnit(), m.getUnitPrice(), totalValue, m.getMinimumStock(), m.getSupplier(), lowStock);
        }
    }
}
