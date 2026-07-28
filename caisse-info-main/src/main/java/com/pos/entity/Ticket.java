package com.pos.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "tickets")
@Getter @Setter @NoArgsConstructor
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ticket")
    private Long idTicket;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_vente", nullable = false, unique = true)
    private Vente vente;

    @Column(name = "contenu_html", nullable = false, columnDefinition = "LONGTEXT")
    private String contenuHtml;

    @Column(length = 10)
    private String format = "THERMIQUE"; // THERMIQUE, PDF

    @Column(name = "date_impression")
    private LocalDateTime dateImpression = LocalDateTime.now();

    @Column(name = "nb_impressions")
    private Integer nbImpressions = 1;
}
