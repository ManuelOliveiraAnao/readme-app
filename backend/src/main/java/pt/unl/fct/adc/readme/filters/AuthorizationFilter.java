package pt.unl.fct.adc.readme.filters;

import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;

/**
 * AuthorizationFilter — enforces @RolesAllowed on resource methods.
 * Stubs for Step 1.3 implementation.
 *
 * Responsibility: after AuthenticationFilter sets SecurityContext,
 * inspect the resource method for @RolesAllowed. If role mismatch, return 403.
 */
@Provider
public class AuthorizationFilter implements ContainerRequestFilter {
  @Override
  public void filter(ContainerRequestContext requestContext) {
    // Step 1.3: check @RolesAllowed and enforce role match
  }
}
