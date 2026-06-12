package pt.unl.fct.adc.readme.resources;

import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import pt.unl.fct.adc.readme.services.AuthService;
import pt.unl.fct.adc.readme.repositories.UserRepository;
import pt.unl.fct.adc.readme.util.Errors;

@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
public class AuthResource {

  private final AuthService authService = new AuthService(new UserRepository());

  @POST
  @Path("/register")
  public Response register(AuthService.RegisterRequest req) {
    try {
      AuthService.RegisterResponse resp = authService.register(req);
      return Response.status(201).entity(resp).build();
    } catch (IllegalArgumentException e) {
      return Response.status(400).entity(new Errors(e.getMessage())).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @POST
  @Path("/login")
  public Response login(AuthService.LoginRequest req) {
    try {
      AuthService.LoginResponse resp = authService.login(req);
      return Response.ok(resp).build();
    } catch (SecurityException e) {
      return Response.status(403).entity(new Errors(e.getMessage())).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @DELETE
  @Path("/logout")
  public Response logout(AuthService.LogoutRequest req) {
    try {
      authService.logout(req.tokenId);
      return Response.noContent().build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @POST
  @Path("/recover")
  public Response recover(AuthService.RecoveryRequest req) {
    try {
      authService.requestRecovery(req.email);
      return Response.noContent().build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @POST
  @Path("/recover/confirm")
  public Response confirmRecovery(AuthService.RecoveryConfirmRequest req) {
    try {
      authService.confirmRecovery(req);
      return Response.noContent().build();
    } catch (IllegalArgumentException e) {
      return Response.status(400).entity(new Errors(e.getMessage())).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }
}
