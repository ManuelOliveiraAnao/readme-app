package pt.unl.fct.adc.readme.util;

import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBKDFKeySpec;

/**
 * PasswordUtil — password strength scoring and hashing.
 * MUST match frontend rules in frontend/src/util/password.js
 * See: docs/contracts.md
 */
public class PasswordUtil {

  // Strength scoring — same rules as frontend
  public static class Strength {
    public final int score;
    public final String label;
    public final boolean strong;

    public Strength(int score, String label, boolean strong) {
      this.score = score;
      this.label = label;
      this.strong = strong;
    }
  }

  public static Strength score(String pw) {
    if (pw == null || pw.isEmpty()) {
      return new Strength(0, "empty", false);
    }

    int points = 0;
    if (pw.length() >= 8) points++;
    if (pw.length() >= 12) points++;
    if (pw.matches(".*[a-z].*") && pw.matches(".*[A-Z].*")) points++;
    if (pw.matches(".*\\d.*")) points++;
    if (pw.matches(".*[^A-Za-z0-9].*")) points++;

    if (points <= 2) return new Strength(points, "weak", false);
    if (points <= 3) return new Strength(points, "medium", false);
    return new Strength(points, "strong", true);
  }

  // Password hashing — PBKDF2WithHmacSHA512
  private static final int ITERATIONS = 100_000;
  private static final int KEY_LENGTH = 256;
  private static final String ALGORITHM = "PBKDF2WithHmacSHA512";

  public static String hash(String password) throws Exception {
    SecureRandom random = new SecureRandom();
    byte[] salt = new byte[16];
    random.nextBytes(salt);
    return hash(password, salt);
  }

  private static String hash(String password, byte[] salt) throws Exception {
    PBKDFKeySpec spec = new PBKDFKeySpec(
        password.toCharArray(),
        salt,
        ITERATIONS,
        KEY_LENGTH
    );
    SecretKeyFactory factory = SecretKeyFactory.getInstance(ALGORITHM);
    byte[] hash = factory.generateSecret(spec).getEncoded();

    String saltB64 = Base64.getEncoder().encodeToString(salt);
    String hashB64 = Base64.getEncoder().encodeToString(hash);
    return ITERATIONS + ":" + saltB64 + ":" + hashB64;
  }

  public static boolean verify(String password, String storedHash) throws Exception {
    String[] parts = storedHash.split(":");
    if (parts.length != 3) throw new IllegalArgumentException("Invalid hash format");

    int iterations = Integer.parseInt(parts[0]);
    byte[] salt = Base64.getDecoder().decode(parts[1]);
    String hashB64 = parts[2];

    PBKDFKeySpec spec = new PBKDFKeySpec(
        password.toCharArray(),
        salt,
        iterations,
        KEY_LENGTH
    );
    SecretKeyFactory factory = SecretKeyFactory.getInstance(ALGORITHM);
    byte[] hash = factory.generateSecret(spec).getEncoded();
    String computedHashB64 = Base64.getEncoder().encodeToString(hash);

    return hashB64.equals(computedHashB64);
  }
}
