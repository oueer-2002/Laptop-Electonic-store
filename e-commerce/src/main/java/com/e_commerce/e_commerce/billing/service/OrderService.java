package com.e_commerce.e_commerce.billing.service;

import com.e_commerce.e_commerce.billing.entity.Order;

import java.util.List;

public interface OrderService {

    Order createOrder(Long userId, String paymentMethod);

    List<Order> getAllOrders();

    List<Order> getOrdersByUser(Long userId);

    List<Order> getOrdersByStatus(String status);

    Order getOrderById(Long id);

    Order updateOrderStatus(Long id, String status);

    Order confirmOrder(Long orderId);

    Order cancelOrder(Long orderId);
}