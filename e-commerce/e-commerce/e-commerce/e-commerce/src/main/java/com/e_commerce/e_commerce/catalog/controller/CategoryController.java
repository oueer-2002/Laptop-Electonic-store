package com.e_commerce.e_commerce.catalog.controller;

import com.e_commerce.e_commerce.catalog.dto.CategoryDto;
import com.e_commerce.e_commerce.catalog.entity.Category;
import com.e_commerce.e_commerce.catalog.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin("*")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @GetMapping
    public List<CategoryDto> getAll() {
        return categoryRepository.findAll()
                .stream()
                .map(c -> {
                    CategoryDto dto = new CategoryDto();
                    dto.setId(c.getId());
                    dto.setName(c.getName());
                    dto.setDescription(c.getDescription());
                    return dto;
                })
                .toList();
    }

    @PostMapping
    public CategoryDto create(@RequestBody CategoryDto dto) {

        Category category = new Category();
        category.setName(dto.getName());
        category.setDescription(dto.getDescription());

        Category saved = categoryRepository.save(category);

        dto.setId(saved.getId());
        return dto;
    }
}