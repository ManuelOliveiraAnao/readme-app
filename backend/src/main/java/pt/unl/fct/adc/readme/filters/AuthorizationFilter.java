package pt.unl.fct.adc.readme.filters;

import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;
import jakarta.annotation.security.RolesAllowed;
import org.glassfish.jersey.server.model.ResourceMethod;
import java.lang.reflect.Method;
import java.util.List;

@Provider
public class AuthorizationFilter implements ContainerRequestFilter {

  @Override
  public void filter(ContainerRequestContext requestContext) {
    try {
      @SuppressWarnings("unchecked")
      List<Object> matched = (List<Object>) requestContext.getProperty("org.glassfish.jersey.server.ContainerRequest.matched.resources");
      if (matched == null || matched.isEmpty()) {
        return;
      }

      Object resource = matched.get(matched.size() - 1);
      Method[] methods = resource.getClass().getDeclaredMethods();

      RolesAllowed rolesAllowed = null;
      for (Method method : methods) {
        if (method.isAnnotationPresent(RolesAllowed.class)) {
          rolesAllowed = method.getAnnotation(RolesAllowed.class);
          break;
        }
      }

      if (rolesAllowed == null) {
        return;
      }

      String[] allowedRoles = rolesAllowed.value();
      java.security.Principal principal = requestContext.getSecurityContext().getUserPrincipal();

      if (principal == null) {
        requestContext.abortWith(Response.status(401).entity("{\"error\":\"Not authenticated\"}").build());
        return;
      }

      boolean roleMatches = false;
      for (String role : allowedRoles) {
        if (requestContext.getSecurityContext().isUserInRole(role)) {
          roleMatches = true;
          break;
        }
      }

      if (!roleMatches) {
        requestContext.abortWith(Response.status(403).entity("{\"error\":\"Insufficient permissions\"}").build());
      }
    } catch (Exception e) {
      // Filter silently if there's an error accessing the method
    }
  }
}
