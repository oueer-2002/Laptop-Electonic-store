package com.e_commerce.e_commerce.catalog.controller;

import com.e_commerce.e_commerce.catalog.dto.ProductDto;
import com.e_commerce.e_commerce.catalog.entity.Product;
import com.e_commerce.e_commerce.catalog.entity.Review;
import com.e_commerce.e_commerce.catalog.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/catalog")
@CrossOrigin("*")
@RequiredArgsConstructor
public class ProductController {

    private final CatalogService catalogService;

    @GetMapping("/products")
    public List<ProductDto> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId) {

        if (keyword != null && !keyword.isBlank()) {
            return catalogService.searchByKeyword(keyword);
        }

        if (categoryId != null) {
            return catalogService.filterByCategory(categoryId);
        }

        return catalogService.getAllProducts();
    }

    @GetMapping("/products/{id}")
    public ProductDto details(@PathVariable Long id) {
        return catalogService.getProductById(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/products")
    public ProductDto create(@RequestBody ProductDto dto) {
        return catalogService.saveProduct(dto);
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/reviews")
    public Review saveReview(@RequestBody Review r) {
        return catalogService.addReview(r);
    }

    @GetMapping("/products/{id}/reviews")
    public List<Review> getReviews(@PathVariable Long id) {
        return catalogService.getReviews(id);
    }
}