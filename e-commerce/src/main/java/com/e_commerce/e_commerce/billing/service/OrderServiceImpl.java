package com.e_commerce.e_commerce.billing.service;

import com.e_commerce.e_commerce.billing.entity.Order;
import com.e_commerce.e_commerce.billing.entity.OrderItem;
import com.e_commerce.e_commerce.billing.repository.OrderRepository;
import com.e_commerce.e_commerce.customer.entity.User;
import com.e_commerce.e_commerce.customer.repository.UserRepository;
import com.e_commerce.e_commerce.exception.InsufficientStockException;
import com.e_commerce.e_commerce.exception.ResourceNotFoundException;
import com.e_commerce.e_commerce.inventory.entity.Inventory;
import com.e_commerce.e_commerce.inventory.repository.InventoryRepository;
import com.e_commerce.e_commerce.shopping.repository.CartRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderServiceImpl.class);

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final InventoryRepository inventoryRepository;

    @Override
    @Transactional
    public Order createOrder(Long userId, String paymentMethod) {
        log.info("createOrder START: userId={}, paymentMethod={}", userId, paymentMethod);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    log.warn("createOrder FAILED: user not found, userId={}", userId);
                    return new ResourceNotFoundException("User n'existe pas: " + userId);
                });

        var cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> {
                    log.warn("createOrder FAILED: cart not found, userId={}", userId);
                    return new ResourceNotFoundException("Cart n'existe pas pour l'utilisateur: " + userId);
                });

        if (cart.getItems().isEmpty()) {
            log.warn("createOrder FAILED: empty cart, userId={}", userId);
            throw new IllegalStateException("Le panier est vide pour l'utilisateur: " + userId);
        }

        Order order = new Order();
        order.setUser(user);
        order.setPaymentMethod(paymentMethod);
        order.setStatus("PENDING");

        double total = 0;

        for (var cartItem : cart.getItems()) {

            Long productId = cartItem.getProduct().getId();
            int quantity = cartItem.getQuantity();
            double unitPrice = cartItem.getProduct().getPrice();

            log.debug("Processing cart item: productId={}, quantity={}, unitPrice={}", productId, quantity, unitPrice);

            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(productId);
            orderItem.setQuantity(quantity);
            orderItem.setUnitPrice(unitPrice);
            order.addItem(orderItem);
            total += orderItem.getSubtotal();

            // Atomic: acquire pessimistic lock, auto-create if missing, then reduce stock
            Inventory inventory = inventoryRepository.findByProductIdWithLock(productId)
                    .orElse(null);

            if (inventory == null) {
                inventory = new Inventory();
                inventory.setProductId(productId);
                inventory.setQuantity(10);
                log.info("createOrder: auto-creating inventory for productId={}", productId);
                try {
                    inventory = inventoryRepository.save(inventory);
                } catch (DataIntegrityViolationException e) {
                    // Another thread created inventory for this product between the lock query and save.
                    // Re-read with lock to get the existing row.
                    log.info("createOrder: concurrent inventory creation detected for productId={}, retrying", productId);
                    inventory = inventoryRepository.findByProductIdWithLock(productId)
                            .orElseThrow(() -> new ResourceNotFoundException("Stock non trouvé pour le produit ID: " + productId));
                }
            }

            if (inventory.getQuantity() < quantity) {
                log.warn("createOrder FAILED: insufficient stock, productId={}, requested={}, available={}",
                        productId, quantity, inventory.getQuantity());
                throw new InsufficientStockException("Stock insuffisant pour le produit ID: " + productId
                        + ". Requis: " + quantity + ", disponible: " + inventory.getQuantity());
            }

            inventory.setQuantity(inventory.getQuantity() - quantity);
            log.debug("Stock reduced: productId={}, reducedBy={}, remaining={}", productId, quantity, inventory.getQuantity());
        }

        order.setTotalAmount(total);

        orderRepository.save(order);
        log.debug("Order saved: orderId={}, total={}", order.getId(), total);

        cart.getItems().clear();
        cartRepository.save(cart);
        log.debug("Cart cleared: userId={}", userId);

        log.info("createOrder SUCCESS: orderId={}, userId={}, total={}, status={}",
                order.getId(), userId, total, order.getStatus());

        return order;
    }

    @Override
    public List<Order> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        log.debug("getAllOrders: count={}", orders.size());
        return orders;
    }

    @Override
    public List<Order> getOrdersByUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User n'existe pas: " + userId));
        List<Order> orders = orderRepository.findByUser(user);
        log.debug("getOrdersByUser: userId={}, count={}", userId, orders.size());
        return orders;
    }

    @Override
    public List<Order> getOrdersByStatus(String status) {
        List<Order> orders = orderRepository.findByStatus(status);
        log.debug("getOrdersByStatus: status={}, count={}", status, orders.size());
        return orders;
    }

    @Override
    public Order getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order n'existe pas: " + id));
        log.debug("getOrderById: id={}, status={}", id, order.getStatus());
        return order;
    }

    @Override
    @Transactional
    public Order confirmOrder(Long orderId) {
        log.info("confirmOrder: orderId={}", orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order n'existe pas: " + orderId));
        if (!"PENDING".equals(order.getStatus())) {
            throw new IllegalStateException("Seules les commandes PENDING peuvent être confirmées. Statut actuel: " + order.getStatus());
        }
        order.setStatus("CONFIRMED");
        Order saved = orderRepository.save(order);
        log.info("confirmOrder SUCCESS: orderId={}", orderId);
        return saved;
    }

    @Override
    @Transactional
    public Order cancelOrder(Long orderId) {
        log.info("cancelOrder: orderId={}", orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order n'existe pas: " + orderId));
        if (!"PENDING".equals(order.getStatus())) {
            throw new IllegalStateException("Seules les commandes PENDING peuvent être annulées. Statut actuel: " + order.getStatus());
        }
        order.setStatus("CANCELLED");
        Order saved = orderRepository.save(order);
        log.info("cancelOrder SUCCESS: orderId={}", orderId);
        return saved;
    }

    @Override
    @Transactional
    public Order updateOrderStatus(Long id, String status) {
        log.info("updateOrderStatus: orderId={}, newStatus={}", id, status);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order n'existe pas: " + id));
        order.setStatus(status);
        Order saved = orderRepository.save(order);
        log.info("updateOrderStatus SUCCESS: orderId={}, status={}", id, status);
        return saved;
    }

}