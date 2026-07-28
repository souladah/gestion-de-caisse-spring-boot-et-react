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
@Table(name = "ventes")
@Getter @Setter @NoArgsConstructor
public class Vente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_vente")
    private Long idVente;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_commande", nullable = false, unique = true)
    @JsonIgnoreProperties({"lignes", "hibernateLazyInitializer", "handler"})
    private Commande commande;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_caissier", nullable = false)
    @JsonIgnoreProperties({"passwordHash", "hibernateLazyInitializer", "handler"})
    private Utilisateur caissier;

    @Column(name = "date_heure")
    private LocalDateTime dateHeure = LocalDateTime.now();

    @Column(name = "mode_paiement", nullable = false, length = 15)
    private String modePaiement; // ESPECES, CARTE, CHEQUE, MIXTE

    @Column(name = "montant_total", nullable = false, precision = 12, scale = 2)
    private BigDecimal montantTotal;

    @Column(name = "montant_donne", precision = 12, scale = 2)
    private BigDecimal montantDonne = BigDecimal.ZERO;

    @Column(name = "montant_rendu", precision = 12, scale = 2)
    private BigDecimal montantRendu = BigDecimal.ZERO;

    @Column(length = 10)
    private String etat = "PAYEE"; // PAYEE, ANNULEE, REMBOURSEE

    @OneToMany(mappedBy = "vente", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonIgnoreProperties("vente")
    private List<LigneVente> lignes = new ArrayList<>();

    public void calculerRendu() {
        if (montantDonne != null && montantTotal != null) {
            this.montantRendu = montantDonne.subtract(montantTotal);
        }
    }
}
