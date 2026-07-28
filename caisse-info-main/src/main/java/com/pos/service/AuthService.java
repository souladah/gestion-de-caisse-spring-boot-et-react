package com.pos.service;

import com.pos.dto.request.LoginRequest;
import com.pos.dto.request.RegisterRequest;
import com.pos.dto.response.JwtResponse;
import com.pos.entity.Role;
import com.pos.entity.Utilisateur;
import com.pos.exception.BusinessException;
import com.pos.exception.ResourceNotFoundException;
import com.pos.repository.RoleRepository;
import com.pos.repository.UtilisateurRepository;
import com.pos.security.JwtUtils;
import com.pos.security.UserDetailsImpl;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UtilisateurRepository utilisateurRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public AuthService(AuthenticationManager authenticationManager,
                       UtilisateurRepository utilisateurRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtils jwtUtils) {
        this.authenticationManager = authenticationManager;
        this.utilisateurRepository  = utilisateurRepository;
        this.roleRepository         = roleRepository;
        this.passwordEncoder        = passwordEncoder;
        this.jwtUtils               = jwtUtils;
    }

    @Transactional
    public JwtResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = jwtUtils.generateJwtToken(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        // Update last_login
        utilisateurRepository.findByEmail(request.getEmail()).ifPresent(u -> {
            u.setLastLogin(LocalDateTime.now());
            utilisateurRepository.save(u);
        });

        return new JwtResponse(jwt, userDetails.getId(), userDetails.getNom(),
                               userDetails.getUsername(), userDetails.getRole());
    }

    @Transactional
    public Utilisateur register(RegisterRequest request) {
        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Cet email est déjà utilisé : " + request.getEmail());
        }

        Role role = roleRepository.findById(request.getIdRole())
                .orElseThrow(() -> new ResourceNotFoundException("Rôle", (long) request.getIdRole()));

        Utilisateur user = new Utilisateur();
        user.setNom(request.getNom());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setCodeSpecifique(request.getCodeSpecifique());

        return utilisateurRepository.save(user);
    }
}
