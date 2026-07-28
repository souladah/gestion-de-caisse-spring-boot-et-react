package com.pos.service;

import com.pos.dto.request.ClotureCaisseRequest;
import com.pos.entity.ClotureCaisse;
import com.pos.entity.Utilisateur;
import com.pos.exception.BusinessException;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.ClotureCaisseRepository;
import com.pos.repository.UtilisateurRepository;
import com.pos.security.UserDetailsImpl;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ClotureCaisseService {

    private final ClotureCaisseRepository clotureCaisseRepository;
    private final VenteService venteService;
    private final UtilisateurRepository utilisateurRepository;

    public ClotureCaisseService(ClotureCaisseRepository clotureCaisseRepository,
                                VenteService venteService,
                                UtilisateurRepository utilisateurRepository) {
        this.clotureCaisseRepository = clotureCaisseRepository;
        this.venteService            = venteService;
        this.utilisateurRepository   = utilisateurRepository;
    }

    @Transactional
    public ClotureCaisse cloturerCaisse(ClotureCaisseRequest request) {
        LocalDate today = LocalDate.now();
        if (clotureCaisseRepository.findByDateCloture(today).isPresent()) {
            throw new BusinessException("La caisse a déjà été clôturée aujourd'hui");
        }

        UserDetailsImpl principal = (UserDetailsImpl) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        Utilisateur caissier = utilisateurRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", principal.getId()));

        ClotureCaisse cloture = new ClotureCaisse();
        cloture.setCaissier(caissier);
        cloture.setDateCloture(today);
        cloture.setTotalSysteme(venteService.getCaDuJour());
        cloture.setMontantReel(request.getMontantReel());
        cloture.setCommentaire(request.getCommentaire());
        cloture.setStatut("VALIDEE");
        cloture.calculerDifference();

        return clotureCaisseRepository.save(cloture);
    }

    public List<ClotureCaisse> getHistorique() {
        return clotureCaisseRepository.findByOrderByDateClotureDesc();
    }
}
