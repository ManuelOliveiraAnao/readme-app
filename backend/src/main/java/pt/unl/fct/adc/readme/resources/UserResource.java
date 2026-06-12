package pt.unl.fct.adc.readme.resources;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.annotation.security.RolesAllowed;
import pt.unl.fct.adc.readme.repositories.UserRepository;
import pt.unl.fct.adc.readme.entities.User;
import pt.unl.fct.adc.readme.util.Errors;
import java.util.HashMap;
import java.util.Map;

@Path("/users")
@Produces(MediaType.APPLICATION_JSON)
public class UserResource {

  private final UserRepository userRepository = new UserRepository();

  public static class UserDTO {
    public String userId;
    public String username;
    public String email;
    public String fullName;
    public String phoneNumber;
    public String dateOfBirth;
    public String role;
    public String profileVisibility;
    public String state;
    public String addressLine1;
    public String city;
    public String zip;
    public String country;
    public long coins;
  }

  public static class SetRoleRequest {
    public String role;
  }

  public static class SetStateRequest {
    public String state;
  }

  private UserDTO userToDTO(User user, boolean isPrivateViewer) {
    UserDTO dto = new UserDTO();
    if (isPrivateViewer && user.profileVisibility.equals("PRIVATE")) {
      dto.userId = user.userId;
      dto.username = user.username;
      return dto;
    }
    dto.userId = user.userId;
    dto.username = user.username;
    dto.email = user.email;
    dto.fullName = user.fullName;
    dto.phoneNumber = user.phoneNumber;
    dto.dateOfBirth = user.dateOfBirth;
    dto.role = user.role.toString();
    dto.profileVisibility = user.profileVisibility;
    dto.state = user.state;
    dto.addressLine1 = user.addressLine1;
    dto.city = user.city;
    dto.zip = user.zip;
    dto.country = user.country;
    dto.coins = user.coins;
    return dto;
  }

  @GET
  @Path("/{id}")
  public Response getUser(@PathParam("id") String userId, @Context SecurityContext securityContext) {
    try {
      User user = userRepository.findById(userId);
      if (user == null) {
        return Response.status(404).entity(new Errors("User not found")).build();
      }

      String currentUserId = securityContext.getUserPrincipal().getName();
      boolean isSelf = currentUserId.equals(userId);
      boolean isSysAdmin = securityContext.isUserInRole("SYSADMIN");
      boolean isPrivateViewer = !isSelf && !isSysAdmin;

      return Response.ok(userToDTO(user, isPrivateViewer)).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @PUT
  @Path("/{id}")
  public Response updateUser(@PathParam("id") String userId, UserDTO updateData, @Context SecurityContext securityContext) {
    try {
      String currentUserId = securityContext.getUserPrincipal().getName();
      boolean isSelf = currentUserId.equals(userId);
      boolean isSysAdmin = securityContext.isUserInRole("SYSADMIN");

      if (!isSelf && !isSysAdmin) {
        return Response.status(403).entity(new Errors("Cannot update other users")).build();
      }

      User user = userRepository.findById(userId);
      if (user == null) {
        return Response.status(404).entity(new Errors("User not found")).build();
      }

      if (updateData.fullName != null) user.fullName = updateData.fullName;
      if (updateData.phoneNumber != null) user.phoneNumber = updateData.phoneNumber;
      if (updateData.dateOfBirth != null) user.dateOfBirth = updateData.dateOfBirth;
      if (updateData.profileVisibility != null) user.profileVisibility = updateData.profileVisibility;
      if (updateData.addressLine1 != null) user.addressLine1 = updateData.addressLine1;
      if (updateData.city != null) user.city = updateData.city;
      if (updateData.zip != null) user.zip = updateData.zip;
      if (updateData.country != null) user.country = updateData.country;

      userRepository.save(user);
      return Response.ok(userToDTO(user, false)).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @PUT
  @Path("/{id}/role")
  @RolesAllowed("SYSADMIN")
  public Response setRole(@PathParam("id") String userId, SetRoleRequest request) {
    try {
      User user = userRepository.findById(userId);
      if (user == null) {
        return Response.status(404).entity(new Errors("User not found")).build();
      }

      try {
        user.role = pt.unl.fct.adc.readme.entities.Role.valueOf(request.role);
      } catch (IllegalArgumentException e) {
        return Response.status(400).entity(new Errors("Invalid role")).build();
      }

      userRepository.save(user);
      return Response.ok(userToDTO(user, false)).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @PUT
  @Path("/{id}/state")
  @RolesAllowed("SYSADMIN")
  public Response setState(@PathParam("id") String userId, SetStateRequest request) {
    try {
      User user = userRepository.findById(userId);
      if (user == null) {
        return Response.status(404).entity(new Errors("User not found")).build();
      }

      user.state = request.state;
      userRepository.save(user);
      return Response.ok(userToDTO(user, false)).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }

  @GET
  @RolesAllowed("SYSADMIN")
  public Response listUsers(@QueryParam("limit") @jakarta.ws.rs.DefaultValue("20") int limit,
                            @QueryParam("offset") @jakarta.ws.rs.DefaultValue("0") int offset) {
    try {
      // TODO: Implement pagination from Firestore
      Map<String, Object> response = new HashMap<>();
      response.put("users", java.util.Collections.emptyList());
      response.put("total", 0);
      return Response.ok(response).build();
    } catch (Exception e) {
      return Response.status(500).entity(new Errors("Internal server error")).build();
    }
  }
}
