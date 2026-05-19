package com.e_commerce.e_commerce.inventory.service;

import com.e_commerce.e_commerce.exception.InsufficientStockException;
import com.e_commerce.e_commerce.inventory.entity.Inventory;
import com.e_commerce.e_commerce.inventory.repository.InventoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class InventoryService {

    private static final Logger log = LoggerFactory.getLogger(InventoryService.class);

    private final InventoryRepository inventoryRepository;

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    public Inventory getStock(Long productId) {
        return inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Stock not found for productId: " + productId));
    }

    public Inventory addStock(Long productId, int quantity) {
        if (inventoryRepository.findByProductId(productId).isPresent()) {
            throw new RuntimeException("Stock already exists for productId: " + productId);
        }
        Inventory inventory = new Inventory();
        inventory.setProductId(productId);
        inventory.setQuantity(quantity);
        Inventory saved = inventoryRepository.save(inventory);
        log.info("Stock added: productId={}, quantity={}", productId, quantity);
        return saved;
    }

    public Inventory updateStock(Long productId, int quantity) {
        Inventory inventory = getStock(productId);
        inventory.setQuantity(quantity);
        Inventory saved = inventoryRepository.save(inventory);
        log.info("Stock updated: productId={}, newQuantity={}", productId, quantity);
        return saved;
    }

    @Transactional
    public void reduceStock(Long productId, int quantity) {
        Inventory inventory = inventoryRepository.findByProductIdWithLock(productId)
                .orElseThrow(() -> new RuntimeException("Stock not found for productId: " + productId));
        if (inventory.getQuantity() < quantity) {
            log.warn("Insufficient stock: productId={}, requested={}, available={}", productId, quantity, inventory.getQuantity());
            throw new InsufficientStockException("Stock insuffisant pour le produit ID: " + productId
                    + ". Requis: " + quantity + ", disponible: " + inventory.getQuantity());
        }
        inventory.setQuantity(inventory.getQuantity() - quantity);
        inventoryRepository.save(inventory);
        log.info("Stock reduced: productId={}, reducedBy={}, remaining={}", productId, quantity, inventory.getQuantity());
    }

    public void deleteStock(Long productId) {
        Inventory inventory = getStock(productId);
        inventoryRepository.delete(inventory);
        log.info("Stock deleted: productId={}", productId);
    }

    public boolean isAvailable(Long productId, int quantity) {
        Inventory inventory = getStock(productId);
        return inventory.getQuantity() >= quantity;
    }
}
