package com.e_commerce.e_commerce.customer.service;

import com.e_commerce.e_commerce.config.JwtUtil;
import com.e_commerce.e_commerce.customer.dto.AuthResponse;
import com.e_commerce.e_commerce.customer.dto.RegisterRequest;
import com.e_commerce.e_commerce.customer.entity.Profile;
import com.e_commerce.e_commerce.customer.entity.User;
import com.e_commerce.e_commerce.customer.repository.ProfileRepository;
import com.e_commerce.e_commerce.customer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email déjà utilisé");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        User saved = userRepository.save(user);

        Profile profile = new Profile();
        profile.setUser(saved);
        profileRepository.save(profile);

        String token = jwtUtil.generateToken(saved.getId(), saved.getEmail(), saved.getRole());

        return new AuthResponse(token, saved.getId(), saved.getFirstName(),
                saved.getLastName(), saved.getEmail(), saved.getRole());
    }

    public AuthResponse login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Mot de passe incorrect");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());

        return new AuthResponse(token, user.getId(), user.getFirstName(),
                user.getLastName(), user.getEmail(), user.getRole());
    }
}