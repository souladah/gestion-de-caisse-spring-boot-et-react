package com.pos.controller;

import com.pos.dto.response.ApiResponse;
import com.pos.entity.Produit;
import com.pos.entity.Vente;
import com.pos.repository.CommandeRepository;
import com.pos.service.ProduitService;
import com.pos.service.VenteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rapports")
@PreAuthorize("hasAnyRole('ADMINISTRATEUR','GERANT')")
public class RapportController {

    private final VenteService venteService;
    private final ProduitService produitService;
    private final CommandeRepository commandeRepository;

    public RapportController(VenteService venteService,
                             ProduitService produitService,
                             CommandeRepository commandeRepository) {
        this.venteService        = venteService;
        this.produitService      = produitService;
        this.commandeRepository  = commandeRepository;
    }

    /** GET /api/rapports/dashboard - résumé complet du jour */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        Map<String, Object> dashboard = new HashMap<>();

        LocalDateTime debut = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime fin   = debut.plusDays(1);

        List<Vente>   ventesDuJour    = venteService.getVentesDuJour();
        BigDecimal    caDuJour        = venteService.getCaDuJour();
        List<Produit> stockFaible     = produitService.getStockFaible();
        long          nbCommandes     = commandeRepository.findByPeriode(debut, fin).size();

        dashboard.put("caDuJour",       caDuJour);
        dashboard.put("nbVentes",       ventesDuJour.size());
        dashboard.put("nbCommandes",    nbCommandes);
        dashboard.put("stockFaible",    stockFaible);
        dashboard.put("nbStockFaible",  stockFaible.size());

        return ResponseEntity.ok(ApiResponse.ok(dashboard));
    }

    /** GET /api/rapports/stock-faible */
    @GetMapping("/stock-faible")
    public ResponseEntity<ApiResponse<List<Produit>>> getStockFaible() {
        return ResponseEntity.ok(ApiResponse.ok(produitService.getStockFaible()));
    }

    /** GET /api/rapports/ventes-jour */
    @GetMapping("/ventes-jour")
    public ResponseEntity<ApiResponse<List<Vente>>> getVentesJour() {
        return ResponseEntity.ok(ApiResponse.ok(venteService.getVentesDuJour()));
    }
}
