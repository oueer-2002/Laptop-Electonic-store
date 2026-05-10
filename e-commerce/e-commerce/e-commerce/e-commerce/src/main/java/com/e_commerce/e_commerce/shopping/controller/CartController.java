package com.e_commerce.e_commerce.shopping.controller;

import com.e_commerce.e_commerce.shopping.dto.CartDTO;
import com.e_commerce.e_commerce.shopping.dto.CartItemDTO;
import com.e_commerce.e_commerce.shopping.entity.Cart;
import com.e_commerce.e_commerce.shopping.service.CartService;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getCart(@PathVariable Long userId) {

        Cart cart = cartService.getCartByUserId(userId);

        CartDTO dto = new CartDTO();

        dto.id = cart.getId();
        dto.userId = userId;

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

        return ResponseEntity.ok(dto);
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam int quantity) {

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
            return ResponseEntity.ok(cart);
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

    @DeleteMapping("/clear/{userId}")
    public ResponseEntity<?> clearCart(@PathVariable Long userId) {

        cartService.clearCart(userId);

        return ResponseEntity.ok(Map.of(
                "message", "Cart cleared"
        ));
    }




    private Map<String, String> createErrorResponse(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("error", message);
        return error;
    }
}