package com.pos.service;

import com.pos.dto.request.CommandeRequest;
import com.pos.entity.*;
import com.pos.exception.BusinessException;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.*;
import com.pos.security.UserDetailsImpl;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class CommandeService {

    private final CommandeRepository commandeRepository;
    private final ProduitRepository produitRepository;
    private final TableRestaurantRepository tableRepository;
    private final UtilisateurRepository utilisateurRepository;

    public CommandeService(CommandeRepository commandeRepository,
                           ProduitRepository produitRepository,
                           TableRestaurantRepository tableRepository,
                           UtilisateurRepository utilisateurRepository) {
        this.commandeRepository  = commandeRepository;
        this.produitRepository   = produitRepository;
        this.tableRepository     = tableRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional
    public Commande creerCommande(CommandeRequest request) {
        UserDetailsImpl principal = (UserDetailsImpl) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();

        Utilisateur serveur = utilisateurRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", principal.getId()));

        Commande commande = new Commande();
        commande.setServeur(serveur);
        commande.setTypeCommande(request.getTypeCommande());
        commande.setNotes(request.getNotes());
        commande.setNumero(genererNumero());

        // Associate table
        if (request.getIdTable() != null) {
            TableRestaurant table = tableRepository.findById(request.getIdTable())
                    .orElseThrow(() -> new ResourceNotFoundException("Table", (long) request.getIdTable()));
            if ("OCCUPEE".equals(table.getEtat())) {
                throw new BusinessException("La table " + table.getNumero() + " est déjà occupée");
            }
            table.setEtat("OCCUPEE");
            tableRepository.save(table);
            commande.setTable(table);
        }

        // Build lignes
        for (CommandeRequest.LigneCommandeRequest lr : request.getLignes()) {
            Produit produit = produitRepository.findById(lr.getIdProduit())
                    .orElseThrow(() -> new ResourceNotFoundException("Produit", lr.getIdProduit()));
            if (produit.getStock() < lr.getQuantite()) {
                throw new BusinessException("Stock insuffisant pour : " + produit.getNom()
                        + " (disponible : " + produit.getStock() + ")");
            }

            LigneCommande ligne = new LigneCommande();
            ligne.setCommande(commande);
            ligne.setProduit(produit);
            ligne.setQuantite(lr.getQuantite());
            ligne.setPrixUnitaire(produit.getPrixTtc());
            ligne.setCommentaire(lr.getCommentaire());
            commande.getLignes().add(ligne);
        }

        commande.calculerTotal();
        return commandeRepository.save(commande);
    }

    @Transactional
    public Commande changerEtat(Long idCommande, String nouvelEtat) {
        Commande commande = commandeRepository.findById(idCommande)
                .orElseThrow(() -> new ResourceNotFoundException("Commande", idCommande));
        commande.setEtat(nouvelEtat);
        return commandeRepository.save(commande);
    }

    public List<Commande> getCommandesByEtat(String etat) {
        return commandeRepository.findByEtat(etat);
    }

    public Commande getById(Long id) {
        return commandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande", id));
    }

    public List<Commande> getMesCommandes() {
        UserDetailsImpl principal = (UserDetailsImpl) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return commandeRepository.findByServeurIdUser(principal.getId());
    }

    private String genererNumero() {
        String prefix = "CMD" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-";
        Integer max = commandeRepository.findMaxNumeroByPrefix(prefix);
        return prefix + String.format("%03d", (max == null ? 0 : max) + 1);
    }
}
