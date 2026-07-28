package com.pos.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class CommandeRequest {

    private Integer idTable;

    @NotNull
    private List<LigneCommandeRequest> lignes;

    private String typeCommande = "SUR_PLACE";
    private String notes;

    // ---- inner DTO ----
    public static class LigneCommandeRequest {
        @NotNull private Long idProduit;
        @NotNull @Min(1) private Integer quantite;
        private String commentaire;

        public Long    getIdProduit()   { return idProduit; }
        public Integer getQuantite()    { return quantite; }
        public String  getCommentaire() { return commentaire; }
    }

    public Integer               getIdTable()      { return idTable; }
    public List<LigneCommandeRequest> getLignes()  { return lignes; }
    public String                getTypeCommande() { return typeCommande; }
    public String                getNotes()        { return notes; }
}
