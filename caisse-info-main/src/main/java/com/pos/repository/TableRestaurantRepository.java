package com.pos.repository;

import com.pos.entity.TableRestaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TableRestaurantRepository extends JpaRepository<TableRestaurant, Integer> {
    List<TableRestaurant> findByEtat(String etat);
}
