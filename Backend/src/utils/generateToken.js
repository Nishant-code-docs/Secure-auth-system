import jwt from "jsonwebtoken";

/**
 * Generate a short-lived access token.
 *
 * @param {object} payload - Data to embed (e.g. { id, email }).
 * @returns {string} Signed JWT access token.
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.ACESS_TOKEN_SECRET, {
    expiresIn: process.env.ACESS_TOKEN_EXPIRY,
  });
};

/**
 * Generate a long-lived refresh token.
 *
 * @param {object} payload - Data to embed (e.g. { id }).
 * @returns {string} Signed JWT refresh token.
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
  });
};

export { generateAccessToken, generateRefreshToken };
