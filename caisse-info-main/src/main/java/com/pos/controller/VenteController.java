package com.pos.controller;

import com.pos.dto.request.VenteRequest;
import com.pos.dto.response.ApiResponse;
import com.pos.entity.Vente;
import com.pos.service.VenteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/ventes")
public class VenteController {

    private final VenteService venteService;

    public VenteController(VenteService venteService) {
        this.venteService = venteService;
    }

    /** POST /api/ventes - Caissier encaisse une commande */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','CAISSIER')")
    public ResponseEntity<ApiResponse<Vente>> encaisser(@Valid @RequestBody VenteRequest request) {
        Vente vente = venteService.encaisser(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Encaissement réussi", vente));
    }

    /** GET /api/ventes/jour - Ventes du jour */
    @GetMapping("/jour")
    public ResponseEntity<ApiResponse<List<Vente>>> getVentesDuJour() {
        return ResponseEntity.ok(ApiResponse.ok(venteService.getVentesDuJour()));
    }

    /** GET /api/ventes/ca-jour - CA du jour */
    @GetMapping("/ca-jour")
    public ResponseEntity<ApiResponse<BigDecimal>> getCaDuJour() {
        return ResponseEntity.ok(ApiResponse.ok(venteService.getCaDuJour()));
    }
}
