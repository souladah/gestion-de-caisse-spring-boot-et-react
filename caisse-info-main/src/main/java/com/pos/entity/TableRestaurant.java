package com.pos.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tables_restaurant")
@Getter @Setter @NoArgsConstructor
public class TableRestaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_table")
    private Integer idTable;

    @Column(nullable = false, unique = true)
    private Integer numero;

    @Column(name = "nb_places")
    private Integer nbPlaces = 4;

    @Column(length = 15)
    private String etat = "LIBRE"; // LIBRE, OCCUPEE, RESERVEE, FERMEE
}
