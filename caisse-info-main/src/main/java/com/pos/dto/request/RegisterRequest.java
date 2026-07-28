package com.pos.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank @Size(min = 2, max = 100)
    private String nom;

    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 6, max = 100)
    private String password;

    @NotNull
    private Integer idRole;

    private String codeSpecifique;

    public String getNom()              { return nom; }
    public String getEmail()            { return email; }
    public String getPassword()         { return password; }
    public Integer getIdRole()          { return idRole; }
    public String getCodeSpecifique()   { return codeSpecifique; }

    public void setNom(String nom)                          { this.nom = nom; }
    public void setEmail(String email)                      { this.email = email; }
    public void setPassword(String password)               { this.password = password; }
    public void setIdRole(Integer idRole)                  { this.idRole = idRole; }
    public void setCodeSpecifique(String codeSpecifique)   { this.codeSpecifique = codeSpecifique; }
}
