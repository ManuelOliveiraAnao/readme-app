package pt.unl.fct.adc.readme.util;

/**
 * Errors — JSON error response helper.
 * Used by resources to return uniform error envelopes.
 */
public class Errors {
  public String error;

  public Errors(String message) {
    this.error = message;
  }
}
