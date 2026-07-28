package com.pos.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "commandes")
@Getter @Setter @NoArgsConstructor
public class Commande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_commande")
    private Long idCommande;

    @Column(nullable = false, unique = true, length = 20)
    private String numero;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_table")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private TableRestaurant table;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_serveur", nullable = false)
    @JsonIgnoreProperties({"passwordHash", "hibernateLazyInitializer", "handler"})
    private Utilisateur serveur;

    @Column(name = "date_heure")
    private LocalDateTime dateHeure = LocalDateTime.now();

    @Column(name = "montant_total", precision = 12, scale = 2)
    private BigDecimal montantTotal = BigDecimal.ZERO;

    @Column(length = 15)
    private String etat = "EN_ATTENTE"; // EN_ATTENTE, EN_COURS, PRETE, PAYEE, ANNULEE

    @Column(name = "type_commande", length = 15)
    private String typeCommande = "SUR_PLACE"; // SUR_PLACE, A_EMPORTER, LIVRAISON

    @Column(length = 500)
    private String notes;

    @OneToMany(mappedBy = "commande", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonIgnoreProperties("commande")
    private List<LigneCommande> lignes = new ArrayList<>();

    public void calculerTotal() {
        this.montantTotal = lignes.stream()
                .map(l -> l.getPrixUnitaire().multiply(BigDecimal.valueOf(l.getQuantite())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
