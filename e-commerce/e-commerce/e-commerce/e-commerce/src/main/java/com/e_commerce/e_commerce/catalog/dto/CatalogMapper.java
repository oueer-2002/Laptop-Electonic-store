package com.e_commerce.e_commerce.catalog.dto;

import com.e_commerce.e_commerce.catalog.entity.*;
import org.springframework.stereotype.Component;

@Component
public class CatalogMapper {

    // PRODUCT → DTO
    public ProductDto toDto(Product p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setDescription(p.getDescription());
        dto.setPrice(p.getPrice());
        dto.setImageUrl(p.getImageUrl());

        if (p.getCategory() != null) {
            dto.setCategoryId(p.getCategory().getId());
            dto.setCategoryName(p.getCategory().getName());
        }

        return dto;
    }

    // DTO → PRODUCT
    public Product toEntity(ProductDto dto) {
        Product p = new Product();
        p.setId(dto.getId());
        p.setName(dto.getName());
        p.setDescription(dto.getDescription());
        p.setPrice(dto.getPrice());
        p.setImageUrl(dto.getImageUrl());
        return p;
    }

    // REVIEW → DTO
    public ReviewDto toDto(Review r) {
        ReviewDto dto = new ReviewDto();
        dto.setId(r.getId());
        dto.setProductId(r.getProductId());
        dto.setUsername(r.getUsername());
        dto.setComment(r.getComment());
        dto.setRating(r.getRating());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }
}