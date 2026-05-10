package com.e_commerce.e_commerce.review.entity;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Data
@Document(collection = "reviews")
public class ReviewDocument {

    // Getters (must exist for stream mapping)
    @Id
    private String id;
    private Long productId;    // ← Field name must match "productId"
    private Long userId;       // ← Field name must match "userId"
    private String authorName;
    // ← Critical for average calculation
    private int rating;
    private String comment;
    private LocalDateTime createdAt;

}