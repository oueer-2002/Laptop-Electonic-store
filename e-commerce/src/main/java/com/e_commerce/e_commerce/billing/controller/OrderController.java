package com.e_commerce.e_commerce.billing.controller;

import com.e_commerce.e_commerce.billing.dto.OrderDTO;
import com.e_commerce.e_commerce.billing.dto.OrderItemDTO;
import com.e_commerce.e_commerce.billing.entity.Order;
import com.e_commerce.e_commerce.billing.entity.OrderItem;
import com.e_commerce.e_commerce.billing.service.OrderService;
import com.e_commerce.e_commerce.customer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin("*")
@RequiredArgsConstructor
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderService orderService;
    private final UserRepository userRepository;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé: " + email))
                .getId();
    }

    @PostMapping("/create")
    public OrderDTO createOrder(@RequestBody(required = false) Map<String, String> body) {
        Long userId = getCurrentUserId();
        String paymentMethod = (body != null) ? body.getOrDefault("paymentMethod", "CASH") : "CASH";
        log.info("createOrder request: userId={}, paymentMethod={}", userId, paymentMethod);
        Order order = orderService.createOrder(userId, paymentMethod);
        log.info("createOrder success: orderId={}, userId={}, total={}, status={}", order.getId(), userId, order.getTotalAmount(), order.getStatus());
        return toOrderDTO(order);
    }

    @GetMapping("/mine")
    public List<OrderDTO> getMyOrders() {
        Long userId = getCurrentUserId();
        log.info("getMyOrders: userId={}", userId);
        return orderService.getOrdersByUser(userId).stream().map(this::toOrderDTO).toList();
    }

    @GetMapping("/status/{status}")
    public List<OrderDTO> getOrdersByStatus(@PathVariable String status) {
        log.info("getOrdersByStatus: status={}", status);
        return orderService.getOrdersByStatus(status).stream().map(this::toOrderDTO).toList();
    }

    @GetMapping("/{id}")
    public OrderDTO getOrderById(@PathVariable Long id) {
        log.info("getOrderById: id={}", id);
        return toOrderDTO(orderService.getOrderById(id));
    }

    @PutMapping("/{orderId}/confirm")
    public OrderDTO confirmOrder(@PathVariable Long orderId) {
        log.info("confirmOrder: orderId={}", orderId);
        return toOrderDTO(orderService.confirmOrder(orderId));
    }

    @PutMapping("/{orderId}/cancel")
    public OrderDTO cancelOrder(@PathVariable Long orderId) {
        log.info("cancelOrder: orderId={}", orderId);
        return toOrderDTO(orderService.cancelOrder(orderId));
    }

    @PutMapping("/{id}/status")
    public OrderDTO updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        log.info("updateOrderStatus: id={}, status={}", id, status);
        return toOrderDTO(orderService.updateOrderStatus(id, status));
    }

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