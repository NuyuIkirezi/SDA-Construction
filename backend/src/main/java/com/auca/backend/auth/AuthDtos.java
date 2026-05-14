package com.auca.backend.auth;

import com.auca.backend.user.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthDtos {

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank String name,
            @Email @NotBlank String email,
            @NotBlank String password,
            Role role
    ) {}

    public record AuthResponse(
            String token,
            String name,
            String email,
            Role role
    ) {}
}
