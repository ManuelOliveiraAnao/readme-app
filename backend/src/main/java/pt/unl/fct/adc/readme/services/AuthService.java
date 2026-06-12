package pt.unl.fct.adc.readme.services;

/**
 * AuthService — business logic for auth operations.
 * No JAX-RS imports; testable in isolation.
 *
 * Responsibilities (Phase 1):
 * - register(username, email, password, ...) → creates user + returns userData
 * - login(username, password) → validates + creates token → returns tokenId + userData
 * - logout(tokenId) → deletes token
 * - requestRecovery(email) → generates one-time recovery code
 * - confirmRecovery(email, code, newPassword) → validates code + sets password + deletes all tokens
 *
 * All call PasswordUtil and repositories; none speak HTTP.
 */
public class AuthService {
  // Stubs for Phase 1 implementation
}
