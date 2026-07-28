package com.pos.controller;

import com.pos.dto.response.ApiResponse;
import com.pos.entity.Utilisateur;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.UtilisateurRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/utilisateurs")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public class UtilisateurController {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurController(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    /** GET /api/admin/utilisateurs */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Utilisateur>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(utilisateurRepository.findAll()));
    }

    /** GET /api/admin/utilisateurs/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Utilisateur>> getById(@PathVariable Long id) {
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        return ResponseEntity.ok(ApiResponse.ok(user));
    }

    /** PATCH /api/admin/utilisateurs/{id}/actif?valeur=false */
    @PatchMapping("/{id}/actif")
    public ResponseEntity<ApiResponse<Utilisateur>> toggleActif(
            @PathVariable Long id,
            @RequestParam Boolean valeur) {
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        user.setIsActive(valeur);
        return ResponseEntity.ok(ApiResponse.ok(utilisateurRepository.save(user)));
    }

    /** DELETE /api/admin/utilisateurs/{id} - désactivation */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        user.setIsActive(false);
        utilisateurRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Utilisateur désactivé", null));
    }
}
