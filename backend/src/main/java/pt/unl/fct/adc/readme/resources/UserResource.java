package pt.unl.fct.adc.readme.resources;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import org.glassfish.jersey.server.wadl.internal.WadlResource;

/**
 * User profile + admin endpoints.
 * Stubs for Phase 1 implementation.
 */
@Path("/users")
@Produces(MediaType.APPLICATION_JSON)
public class UserResource {

  @GET
  @Path("/{id}")
  public void getUser(@PathParam("id") String userId) {
    // Step 1.4: GET /users/{id} → visibility-aware response
  }

  @PUT
  @Path("/{id}")
  public void updateUser(@PathParam("id") String userId) {
    // Step 1.4: PUT /users/{id} → self or SysAdmin only
  }

  @PUT
  @Path("/{id}/role")
  public void setRole(@PathParam("id") String userId) {
    // Step 1.4: PUT /users/{id}/role → SysAdmin only
  }

  @PUT
  @Path("/{id}/state")
  public void setState(@PathParam("id") String userId) {
    // Step 1.4: PUT /users/{id}/state → SysAdmin only
  }

  @GET
  public void listUsers() {
    // Step 1.4: GET /users → SysAdmin only (paged list)
  }
}
