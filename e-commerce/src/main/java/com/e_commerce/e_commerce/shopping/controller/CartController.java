package com.e_commerce.e_commerce.shopping.controller;

import com.e_commerce.e_commerce.customer.entity.User;
import com.e_commerce.e_commerce.customer.repository.UserRepository;
import com.e_commerce.e_commerce.shopping.dto.CartDTO;
import com.e_commerce.e_commerce.shopping.dto.CartItemDTO;
import com.e_commerce.e_commerce.shopping.entity.Cart;
import com.e_commerce.e_commerce.shopping.service.CartService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    public CartController(CartService cartService, UserRepository userRepository) {
        this.cartService = cartService;
        this.userRepository = userRepository;
    }

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé: " + email))
                .getId();
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyCart() {
        Long userId = getCurrentUserId();
        Cart cart = cartService.getCartByUserId(userId);
        return ResponseEntity.ok(toCartDTO(cart));
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestBody Map<String, Object> body) {

        Long userId = getCurrentUserId();
        Long productId = Long.valueOf(body.get("productId").toString());
        int quantity = Integer.parseInt(body.get("quantity").toString());
        cartService.addToCart(userId, productId, quantity);

        return ResponseEntity.ok(Map.of(
                "message", "Added to cart"
        ));
    }

    @PutMapping("/update")
    public ResponseEntity<?> updateQuantity(
            @RequestParam Long cartItemId,
            @RequestParam int quantity) {
        try {
            Cart cart = cartService.updateQuantity(cartItemId, quantity);
            return ResponseEntity.ok(toCartDTO(cart));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/item/{itemId}")
    public ResponseEntity<?> removeItem(@PathVariable Long itemId) {
        cartService.removeItem(itemId);
        return ResponseEntity.ok(Map.of(
                "message", "Item removed"
        ));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearMyCart() {
        Long userId = getCurrentUserId();
        cartService.clearCart(userId);
        return ResponseEntity.ok(Map.of(
                "message", "Cart cleared"
        ));
    }

    private CartDTO toCartDTO(Cart cart) {
        CartDTO dto = new CartDTO();
        dto.id = cart.getId();
        dto.userId = cart.getUser().getId();
        dto.items = cart.getItems().stream().map(item -> {
            CartItemDTO itemDTO = new CartItemDTO();
            itemDTO.id = item.getId();
            itemDTO.productId = item.getProduct().getId();
            itemDTO.productName = item.getProduct().getName();
            itemDTO.imageUrl = item.getProduct().getImageUrl();
            itemDTO.quantity = item.getQuantity();
            itemDTO.unitPrice = item.getUnitPrice();
            return itemDTO;
        }).toList();
        return dto;
    }

    private Map<String, String> createErrorResponse(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("error", message);
        return error;
    }
}
