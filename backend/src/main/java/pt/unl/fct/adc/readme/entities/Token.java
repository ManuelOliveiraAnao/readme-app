package pt.unl.fct.adc.readme.entities;

/**
 * Token — POJO mirroring tokens/{tokenId} in Firestore.
 * Fields from Architecture §3.
 */
public class Token {
  public String tokenId;
  public String userId;
  public Role role;
  public long createdAt;
  public long expiresAt;

  public Token() {
  }

  public Token(String tokenId, String userId, Role role, long createdAt, long expiresAt) {
    this.tokenId = tokenId;
    this.userId = userId;
    this.role = role;
    this.createdAt = createdAt;
    this.expiresAt = expiresAt;
  }

  public boolean isExpired() {
    return System.currentTimeMillis() > expiresAt;
  }
}
