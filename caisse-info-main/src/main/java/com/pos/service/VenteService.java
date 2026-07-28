package com.pos.service;

import com.pos.dto.request.VenteRequest;
import com.pos.entity.*;
import com.pos.exception.BusinessException;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.*;
import com.pos.security.UserDetailsImpl;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class VenteService {

    private final VenteRepository venteRepository;
    private final CommandeRepository commandeRepository;
    private final ProduitRepository produitRepository;
    private final MouvementStockRepository mouvementRepository;
    private final UtilisateurRepository utilisateurRepository;

    public VenteService(VenteRepository venteRepository,
                        CommandeRepository commandeRepository,
                        ProduitRepository produitRepository,
                        MouvementStockRepository mouvementRepository,
                        UtilisateurRepository utilisateurRepository) {
        this.venteRepository       = venteRepository;
        this.commandeRepository    = commandeRepository;
        this.produitRepository     = produitRepository;
        this.mouvementRepository   = mouvementRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional
    public Vente encaisser(VenteRequest request) {
        UserDetailsImpl principal = (UserDetailsImpl) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();

        Commande commande = commandeRepository.findById(request.getIdCommande())
                .orElseThrow(() -> new ResourceNotFoundException("Commande", request.getIdCommande()));

        if ("PAYEE".equals(commande.getEtat()) || "ANNULEE".equals(commande.getEtat())) {
            throw new BusinessException("La commande ne peut pas être encaissée (état: " + commande.getEtat() + ")");
        }

        Utilisateur caissier = utilisateurRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", principal.getId()));

        // Decrease stock and record movement
        for (LigneCommande ligne : commande.getLignes()) {
            Produit produit = ligne.getProduit();
            if (produit.getStock() < ligne.getQuantite()) {
                throw new BusinessException("Stock insuffisant lors de l'encaissement : " + produit.getNom());
            }
            produit.setStock(produit.getStock() - ligne.getQuantite());
            produitRepository.save(produit);

            MouvementStock mvt = new MouvementStock();
            mvt.setProduit(produit);
            mvt.setTypeMvt("SORTIE");
            mvt.setQuantite(ligne.getQuantite());
            mvt.setMotif("Vente commande " + commande.getNumero());
            mvt.setUser(caissier);
            mvt.setRefType("COMMANDE");
            mvt.setRefId(commande.getIdCommande());
            mouvementRepository.save(mvt);
        }

        // Create vente
        Vente vente = new Vente();
        vente.setCommande(commande);
        vente.setCaissier(caissier);
        vente.setModePaiement(request.getModePaiement());
        vente.setMontantTotal(commande.getMontantTotal());
        vente.setMontantDonne(request.getMontantDonne());
        vente.setMontantRendu(request.getMontantDonne().subtract(commande.getMontantTotal()));

        // Create lignes vente
        for (LigneCommande lc : commande.getLignes()) {
            LigneVente lv = new LigneVente();
            lv.setVente(vente);
            lv.setProduit(lc.getProduit());
            lv.setQuantite(lc.getQuantite());
            lv.setPrixUnitaire(lc.getPrixUnitaire());
            lv.setTotalLigne(lc.getSousTotal());
            vente.getLignes().add(lv);
        }

        // Update commande state
        commande.setEtat("PAYEE");
        if (commande.getTable() != null) {
            commande.getTable().setEtat("LIBRE");
        }
        commandeRepository.save(commande);

        return venteRepository.save(vente);
    }

    public List<Vente> getVentesDuJour() {
        LocalDateTime debut = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime fin   = debut.plusDays(1);
        return venteRepository.findByPeriode(debut, fin);
    }

    public BigDecimal getCaDuJour() {
        LocalDateTime debut = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime fin   = debut.plusDays(1);
        return venteRepository.sumByPeriode(debut, fin);
    }
}
