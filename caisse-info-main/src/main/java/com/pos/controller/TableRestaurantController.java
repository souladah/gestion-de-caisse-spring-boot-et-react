package com.pos.controller;

import com.pos.dto.response.ApiResponse;
import com.pos.entity.TableRestaurant;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.TableRestaurantRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tables")
public class TableRestaurantController {

    private final TableRestaurantRepository tableRepository;

    public TableRestaurantController(TableRestaurantRepository tableRepository) {
        this.tableRepository = tableRepository;
    }

    /** GET /api/tables */
    @GetMapping
    public ResponseEntity<ApiResponse<List<TableRestaurant>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(tableRepository.findAll()));
    }

    /** GET /api/tables?etat=LIBRE */
    @GetMapping("/disponibles")
    public ResponseEntity<ApiResponse<List<TableRestaurant>>> getLibres() {
        return ResponseEntity.ok(ApiResponse.ok(tableRepository.findByEtat("LIBRE")));
    }

    /** POST /api/tables */
    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<ApiResponse<TableRestaurant>> create(@RequestBody TableRestaurant table) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Table créée", tableRepository.save(table)));
    }

    /** PATCH /api/tables/{id}/etat?valeur=LIBRE */
    @PatchMapping("/{id}/etat")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','CAISSIER')")
    public ResponseEntity<ApiResponse<TableRestaurant>> changerEtat(
            @PathVariable Integer id,
            @RequestParam String valeur) {
        TableRestaurant table = tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Table", (long) id));
        table.setEtat(valeur);
        return ResponseEntity.ok(ApiResponse.ok(tableRepository.save(table)));
    }

    /** DELETE /api/tables/{id} */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer id) {
        tableRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Table supprimée", null));
    }
}
