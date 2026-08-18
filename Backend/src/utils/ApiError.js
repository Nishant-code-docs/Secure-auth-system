/**
 * Custom API error class.
 *
 * Throw this anywhere in your controllers or services and the
 * global error handler will format it into a consistent response.
 *
 * @example throw new ApiError(409, "Email is already registered");
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code.
   * @param {string} message    - Human-readable error message.
   * @param {Array}  [errors]   - Optional array of field-level errors.
   */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "ApiError";

    // Capture a clean stack trace (omits the constructor frame)
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Express global error-handling middleware.
 * - Known ApiError  → returns the exact status & message.
 * - Unknown error   → returns 500 with a generic message and
 *                      logs the real error for debugging.
 */
const errorHandler = (err, _req, res, _next) => {
  // Known, intentional error
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors.length ? err.errors : undefined,
    });
  }

  // Unexpected / unknown error
  console.error("Unhandled error:", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export { ApiError, errorHandler };
