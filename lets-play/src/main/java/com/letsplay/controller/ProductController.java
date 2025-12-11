package com.letsplay.controller;

import com.letsplay.dto.ProductRequest;
import com.letsplay.model.Product;
import com.letsplay.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    // Public endpoint - no authentication required
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        List<Product> products = productService.getAllProducts();
        return ResponseEntity.ok(products);
    }

    // Public endpoint - no authentication required
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        Product product = productService.getProductById(id);
        return ResponseEntity.ok(product);
    }

    // Protected endpoint - authentication required
    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody ProductRequest request,
                                                  Authentication authentication) {
        String userEmail = authentication.getName();
        Product product = productService.createProduct(request, userEmail);
        return ResponseEntity.status(HttpStatus.CREATED).body(product);
    }

    // Protected endpoint - authentication required, owner or admin only
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable String id,
                                                  @Valid @RequestBody ProductRequest request,
                                                  Authentication authentication) {
        Product product = productService.updateProduct(id, request, authentication);
        return ResponseEntity.ok(product);
    }

    // Protected endpoint - authentication required, owner or admin only
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable String id, Authentication authentication) {
        productService.deleteProduct(id, authentication);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
