package pt.unl.fct.adc.readme.filters;

import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.ext.Provider;
import org.glassfish.jersey.server.ContainerRequest;

/**
 * AuthenticationFilter — validates bearer tokens.
 * Stubs for Step 1.3 implementation.
 *
 * Responsibilities:
 * 1. Skip public endpoints (/auth/{register,login,recover*})
 * 2. Extract Authorization: Bearer header
 * 3. Look up token in tokens/{uuid} collection
 * 4. Check expiry; return 401 if expired or missing
 * 5. Re-read users/{userId}; check state != ACTIVE
 * 6. Set SecurityContext with { userId, role }
 */
@Provider
public class AuthenticationFilter implements ContainerRequestFilter {
  @Override
  public void filter(ContainerRequestContext requestContext) {
    // Step 1.3: extract and validate token
    // requestContext.setSecurityContext(new SecurityContext(...))
  }
}
