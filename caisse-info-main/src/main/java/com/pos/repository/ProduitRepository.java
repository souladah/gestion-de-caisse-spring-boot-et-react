package com.pos.repository;

import com.pos.entity.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProduitRepository extends JpaRepository<Produit, Long> {
    List<Produit> findByStatut(String statut);
    List<Produit> findByCategorieIdCategorieAndStatut(Integer idCategorie, String statut);
    Optional<Produit> findByCodeBarre(String codeBarre);

    @Query("SELECT p FROM Produit p WHERE p.stock <= p.seuilAlerte AND p.statut = 'ACTIF'")
    List<Produit> findProduitsStockFaible();
}
