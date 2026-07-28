package com.pos.controller;

import com.pos.dto.request.LoginRequest;
import com.pos.dto.request.RegisterRequest;
import com.pos.dto.response.ApiResponse;
import com.pos.dto.response.JwtResponse;
import com.pos.entity.Utilisateur;
import com.pos.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * POST /api/auth/login
     * Body: { "email": "...", "password": "..." }
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<JwtResponse>> login(@Valid @RequestBody LoginRequest request) {
        JwtResponse jwt = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Connexion réussie", jwt));
    }

    /**
     * POST /api/auth/register
     * Body: { "nom": "...", "email": "...", "password": "...", "idRole": 1 }
     * Only ADMIN should call this (protected in SecurityConfig via /api/admin/**)
     * For open registration remove the admin prefix or adjust SecurityConfig.
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<String>> register(@Valid @RequestBody RegisterRequest request) {
        Utilisateur user = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Compte créé avec succès", "ID: " + user.getIdUser()));
    }
}
