package pt.unl.fct.adc.readme.services;

import pt.unl.fct.adc.readme.repositories.UserRepository;
import pt.unl.fct.adc.readme.entities.User;
import pt.unl.fct.adc.readme.util.PasswordUtil;
import java.util.UUID;

public class AuthService {

  private final UserRepository userRepository;

  public AuthService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  public static class RegisterRequest {
    public String username;
    public String email;
    public String password;
  }

  public static class RegisterResponse {
    public String userId;
    public String username;
    public String role;
  }

  public static class LoginRequest {
    public String username;
    public String password;
  }

  public static class LoginResponse {
    public String token;
    public String userId;
    public String username;
    public String role;
  }

  public static class LogoutRequest {
    public String tokenId;
  }

  public static class RecoveryRequest {
    public String email;
  }

  public static class RecoveryConfirmRequest {
    public String email;
    public String code;
    public String newPassword;
  }

  public RegisterResponse register(RegisterRequest req) throws Exception {
    PasswordUtil.Strength strength = PasswordUtil.score(req.password);
    if (!strength.strong) {
      throw new IllegalArgumentException("Password too weak: " + strength.label);
    }

    User existing = userRepository.findByUsername(req.username);
    if (existing != null) {
      throw new IllegalArgumentException("Username already taken");
    }

    User existingEmail = userRepository.findByEmail(req.email);
    if (existingEmail != null) {
      throw new IllegalArgumentException("Email already in use");
    }

    User user = new User();
    user.userId = UUID.randomUUID().toString();
    user.username = req.username;
    user.email = req.email;
    user.passwordHash = PasswordUtil.hash(req.password);
    user.state = "ACTIVE";
    user.role = pt.unl.fct.adc.readme.entities.Role.END_USER;

    userRepository.save(user);

    RegisterResponse resp = new RegisterResponse();
    resp.userId = user.userId;
    resp.username = user.username;
    resp.role = user.role.toString();
    return resp;
  }

  public LoginResponse login(LoginRequest req) throws Exception {
    User user = userRepository.findByUsername(req.username);
    if (user == null || !PasswordUtil.verify(req.password, user.passwordHash)) {
      throw new SecurityException("Invalid credentials");
    }

    if (!user.state.equals("ACTIVE")) {
      throw new SecurityException("User account is not active");
    }

    String tokenId = UUID.randomUUID().toString();
    long now = System.currentTimeMillis();
    long expiresAt = now + (2 * 60 * 60 * 1000); // 2 hours

    userRepository.saveToken(tokenId, user.userId, user.role.toString(), now, expiresAt);

    LoginResponse resp = new LoginResponse();
    resp.token = tokenId;
    resp.userId = user.userId;
    resp.username = user.username;
    resp.role = user.role.toString();
    return resp;
  }

  public void logout(String tokenId) throws Exception {
    userRepository.deleteToken(tokenId);
  }

  public void requestRecovery(String email) throws Exception {
    User user = userRepository.findByEmail(email);
    if (user == null) {
      // Don't leak whether email exists
      return;
    }
    String code = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    // TODO: store recovery code in Firestore (recovery/{email}) with expiry
    // For now, this is a stub
  }

  public void confirmRecovery(RecoveryConfirmRequest req) throws Exception {
    User user = userRepository.findByEmail(req.email);
    if (user == null) {
      throw new IllegalArgumentException("User not found");
    }

    PasswordUtil.Strength strength = PasswordUtil.score(req.newPassword);
    if (!strength.strong) {
      throw new IllegalArgumentException("Password too weak: " + strength.label);
    }

    user.passwordHash = PasswordUtil.hash(req.newPassword);
    userRepository.save(user);

    // Delete all tokens for this user
    userRepository.deleteAllUserTokens(user.userId);
  }
}
