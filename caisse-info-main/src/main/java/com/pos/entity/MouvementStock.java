package com.pos.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "mouvements_stock")
@Getter @Setter @NoArgsConstructor
public class MouvementStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_mvt")
    private Long idMvt;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_produit", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Produit produit;

    @Column(name = "type_mvt", nullable = false, length = 15)
    private String typeMvt; // ENTREE, SORTIE, RETOUR, AJUSTEMENT

    @Column(nullable = false)
    private Integer quantite;

    @Column(length = 255)
    private String motif;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_user")
    @JsonIgnoreProperties({"passwordHash", "hibernateLazyInitializer", "handler"})
    private Utilisateur user;

    @Column(name = "date_mvt")
    private LocalDateTime dateMvt = LocalDateTime.now();

    @Column(name = "ref_type", length = 20)
    private String refType;

    @Column(name = "ref_id")
    private Long refId;
}
