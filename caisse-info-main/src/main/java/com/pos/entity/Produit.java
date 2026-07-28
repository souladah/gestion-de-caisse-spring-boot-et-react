package com.pos.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "produits")
@Getter @Setter @NoArgsConstructor
public class Produit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_produit")
    private Long idProduit;

    @Column(nullable = false, length = 200)
    private String nom;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_categorie")
    private Categorie categorie;

    @Column(name = "prix_ht", nullable = false, precision = 10, scale = 2)
    private BigDecimal prixHt;

    @Column(name = "taux_tva", precision = 5, scale = 2)
    private BigDecimal tauxTva = new BigDecimal("20.00");

    @Column(nullable = false)
    private Integer stock = 0;

    @Column(name = "seuil_alerte")
    private Integer seuilAlerte = 5;

    @Column(name = "code_barre", unique = true, length = 50)
    private String codeBarre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 10)
    private String statut = "ACTIF";

    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();

    public BigDecimal getPrixTtc() {
        if (prixHt == null) return BigDecimal.ZERO;
        BigDecimal tva = tauxTva == null ? new BigDecimal("20.00") : tauxTva;
        return prixHt.multiply(BigDecimal.ONE.add(tva.divide(new BigDecimal("100"))));
    }

    public boolean isStockFaible() {
        return stock <= seuilAlerte;
    }

    // Convenience for service layer
    public Integer getIdCategorie() {
        return categorie != null ? categorie.getIdCategorie() : null;
    }

    public void setIdCategorie(Integer idCategorie) {
        // Used only to pass category id before full entity is set
    }
}
