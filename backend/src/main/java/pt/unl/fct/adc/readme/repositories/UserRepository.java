package pt.unl.fct.adc.readme.repositories;

import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QuerySnapshot;
import com.google.api.core.ApiFuture;
import pt.unl.fct.adc.readme.entities.User;

public class UserRepository {

  public User findById(String userId) throws Exception {
    Firestore db = FirestoreProvider.get();
    return db.collection("users").document(userId).get().get().toObject(User.class);
  }

  public User findByUsername(String username) throws Exception {
    Firestore db = FirestoreProvider.get();
    QuerySnapshot qs = db.collection("users")
        .whereEqualTo("username", username)
        .get()
        .get();
    if (qs.isEmpty()) return null;
    return qs.getDocuments().get(0).toObject(User.class);
  }

  public User findByEmail(String email) throws Exception {
    Firestore db = FirestoreProvider.get();
    QuerySnapshot qs = db.collection("users")
        .whereEqualTo("email", email)
        .get()
        .get();
    if (qs.isEmpty()) return null;
    return qs.getDocuments().get(0).toObject(User.class);
  }

  public User save(User user) throws Exception {
    Firestore db = FirestoreProvider.get();
    db.collection("users").document(user.userId).set(user).get();
    return user;
  }

  public void deleteToken(String tokenId) throws Exception {
    Firestore db = FirestoreProvider.get();
    db.collection("tokens").document(tokenId).delete().get();
  }

  public void saveToken(String tokenId, String userId, String role, long createdAt, long expiresAt) throws Exception {
    Firestore db = FirestoreProvider.get();
    db.collection("tokens").document(tokenId).set(new java.util.HashMap<String, Object>() {{
      put("tokenId", tokenId);
      put("userId", userId);
      put("role", role);
      put("createdAt", createdAt);
      put("expiresAt", expiresAt);
    }}).get();
  }

  public java.util.Map<String, Object> findToken(String tokenId) throws Exception {
    Firestore db = FirestoreProvider.get();
    return db.collection("tokens").document(tokenId).get().get().getData();
  }

  public void deleteAllUserTokens(String userId) throws Exception {
    Firestore db = FirestoreProvider.get();
    QuerySnapshot qs = db.collection("tokens")
        .whereEqualTo("userId", userId)
        .get()
        .get();
    for (var doc : qs.getDocuments()) {
      doc.getReference().delete().get();
    }
  }
}
