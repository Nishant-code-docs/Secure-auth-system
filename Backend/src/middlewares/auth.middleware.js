import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";

/**
 * Auth middleware — verifies the access token.
 *
 * Expects the token in the Authorization header:
 *   Authorization: Bearer <accessToken>
 *
 * On success → attaches decoded payload to `req.user` and calls next().
 * On failure → throws 401 ApiError (caught by global errorHandler).
 */
const verifyToken = (req, _res, next) => {
  try {
    // ── Extract token from header ─────────────────────────
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Access token is missing");
    }

    const token = authHeader.split(" ")[1];

    // ── Verify & decode ───────────────────────────────────
    const decoded = jwt.verify(token, process.env.ACESS_TOKEN_SECRET);

    // Attach user info to the request for downstream handlers
    req.user = decoded;

    next();
  } catch (error) {
    // jwt.verify throws specific errors for expired / malformed tokens
    if (error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Access token has expired"));
    }
    if (error.name === "JsonWebTokenError") {
      return next(new ApiError(401, "Invalid access token"));
    }

    // Already an ApiError (e.g. missing header) — pass through
    next(error);
  }
};

export { verifyToken };
