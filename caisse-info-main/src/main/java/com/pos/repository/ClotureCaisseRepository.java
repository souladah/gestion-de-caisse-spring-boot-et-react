package com.pos.repository;

import com.pos.entity.ClotureCaisse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClotureCaisseRepository extends JpaRepository<ClotureCaisse, Long> {
    Optional<ClotureCaisse> findByDateCloture(LocalDate date);
    List<ClotureCaisse> findByOrderByDateClotureDesc();
}
