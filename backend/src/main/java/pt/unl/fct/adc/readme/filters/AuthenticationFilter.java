package pt.unl.fct.adc.readme.filters;

import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.ext.Provider;
import jakarta.ws.rs.container.PreMatching;
import jakarta.ws.rs.core.HttpHeaders;
import java.util.Map;
import pt.unl.fct.adc.readme.repositories.UserRepository;
import pt.unl.fct.adc.readme.entities.User;

@Provider
@PreMatching
public class AuthenticationFilter implements ContainerRequestFilter {

  private final UserRepository userRepository = new UserRepository();

  @Override
  public void filter(ContainerRequestContext requestContext) {
    String path = requestContext.getUriInfo().getPath();

    // Skip public paths
    if (path.contains("/auth/register") ||
        path.contains("/auth/login") ||
        path.contains("/auth/recover")) {
      return;
    }

    String authHeader = requestContext.getHeaderString(HttpHeaders.AUTHORIZATION);
    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
      requestContext.abortWith(Response.status(401).entity("{\"error\":\"Missing token\"}").build());
      return;
    }

    String tokenId = authHeader.substring(7);

    try {
      Map<String, Object> tokenData = userRepository.findToken(tokenId);
      if (tokenData == null) {
        requestContext.abortWith(Response.status(401).entity("{\"error\":\"Invalid token\"}").build());
        return;
      }

      long expiresAt = ((Number) tokenData.get("expiresAt")).longValue();
      if (System.currentTimeMillis() > expiresAt) {
        userRepository.deleteToken(tokenId);
        requestContext.abortWith(Response.status(401).entity("{\"error\":\"Token expired\"}").build());
        return;
      }

      String userId = (String) tokenData.get("userId");
      String role = (String) tokenData.get("role");

      User user = userRepository.findById(userId);
      if (user == null || !user.state.equals("ACTIVE")) {
        requestContext.abortWith(Response.status(403).entity("{\"error\":\"User not active\"}").build());
        return;
      }

      requestContext.setSecurityContext(new SecurityContext() {
        @Override
        public String getAuthenticationScheme() {
          return "Bearer";
        }

        @Override
        public java.security.Principal getUserPrincipal() {
          return () -> userId;
        }

        @Override
        public boolean isUserInRole(String requiredRole) {
          return requiredRole.equals(role);
        }

        @Override
        public boolean isSecure() {
          return requestContext.getSecurityContext().isSecure();
        }
      });
    } catch (Exception e) {
      requestContext.abortWith(Response.status(401).entity("{\"error\":\"Authentication failed\"}").build());
    }
  }
}
