package com.pos.controller;

import com.pos.dto.request.ClotureCaisseRequest;
import com.pos.dto.response.ApiResponse;
import com.pos.entity.ClotureCaisse;
import com.pos.service.ClotureCaisseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clotures")
public class ClotureCaisseController {

    private final ClotureCaisseService clotureCaisseService;

    public ClotureCaisseController(ClotureCaisseService clotureCaisseService) {
        this.clotureCaisseService = clotureCaisseService;
    }

    /** POST /api/clotures - Caissier clôture la caisse */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','CAISSIER')")
    public ResponseEntity<ApiResponse<ClotureCaisse>> cloturerCaisse(
            @Valid @RequestBody ClotureCaisseRequest request) {
        ClotureCaisse cloture = clotureCaisseService.cloturerCaisse(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Caisse clôturée avec succès", cloture));
    }

    /** GET /api/clotures - Historique des clôtures */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','GERANT','CAISSIER')")
    public ResponseEntity<ApiResponse<List<ClotureCaisse>>> getHistorique() {
        return ResponseEntity.ok(ApiResponse.ok(clotureCaisseService.getHistorique()));
    }
}
