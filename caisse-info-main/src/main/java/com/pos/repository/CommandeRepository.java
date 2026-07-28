package com.pos.repository;

import com.pos.entity.Commande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CommandeRepository extends JpaRepository<Commande, Long> {
    List<Commande> findByEtat(String etat);

    List<Commande> findByServeurIdUser(Long idServeur);

    List<Commande> findByTableIdTable(Integer idTable);

    @Query("SELECT c FROM Commande c WHERE c.dateHeure BETWEEN :debut AND :fin")
    List<Commande> findByPeriode(@Param("debut") LocalDateTime debut, @Param("fin") LocalDateTime fin);

    @Query("SELECT COALESCE(MAX(CAST(SUBSTRING(c.numero, 13) AS int)), 0) FROM Commande c WHERE c.numero LIKE :prefix%")
    Integer findMaxNumeroByPrefix(@Param("prefix") String prefix);
}
