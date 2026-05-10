package com.e_commerce.e_commerce.catalog.service;

import com.e_commerce.e_commerce.catalog.dto.CatalogMapper;
import com.e_commerce.e_commerce.catalog.dto.ProductDto;
import com.e_commerce.e_commerce.catalog.entity.*;
import com.e_commerce.e_commerce.catalog.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final CatalogMapper mapper;

    // GET ALL PRODUCTS
    public List<ProductDto> getAllProducts() {
        return productRepository.findAll()
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // GET PRODUCT BY ID
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé: " + id));

        return mapper.toDto(product);
    }

    // SEARCH
    public List<ProductDto> searchByKeyword(String keyword) {
        return productRepository.findByNameContainingIgnoreCase(keyword)
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // FILTER BY CATEGORY
    public List<ProductDto> filterByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId)
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // CREATE PRODUCT
    public ProductDto saveProduct(ProductDto dto) {

        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (dto.getPrice() <= 0) {
            throw new RuntimeException("Price must be greater than 0");
        }

        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new RuntimeException("Product name is required");
        }

        Product product = mapper.toEntity(dto);
        product.setCategory(category);

        Product saved = productRepository.save(product);

        return mapper.toDto(saved);
    }

    // ADD REVIEW
    public Review addReview(Review r) {

        productRepository.findById(r.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        return reviewRepository.save(r);
    }

    // GET REVIEWS
    public List<Review> getReviews(Long productId) {
        return reviewRepository.findByProductId(productId);
    }
}