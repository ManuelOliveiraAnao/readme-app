package pt.unl.fct.adc.readme.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;

/**
 * User — POJO mirroring users/{userId} in Firestore.
 * Fields from Architecture §3.
 */
public class User {
  public String userId;
  public String username;
  public String email;
  @JsonIgnore
  public String passwordHash;
  public String fullName;
  public String phoneNumber;
  public String dateOfBirth;
  public Role role = Role.END_USER;
  public String profileVisibility = "PUBLIC"; // PUBLIC | PRIVATE
  public String state = "ACTIVE"; // ACTIVE | SUSPENDED | DELETED

  // Optional address fields
  public String addressLine1;
  public String city;
  public String zip;
  public String country;

  // Gamification
  public long coins = 0;

  public User() {
  }

  public User(String userId, String username, String email) {
    this.userId = userId;
    this.username = username;
    this.email = email;
  }
}
