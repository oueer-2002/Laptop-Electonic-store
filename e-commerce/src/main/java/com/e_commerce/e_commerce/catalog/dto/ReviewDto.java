package com.e_commerce.e_commerce.catalog.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReviewDto {

    private String id;
    private Long productId;
    private String username;
    private String comment;
    private int rating;
    private LocalDateTime createdAt;
}