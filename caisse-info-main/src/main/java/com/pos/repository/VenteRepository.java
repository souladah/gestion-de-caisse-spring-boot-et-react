package com.pos.repository;

import com.pos.entity.Vente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface VenteRepository extends JpaRepository<Vente, Long> {
    List<Vente> findByEtat(String etat);
    List<Vente> findByCaissierIdUser(Long idCaissier);

    @Query("SELECT v FROM Vente v WHERE v.dateHeure BETWEEN :debut AND :fin AND v.etat = 'PAYEE'")
    List<Vente> findByPeriode(@Param("debut") LocalDateTime debut, @Param("fin") LocalDateTime fin);

    @Query("SELECT COALESCE(SUM(v.montantTotal), 0) FROM Vente v WHERE v.dateHeure BETWEEN :debut AND :fin AND v.etat = 'PAYEE'")
    BigDecimal sumByPeriode(@Param("debut") LocalDateTime debut, @Param("fin") LocalDateTime fin);
}
