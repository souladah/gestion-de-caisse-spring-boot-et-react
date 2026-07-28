package com.pos.controller;

import com.pos.dto.response.ApiResponse;
import com.pos.entity.Produit;
import com.pos.service.ProduitService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produits")
public class ProduitController {

    private final ProduitService produitService;

    public ProduitController(ProduitService produitService) {
        this.produitService = produitService;
    }

    /** GET /api/produits */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Produit>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(produitService.getAll()));
    }

    /** GET /api/produits/stock-faible */
    @GetMapping("/stock-faible")
    public ResponseEntity<ApiResponse<List<Produit>>> getStockFaible() {
        return ResponseEntity.ok(ApiResponse.ok(produitService.getStockFaible()));
    }

    /** GET /api/produits/categorie/{id} */
    @GetMapping("/categorie/{id}")
    public ResponseEntity<ApiResponse<List<Produit>>> getByCategorie(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok(produitService.getByCategorie(id)));
    }

    /** GET /api/produits/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Produit>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(produitService.getById(id)));
    }

    /** POST /api/produits */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','GERANT')")
    public ResponseEntity<ApiResponse<Produit>> create(@RequestBody Produit produit) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Produit créé", produitService.save(produit)));
    }

    /** PUT /api/produits/{id} */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','GERANT')")
    public ResponseEntity<ApiResponse<Produit>> update(@PathVariable Long id,
            @RequestBody Produit produit) {
        produit.setIdProduit(id);
        return ResponseEntity.ok(ApiResponse.ok("Produit mis à jour", produitService.save(produit)));
    }

    /** DELETE /api/produits/{id} - Soft delete */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','GERANT')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        produitService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Produit désactivé", null));
    }
}
