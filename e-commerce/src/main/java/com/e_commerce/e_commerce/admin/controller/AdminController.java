package com.e_commerce.e_commerce.admin.controller;

import com.e_commerce.e_commerce.billing.dto.OrderDTO;
import com.e_commerce.e_commerce.billing.dto.OrderItemDTO;
import com.e_commerce.e_commerce.billing.entity.Order;
import com.e_commerce.e_commerce.billing.entity.OrderItem;
import com.e_commerce.e_commerce.billing.service.OrderService;
import com.e_commerce.e_commerce.catalog.dto.CategoryDto;
import com.e_commerce.e_commerce.catalog.dto.ProductDto;
import com.e_commerce.e_commerce.catalog.entity.Category;
import com.e_commerce.e_commerce.catalog.repository.CategoryRepository;
import com.e_commerce.e_commerce.catalog.service.CatalogService;
import com.e_commerce.e_commerce.inventory.entity.Inventory;
import com.e_commerce.e_commerce.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin("*")
@RequiredArgsConstructor
public class AdminController {

    private final CatalogService catalogService;
    private final CategoryRepository categoryRepository;
    private final InventoryService inventoryService;
    private final OrderService orderService;

    // ==================== PRODUCTS ====================

    @PostMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductDto createProduct(@RequestBody ProductDto dto) {
        return catalogService.saveProduct(dto);
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductDto updateProduct(@PathVariable Long id, @RequestBody ProductDto dto) {
        return catalogService.updateProduct(id, dto);
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
        catalogService.deleteProduct(id);
        return ResponseEntity.ok("Produit supprimé avec succès");
    }

    // ==================== CATEGORIES ====================

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public CategoryDto createCategory(@RequestBody CategoryDto dto) {
        Category category = new Category();
        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        Category saved = categoryRepository.save(category);
        dto.setId(saved.getId());
        return dto;
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CategoryDto updateCategory(@PathVariable Long id, @RequestBody CategoryDto dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found: " + id));
        if (dto.getName() != null && !dto.getName().isBlank()) {
            category.setName(dto.getName());
        }
        if (dto.getDescription() != null) {
            category.setDescription(dto.getDescription());
        }
        categoryRepository.save(category);
        dto.setId(id);
        return dto;
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
        categoryRepository.deleteById(id);
        return ResponseEntity.ok("Catégorie supprimée avec succès");
    }

    // ==================== INVENTORY ====================

    @GetMapping("/inventory")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Inventory> getAllInventory() {
        return inventoryService.getAllInventory();
    }

    @PutMapping("/inventory/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Inventory updateInventory(@PathVariable Long productId, @RequestBody Map<String, Integer> body) {
        int quantity = body.get("quantity");
        if (quantity < 0) {
            throw new IllegalArgumentException("Quantity cannot be negative");
        }
        return inventoryService.updateStock(productId, quantity);
    }

    // ==================== ORDERS ====================

    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public List<OrderDTO> getAllOrders() {
        return orderService.getAllOrders().stream().map(this::toOrderDTO).toList();
    }

    @GetMapping("/orders/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public OrderDTO getOrderById(@PathVariable Long id) {
        return toOrderDTO(orderService.getOrderById(id));
    }

    @PutMapping("/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public OrderDTO updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return toOrderDTO(orderService.updateOrderStatus(id, status));
    }

    // ==================== HELPERS ====================

    private OrderDTO toOrderDTO(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setOrderDate(order.getOrderDate());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setItems(order.getItems().stream().map(this::toOrderItemDTO).toList());
        return dto;
    }

    private OrderItemDTO toOrderItemDTO(OrderItem item) {
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(item.getId());
        dto.setQuantity(item.getQuantity());
        dto.setUnitPrice(item.getUnitPrice());
        dto.setProductId(item.getProductId());
        dto.setSubtotal(item.getSubtotal());
        return dto;
    }
}
