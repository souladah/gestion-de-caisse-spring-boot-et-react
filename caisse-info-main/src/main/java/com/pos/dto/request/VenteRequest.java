package com.pos.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class VenteRequest {
    @NotNull private Long idCommande;
    @NotBlank private String modePaiement;
    @NotNull private BigDecimal montantDonne;

    public Long       getIdCommande()    { return idCommande; }
    public String     getModePaiement()  { return modePaiement; }
    public BigDecimal getMontantDonne()  { return montantDonne; }
}
