package com.e_commerce.e_commerce.config;

import com.e_commerce.e_commerce.catalog.entity.Category;
import com.e_commerce.e_commerce.catalog.entity.Product;
import com.e_commerce.e_commerce.catalog.repository.CategoryRepository;
import com.e_commerce.e_commerce.catalog.repository.ProductRepository;
import com.e_commerce.e_commerce.inventory.entity.Inventory;
import com.e_commerce.e_commerce.inventory.repository.InventoryRepository;
import com.e_commerce.e_commerce.customer.entity.User;
import com.e_commerce.e_commerce.customer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        System.out.println("=== DATAINITIALIZER STARTED ===");

        if (categoryRepository.count() == 0) {
            // Categories
            Category electronics = new Category();
            electronics.setName("Électronique");
            electronics.setDescription("Téléphones, ordinateurs, accessoires");
            categoryRepository.save(electronics);

            Category books = new Category();
            books.setName("Livres");
            books.setDescription("Romans, manuels, bandes dessinées");
            categoryRepository.save(books);

            Category sport = new Category();
            sport.setName("Sport");
            sport.setDescription("Équipements et vêtements de sport");
            categoryRepository.save(sport);

            // Products
            Product laptop = new Product();
            laptop.setName("Laptop Pro 15");
            laptop.setDescription("Ordinateur portable haute performance, 16GB RAM, 512GB SSD");
            laptop.setPrice(8999.99);
            laptop.setImageUrl("https://via.placeholder.com/300x200?text=Laptop");
            laptop.setCategory(electronics);
            productRepository.save(laptop);

            Product phone = new Product();
            phone.setName("Smartphone X12");
            phone.setDescription("Écran AMOLED 6.7\", batterie 5000mAh, triple caméra");
            phone.setPrice(3499.99);
            phone.setImageUrl("https://via.placeholder.com/300x200?text=Phone");
            phone.setCategory(electronics);
            productRepository.save(phone);

            Product headphones = new Product();
            headphones.setName("Casque Audio Pro");
            headphones.setDescription("Réduction de bruit active, autonomie 30h");
            headphones.setPrice(1299.99);
            headphones.setImageUrl("https://via.placeholder.com/300x200?text=Headphones");
            headphones.setCategory(electronics);
            productRepository.save(headphones);

            Product javaBook = new Product();
            javaBook.setName("Java Spring Boot en pratique");
            javaBook.setDescription("Guide complet du développement Spring Boot 3");
            javaBook.setPrice(249.99);
            javaBook.setImageUrl("https://via.placeholder.com/300x200?text=Book");
            javaBook.setCategory(books);
            productRepository.save(javaBook);

            Product football = new Product();
            football.setName("Ballon de football Pro");
            football.setDescription("Ballon officiel taille 5, qualité match");
            football.setPrice(199.99);
            football.setImageUrl("https://via.placeholder.com/300x200?text=Football");
            football.setCategory(sport);
            productRepository.save(football);

            System.out.println(">>> DataInitializer: données de démonstration chargées !");
        }

        // ALWAYS ensure admin user exists (independent of categories)
        System.out.println("=== CHECKING ADMIN USER ===");
        try {
            if (userRepository.findByEmail("admin@estore.com").isEmpty()) {
                User admin = new User();
                admin.setFirstName("Admin");
                admin.setLastName("Super");
                admin.setEmail("admin@estore.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole("ADMIN");
                userRepository.save(admin);
                System.out.println("=== ADMIN USER CREATED ===");
            } else {
                System.out.println("=== ADMIN USER ALREADY EXISTS ===");
            }
        } catch (Exception e) {
            System.err.println("=== ADMIN USER CREATION FAILED: " + e.getMessage() + " ===");
            e.printStackTrace();
        }

        // ALWAYS ensure demo user exists
        try {
            if (userRepository.findByEmail("test@estore.com").isEmpty()) {
                User user = new User();
                user.setFirstName("Ahmed");
                user.setLastName("Test");
                user.setEmail("test@estore.com");
                user.setPassword(passwordEncoder.encode("password123"));
                user.setRole("USER");
                userRepository.save(user);
                System.out.println(">>> Demo user created");
            }
        } catch (Exception e) {
            System.err.println(">>> Demo user creation failed: " + e.getMessage());
        }

        // ALWAYS ensure every product has an inventory record
        List<Product> allProducts = productRepository.findAll();
        int created = 0;
        for (Product p : allProducts) {
            if (inventoryRepository.findByProductId(p.getId()).isEmpty()) {
                Inventory inv = new Inventory();
                inv.setProductId(p.getId());
                inv.setQuantity(10);
                inventoryRepository.save(inv);
                created++;
            }
        }
        if (created > 0) {
            System.out.println(">>> DataInitializer: " + created + " inventaire(s) créé(s) pour des produits manquants !");
        }

        System.out.println("=== DATAINITIALIZER FINISHED ===");
    }
}