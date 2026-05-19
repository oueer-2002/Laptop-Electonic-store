package com.e_commerce.e_commerce.review.controller;

import com.e_commerce.e_commerce.customer.repository.UserRepository;
import com.e_commerce.e_commerce.review.entity.ReviewDocument;
import com.e_commerce.e_commerce.review.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ReviewDocument> createReview(@RequestBody ReviewDocument review) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        Long userId = userRepository.findByEmail(email)
                .map(com.e_commerce.e_commerce.customer.entity.User::getId)
                .orElse(null);
        review.setUserId(userId);
        ReviewDocument saved = reviewService.addReview(review);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewDocument>> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getReviewsByProduct(productId));
    }

    @GetMapping("/product/{productId}/average")
    public ResponseEntity<Double> getAverageRating(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getAverageRating(productId));
    }
}