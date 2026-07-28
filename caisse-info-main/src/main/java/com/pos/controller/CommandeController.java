package com.pos.controller;

import com.pos.dto.request.CommandeRequest;
import com.pos.dto.response.ApiResponse;
import com.pos.entity.Commande;
import com.pos.service.CommandeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/commandes")
public class CommandeController {

    private final CommandeService commandeService;

    public CommandeController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    /** POST /api/commandes - Serveur crée une commande */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','SERVEUR')")
    public ResponseEntity<ApiResponse<Commande>> creer(@Valid @RequestBody CommandeRequest request) {
        Commande commande = commandeService.creerCommande(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Commande créée", commande));
    }

    /** GET /api/commandes/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Commande>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(commandeService.getById(id)));
    }

    /** GET /api/commandes?etat=EN_ATTENTE */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Commande>>> getByEtat(
            @RequestParam(required = false, defaultValue = "EN_ATTENTE") String etat) {
        return ResponseEntity.ok(ApiResponse.ok(commandeService.getCommandesByEtat(etat)));
    }

    /** GET /api/commandes/mes-commandes - Serveur voit ses propres commandes */
    @GetMapping("/mes-commandes")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','SERVEUR')")
    public ResponseEntity<ApiResponse<List<Commande>>> getMesCommandes() {
        return ResponseEntity.ok(ApiResponse.ok(commandeService.getMesCommandes()));
    }

    /** PATCH /api/commandes/{id}/etat?valeur=EN_COURS */
    @PatchMapping("/{id}/etat")
    public ResponseEntity<ApiResponse<Commande>> changerEtat(
            @PathVariable Long id,
            @RequestParam String valeur) {
        return ResponseEntity.ok(ApiResponse.ok(commandeService.changerEtat(id, valeur)));
    }
}
