package com.pos.dto.response;

public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String nom;
    private String email;
    private String role;

    public JwtResponse(String token, Long id, String nom, String email, String role) {
        this.token = token;
        this.id    = id;
        this.nom   = nom;
        this.email = email;
        this.role  = role;
    }

    public String getToken() { return token; }
    public String getType()  { return type; }
    public Long   getId()    { return id; }
    public String getNom()   { return nom; }
    public String getEmail() { return email; }
    public String getRole()  { return role; }
}
