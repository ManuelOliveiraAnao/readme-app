package pt.unl.fct.adc.readme;

import org.glassfish.jersey.jackson.JacksonFeature;
import org.glassfish.jersey.server.ResourceConfig;

import jakarta.ws.rs.ApplicationPath;

@ApplicationPath("/rest")
public class RestApplication extends ResourceConfig {
  public RestApplication() {
    packages("pt.unl.fct.adc.readme.resources",
             "pt.unl.fct.adc.readme.filters");
    register(JacksonFeature.class);
  }
}
