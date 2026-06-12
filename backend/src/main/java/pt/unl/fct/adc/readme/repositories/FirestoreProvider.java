package pt.unl.fct.adc.readme.repositories;

import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.FirestoreOptions;

/**
 * FirestoreProvider — singleton holder for Firestore client.
 * Reads credentials from GOOGLE_APPLICATION_CREDENTIALS (local) or
 * App Engine service account (production).
 */
public final class FirestoreProvider {
  private static Firestore db;

  public static synchronized Firestore get() {
    if (db == null) {
      db = FirestoreOptions.getDefaultInstance().getService();
    }
    return db;
  }

  private FirestoreProvider() {
  }
}
