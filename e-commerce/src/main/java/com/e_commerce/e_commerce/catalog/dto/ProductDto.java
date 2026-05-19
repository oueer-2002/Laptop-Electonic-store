package com.e_commerce.e_commerce.catalog.dto;

import lombok.Data;

@Data
public class ProductDto {

    private Long id;
    private String name;
    private String description;
    private Double price;
    private String imageUrl;

    private Long categoryId;
    private String categoryName;
}