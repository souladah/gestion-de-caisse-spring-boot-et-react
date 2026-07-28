package com.pos.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "clotures_caisse")
@Getter @Setter @NoArgsConstructor
public class ClotureCaisse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_cloture")
    private Long idCloture;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_caissier", nullable = false)
    @JsonIgnoreProperties({"passwordHash", "hibernateLazyInitializer", "handler"})
    private Utilisateur caissier;

    @Column(name = "date_cloture", nullable = false)
    private LocalDate dateCloture = LocalDate.now();

    @Column(name = "total_systeme", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalSysteme;

    @Column(name = "montant_reel", nullable = false, precision = 12, scale = 2)
    private BigDecimal montantReel;

    @Column(precision = 12, scale = 2)
    private BigDecimal difference = BigDecimal.ZERO;

    @Column(length = 500)
    private String commentaire;

    @Column(length = 10)
    private String statut = "EN_COURS"; // EN_COURS, VALIDEE, REJETEE

    public void calculerDifference() {
        if (montantReel != null && totalSysteme != null) {
            this.difference = montantReel.subtract(totalSysteme);
        }
    }
}
