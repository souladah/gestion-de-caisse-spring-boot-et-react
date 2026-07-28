package com.pos.service;

import com.pos.entity.Produit;
import com.pos.exception.BusinessException;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.CategorieRepository;
import com.pos.repository.ProduitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProduitService {

    private final ProduitRepository produitRepository;
    private final CategorieRepository categorieRepository;

    public ProduitService(ProduitRepository produitRepository,
                          CategorieRepository categorieRepository) {
        this.produitRepository  = produitRepository;
        this.categorieRepository = categorieRepository;
    }

    public List<Produit> getAll() {
        return produitRepository.findByStatut("ACTIF");
    }

    public List<Produit> getByCategorie(Integer idCategorie) {
        return produitRepository.findByCategorieIdCategorieAndStatut(idCategorie, "ACTIF");
    }

    public List<Produit> getStockFaible() {
        return produitRepository.findProduitsStockFaible();
    }

    public Produit getById(Long id) {
        return produitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", id));
    }

    @Transactional
    public Produit save(Produit produit) {
        if (produit.getCategorie() != null && produit.getCategorie().getIdCategorie() != null) {
            categorieRepository.findById(produit.getCategorie().getIdCategorie())
                    .orElseThrow(() -> new ResourceNotFoundException("Catégorie",
                            (long) produit.getCategorie().getIdCategorie()));
        }
        return produitRepository.save(produit);
    }

    @Transactional
    public void delete(Long id) {
        Produit produit = getById(id);
        produit.setStatut("INACTIF");
        produitRepository.save(produit); // soft delete
    }
}

