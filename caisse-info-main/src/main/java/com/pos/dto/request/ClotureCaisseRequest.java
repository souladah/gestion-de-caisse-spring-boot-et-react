package com.pos.dto.request;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class ClotureCaisseRequest {
    @NotNull private BigDecimal montantReel;
    private String commentaire;

    public BigDecimal getMontantReel()  { return montantReel; }
    public String     getCommentaire()  { return commentaire; }
}
