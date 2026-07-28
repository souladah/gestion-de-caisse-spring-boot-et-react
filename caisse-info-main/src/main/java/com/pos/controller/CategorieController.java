package com.pos.controller;

import com.pos.dto.response.ApiResponse;
import com.pos.entity.Categorie;
import com.pos.repository.CategorieRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategorieController {

    private final CategorieRepository categorieRepository;

    public CategorieController(CategorieRepository categorieRepository) {
        this.categorieRepository = categorieRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Categorie>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(categorieRepository.findAll()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<ApiResponse<Categorie>> create(@RequestBody Categorie categorie) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Catégorie créée", categorieRepository.save(categorie)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<ApiResponse<Categorie>> update(@PathVariable Integer id,
                                                          @RequestBody Categorie categorie) {
        categorie.setIdCategorie(id);
        return ResponseEntity.ok(ApiResponse.ok(categorieRepository.save(categorie)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer id) {
        categorieRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Catégorie supprimée", null));
    }
}
