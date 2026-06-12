package pt.unl.fct.adc.readme.resources;

import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

/**
 * Auth endpoints: register, login, logout, recover.
 * Stubs for Phase 1 implementation.
 */
@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
public class AuthResource {

  @POST
  @Path("/register")
  public void register() {
    // Step 1.2: POST /auth/register → { username, email, password, ... }
    // → creates user + END_USER role → returns { userId, username, role }
  }

  @POST
  @Path("/login")
  public void login() {
    // Step 1.2: POST /auth/login → { username, password }
    // → returns { token, userId, username, role } or 403
  }

  @DELETE
  @Path("/logout")
  public void logout() {
    // Step 1.2: DELETE /auth/logout → deletes token → 204
  }

  @POST
  @Path("/recover")
  public void recover() {
    // Step 1.2: POST /auth/recover → { email } → sends recovery code
  }

  @POST
  @Path("/recover/confirm")
  public void confirmRecovery() {
    // Step 1.2: POST /auth/recover/confirm → { email, code, newPassword }
    // → sets password + invalidates all tokens → 204
  }
}
